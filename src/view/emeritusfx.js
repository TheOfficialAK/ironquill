/* Alastair in battle, seen (1 Dec): his three skills and his presence, each its own, in his colours (Truehold's steel
   blue and the dawn gold of the old Guild Master), every glow and flash through view/fxbudget.js so a fight never whites
   out. Sundering Wake: the ground torn open in a V before him, the seams glowing, dust thrown up along them. Skyfall's
   landing: a crater of glowing cracks, a ring of dust and stone, a short shake. Dawn's Recall: Truehold raised, a column
   of dawn on him and one on each of the fallen as they rise. Blademaster: the sweep a wide crescent of steel light, the
   parry a ringing spark and a small shield over the friend he saved. Old Lion: a faint gold mane of light round him while
   he stands. Fed by the sim's events (sim/run.js emCast, emHurt, skyfallLand); view only. */
import { takeGlow, takeFlash } from './fxbudget.js';
import { kickShake } from './stature.js';

const TAU = Math.PI*2, R0 = Math.round;
/* each: colours [core, glow, deep], life in seconds, the word rising over him */
export const EMFX = {
  emwake: {c: ['236,244,255', '150,190,255', '70,90,170'], life: 1.4, word: 'SUNDERING WAKE'},
  emcrack: {c: ['255,240,200', '255,190,100', '160,90,40'], life: 1.5, word: 'SKYFALL'},
  emrise: {c: ['255,250,226', '255,214,120', '210,160,60'], life: 2.6, word: 'DAWN\'S RECALL'},
  emsweep: {c: ['236,244,255', '170,200,255', '90,110,190'], life: .45},
  emparry: {c: ['255,250,236', '200,220,255', '120,140,210'], life: .7}};
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const px = (g, c, a, x, y, w, h) => { if (a <= 0) return; g.fillStyle = rgba(c, a); g.fillRect(R0(x), R0(y), w || 1, h || 1); };
function glowAt(g, x, y, r, c, a){ a = takeGlow(r, a); if (!(a > 0) || !(r > 0)) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); }
const stroke = (g, c, a, w, pts) => { if (a <= 0) return; g.strokeStyle = rgba(c, a); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
const ellRing = (g, x, y, r, C, a, w) => { if (a <= 0) return; g.strokeStyle = rgba(C[1], a*.3); g.lineWidth = w*2.6; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke(); g.strokeStyle = rgba(C[0], a); g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke(); };
/* a crack across the ground from p0 to p1, jagged by its seed: a dark seam with a glowing core */
function crack(g, p0, p1, C, a, sd, glow){ const n = 7, pts = []; for (let i = 0; i <= n; i++){ const t = i/n, j = i && i < n ? Math.sin(sd*13.1 + i*2.7)*3 : 0; pts.push([p0[0] + (p1[0] - p0[0])*t + j, p0[1] + (p1[1] - p0[1])*t + j*.5]); }
  stroke(g, '30,22,18', a*.8, 3, pts); stroke(g, C[1], a*glow*.6, 3, pts); stroke(g, C[0], a*glow, 1, pts); }

/* the sim's event to the view's effects */
export function emIngest(e, fx, nums, now){ const F = EMFX[e.type]; if (!F) return false;
  if (e.type === 'emcrack' && now != null) kickShake(now, 3, .3);
  fx.push({k: 'em', m: e.type, id: e.id, to: e.to, x: e.x, y: e.y, a: e.a || 0, len: e.len || 0, half: e.half || 0, r: e.r || 0, ids: e.ids || [], t: 0, life: F.life, seed: (e.id || 1)*2.31 + (e.x || 0)*.7});
  if (F.word && nums){ if (nums.length > 12) nums.shift(); nums.push({id: e.id, x: 0, y: 0, t: 0, n: F.word, col: e.type === 'emwake' ? '#b8d0ff' : '#ffd88a', big: true}); }
  return true; }

/* one cast, drawn where it acts (S: world to screen; LPOS: a unit's drawn place) */
export function drawEmFx(g, f, S, run, LPOS){
  const k = Math.min(1, f.t/f.life), T = f.t, C = EMFX[f.m].c, sd = f.seed, unit = id => id == null ? null : run.heroes.find(h => h.id === id) || run.foes.find(o => o.id === id), at = id => { const u = unit(id); return u ? S(...LPOS(u)) : null; };
  const me = at(f.id) || S(f.x, f.y), dir = (an, d) => { const a = S(f.x, f.y), b = S(f.x + Math.cos(an)*d, f.y + Math.sin(an)*d); return [b[0] - a[0], b[1] - a[1]]; };
  g.save(); g.globalCompositeOperation = 'lighter';
  switch (f.m){
    case 'emwake': { const [x, y] = S(f.x, f.y), open = Math.min(1, k*3.5), fade = 1 - Math.max(0, k - .55)/.45;      // the V torn open before him, seam by seam, dust thrown up along it
      if (k < .1){ takeFlash(.03); glowAt(g, x, y - 6, 20, C[1], .6); }
      for (const s of [-1, 0, 1]){ const an = f.a + s*Math.atan(f.half), d = dir(an, f.len*open*(s ? 1 : .85)); crack(g, [x, y], [x + d[0], y + d[1]], C, fade, sd + s, .9);
        for (let i = 0; i < 6; i++){ const t = (i + 1)/7; if (t > open) break; const q = Math.min(1, (k - t*.28)*3); if (q <= 0) continue; const ax = x + d[0]*t/open, ay = y + d[1]*t/open;
          for (let j = 0; j < 3; j++) px(g, j % 2 ? '170,150,130' : '210,190,170', (1 - q)*.9, ax - 2 + j*2 + Math.sin(sd + i + j)*2, ay - q*(10 + j*4), 2, 2);
          glowAt(g, ax, ay - 2, 8, C[1], .35*(1 - q)); } }
      break; }
    case 'emcrack': { const [x, y] = S(f.x, f.y), rr = (f.r || 2.2)*16, fade = 1 - Math.max(0, k - .5)/.5;      // Skyfall's landing: a crater of glowing cracks, a ring of dust and stone thrown out
      if (k < .1){ takeFlash(.06); glowAt(g, x, y - 10, 36, C[1], .75); }
      for (let i = 0; i < 9; i++){ const an = i/9*TAU + sd, L = rr*(.6 + .4*Math.sin(sd*3 + i)); crack(g, [x, y], [x + Math.cos(an)*L, y + Math.sin(an)*L*.5], C, fade, sd + i, 1 - k*.6); }
      for (const [d, a0, w] of [[0, 1, 3], [.1, .5, 2]]){ const kk = Math.max(0, k - d); if (kk > 0) ellRing(g, x, y, 6 + rr*Math.min(1, kk*3), C, a0*(1 - kk), w); }
      for (let i = 0; i < 20; i++){ const an = i/20*TAU + sd*.5, t = Math.min(1, k*2.2), d = 4 + t*rr*.9, hh = Math.sin(Math.min(1, k*1.8)*Math.PI)*(6 + (i % 5)*3);
        px(g, i % 3 ? '150,120,96' : '210,180,150', (1 - k)*.95, x + Math.cos(an)*d, y + Math.sin(an)*d*.5 - hh, 2, 2); }
      glowAt(g, x, y - 4, rr*.6, C[1], .35*fade); break; }
    case 'emrise': { const [x, y] = me, up = Math.min(1, k*4), fade = 1 - Math.max(0, k - .7)/.3;      // Truehold raised: a column of dawn on him, rings rolling out, a column on each of the fallen as they rise
      if (k < .06) takeFlash(.05);
      g.fillStyle = rgba(C[1], .25*fade); g.fillRect(R0(x - 5), R0(y - 40 - 160*up), 14, R0(160*up)); g.fillStyle = rgba(C[0], .7*fade); g.fillRect(R0(x), R0(y - 40 - 160*up), 4, R0(160*up));
      glowAt(g, x + 2, y - 42, 26, C[1], .55*fade);
      for (let j = 0; j < 3; j++){ const kk = Math.max(0, Math.min(1, (k - j*.15)*1.6)); if (kk > 0 && kk < 1) ellRing(g, x, y, 10 + (f.r || 6)*16*kk, C, .8*(1 - kk), 3 - j*.6); }
      for (const id of f.ids){ const q = at(id); if (!q) continue; const q2 = Math.max(0, Math.min(1, (k - .25)/.6)); if (!q2) continue; const a = Math.sin(q2*Math.PI);
        g.fillStyle = rgba(C[1], .3*a); g.fillRect(R0(q[0] - 7), R0(q[1] - 120), 14, 118); g.fillStyle = rgba(C[0], .6*a); g.fillRect(R0(q[0] - 2), R0(q[1] - 120), 4, 118);
        glowAt(g, q[0], q[1] - 12, 18, C[1], .5*a); for (let i = 0; i < 6; i++){ const t = (q2*1.5 + i/6) % 1; px(g, C[i % 2], (1 - t)*a, q[0] - 6 + i*2.4, q[1] - 2 - t*40, 1, 3); } }
      break; }
    case 'emsweep': { const [x, y] = me, [dx, dy] = dir(f.a, 1.9), L = Math.hypot(dx, dy) || 1, an = Math.atan2(dy, dx), sw = Math.sin(Math.PI*Math.min(1, k*1.3)), a0 = an - 1.15, head = a0 + Math.min(1, k*1.8)*2.3, cy = y - 10, r0 = L*.3, r1 = L*1.15;      // the sweep: a wide heavy arc of steel light the size of Truehold's reach, thick at its leading edge, its trail fading behind, sparks off every foe it passes through
      const N = 16; for (let i = 0; i < N; i++){ const b0 = a0 + (head - a0)*i/N, b1 = a0 + (head - a0)*(i + 1)/N, al = sw*(.3 + .7*Math.pow((i + 1)/N, 1.3))*(1 - Math.max(0, k - .6)/.4);
        g.fillStyle = rgba(i > N - 3 ? C[0] : C[1], al*(i > N - 3 ? .9 : .55)); g.beginPath(); g.arc(x, cy, r1, b0, b1); g.arc(x, cy, r0 + (r1 - r0)*.35*(1 - i/N), b1, b0, true); g.closePath(); g.fill(); }
      const ex = Math.cos(head), ey = Math.sin(head), fade = 1 - Math.max(0, k - .6)/.4;
      stroke(g, C[1], .55*sw*fade, 7, [[x + ex*r0, cy + ey*r0], [x + ex*r1*1.05, cy + ey*r1*1.05]]); stroke(g, '255,255,255', sw*fade, 3, [[x + ex*r0, cy + ey*r0], [x + ex*r1*1.05, cy + ey*r1*1.05]]);
      glowAt(g, x + ex*r1, cy + ey*r1, 18, C[1], .55*sw*fade); if (k < .12) takeFlash(.02);
      for (const o of run.foes || []){ if (!o.alive && !(o.hp > 0)) continue; const q = S(...LPOS(o)), d = Math.hypot(q[0] - x, q[1] - cy), oa = Math.atan2(q[1] - 12 - cy, q[0] - x); let da = oa - a0; while (da < 0) da += TAU; while (da > TAU) da -= TAU;
        if (d > r1*1.25 || da > head - a0) continue; const t = Math.min(1, (head - a0 - da)*2.5); if (t >= 1) continue;
        for (let i = 0; i < 7; i++){ const sa = oa + Math.PI*.5 + (i - 3)*.32 + sd, sl = 3 + t*12; stroke(g, i % 2 ? C[0] : '255,236,190', (1 - t), 1, [[q[0] + Math.cos(sa)*2, q[1] - 14 + Math.sin(sa)*2], [q[0] + Math.cos(sa)*sl, q[1] - 14 + Math.sin(sa)*sl*.8]]); }
        glowAt(g, q[0], q[1] - 14, 10, C[0], .5*(1 - t)); }
      break; }
    case 'emparry': { const q = at(f.to) || S(f.x, f.y), [x, y] = q, M = at(f.id), bx = M ? (M[0] + x)/2 : x, by = (M ? (M[1] + y)/2 : y) - 18;      // the parry: a bright clang where Truehold meets the blow, sparks flying; the shield glyph large and gold, cooling to steel
      if (k < .3){ const q2 = k/.3; if (q2 < .2) takeFlash(.025); glowAt(g, bx, by, 18*(1 - q2*.4), '255,250,236', .75*(1 - q2)); px(g, '255,255,255', 1 - q2, bx - 6 + q2*0, by, 13, 1); px(g, '255,255,255', 1 - q2, bx, by - 6, 1, 13);
        for (let i = 0; i < 12; i++){ const sa = i/12*TAU + sd, d0 = 2 + q2*6, d1 = d0 + 4 + q2*20; stroke(g, i % 3 ? '255,226,150' : '255,255,255', 1 - q2, 1, [[bx + Math.cos(sa)*d0, by + Math.sin(sa)*d0*.8 + q2*q2*4], [bx + Math.cos(sa)*d1, by + Math.sin(sa)*d1*.8 + q2*q2*10]]); } }
      const a = Math.sin(Math.PI*k), gold = Math.max(0, 1 - k*1.6), Cs = ['255,226,140', '255,200,90', '170,120,40'], sx = x, sy = y - 44 - k*6, Z = 2, P = [[-5, -4], [5, -4], [5, 1], [0, 6], [-5, 1], [-5, -4]].map(([u, v]) => [sx + u*Z, sy + v*Z]);
      glowAt(g, sx, sy, 16, gold ? Cs[1] : C[1], .45*a); stroke(g, gold ? Cs[2] : C[2], .85*a, 6, P); stroke(g, gold > .3 ? Cs[0] : C[0], a, 2.5, P); stroke(g, gold > .3 ? '255,250,220' : C[0], a, 1.5, [[sx, sy - 6], [sx, sy + 9]]); break; } }
  g.restore(); }

/* Old Lion while he stands in a fight: a golden mane of light rising round his shoulders, and a soft gold aura on the
   friends near him (within the lion's reach, sim/emeritus.js EMB.lion.r) */
export function drawEmLasting(g, run, S, now){ if (!run.emOn || !run.inFight) return; const E = run.heroes.find(h => h.emeritus && h.alive && !h.downed && !h.safe); if (!E) return;
  const [x, y] = S(E.x, E.y), p = .5 + .5*Math.sin(now*2.2); g.save(); g.globalCompositeOperation = 'lighter';
  glowAt(g, x, y - 22, 20, '255,206,110', .22 + .08*p);
  for (let i = 0; i < 13; i++){ const t = i/12, sx = x - 9 + t*18, base = y - 20 - Math.sin(t*Math.PI)*5, h = 6 + Math.sin(t*Math.PI)*8 + Math.sin(now*4 + i*1.3)*2.5, sway = Math.sin(now*3 + i)*1.4;
    for (let j = 0; j < h; j++){ const q = j/h; px(g, q < .4 ? '255,236,180' : q < .75 ? '255,206,110' : '230,150,60', (.75 - q*.6)*(.7 + .3*p), sx + sway*q, base - j, 1, 1); } }
  for (const h of run.heroes){ if (h === E || !h.alive || h.downed || h.ally || Math.hypot(h.x - E.x, h.y - E.y) > 4) continue; const [hx, hy] = S(h.x, h.y);
    glowAt(g, hx, hy - 14, 16, '255,214,120', .24 + .06*p); g.strokeStyle = rgba('255,214,120', .45 + .1*p); g.lineWidth = 1; g.beginPath(); g.ellipse(hx, hy, 9, 4.5, 0, 0, TAU); g.stroke(); }
  g.restore(); }
