/* The founders' moments, seen (1 Dec): each moment's own cast, grander than an ordinary skill and layered like the path
   forms' casts, gold for the friendly moments, every glow and flash through view/fxbudget.js so a fight never whites out;
   each moment's own icon (on the hero page and popping over the founder when it fires); and what lasts while it holds:
   Mira (view/mira.js), Brynja's War-Song round her while she rages, Wren's Last Light, the sliver Unbroken leaves her on,
   the golden banner of None Fall Today. Fed by the sim's events {type: 'founder', m} (sim/founders.js); view only. */
import { takeGlow, takeFlash } from './fxbudget.js';
import { drawMira } from './mira.js';
import { isFounder } from '../sim/founders.js';

const TAU = Math.PI*2, R0 = Math.round;
/* each moment: its colours [core, glow, deep], its life on screen in seconds, its name as it rises over the founder */
export const FMFX = {
  dive: {c: ['255,236,170', '255,196,96', '150,96,40'], life: 6, word: 'MIRA STOOPS'}, saving: {c: ['255,250,230', '255,214,120', '200,140,60'], life: 1.1, word: 'THE SAVING SHOT'},
  lastlight: {c: ['255,246,214', '255,220,150', '200,160,90'], life: 1.4, word: 'LAST LIGHT'},
  read: {c: ['214,200,255', '160,140,255', '90,70,190'], life: 2.4, word: 'READING THE MASTER'}, word: {c: ['220,214,255', '150,190,255', '80,90,200'], life: 1.9, word: 'THE WORD THAT OPENS'},
  unravel: {c: ['230,214,255', '180,140,255', '110,70,200'], life: 1.5, word: 'UNRAVELLED'},
  unbroken: {c: ['255,190,150', '236,64,48', '140,24,24'], life: 1.3, word: 'UNBROKEN'}, fury: {c: ['255,170,90', '230,80,50', '140,30,20'], life: 1.6, word: 'FOR BRYNJA!'},
  call: {c: ['255,246,214', '255,210,110', '200,150,60'], life: 1.7, word: 'THE GUILD MASTER\'S CALL'}, none: {c: ['255,250,226', '255,214,110', '210,160,60'], life: 3.3, word: 'NONE FALL TODAY'}};
/* the moment shown on the hero page for each founder */
export const FM_ICON_OF = {hawk: 'dive', lore: 'read', unbroken: 'unbroken', call: 'call'};
/* the medallion each icon sits on: the founder's colours */
const MED = {dive: 'w', saving: 'w', lastlight: 'w', read: 'o', word: 'o', unravel: 'o', unbroken: 'b', fury: 'b', warsong: 'b', call: 'k', none: 'k'};
const MEDC = {w: ['#2c3a24', '#5e7a3a', '#a8c070'], o: ['#262044', '#4a3e86', '#9a8ae0'], b: ['#3a1616', '#7a2626', '#d0584a'], k: ['#3a2c14', '#7a5a24', '#e8c060']};
const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
const px = (g, c, a, x, y, w, h) => { if (a <= 0) return; g.fillStyle = rgba(c, a); g.fillRect(R0(x), R0(y), w || 1, h || 1); };
function glowAt(g, x, y, r, c, a){ a = takeGlow(r, a); if (!(a > 0) || !(r > 0)) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(x - r, y - r, r*2, r*2); }
const ring = (g, x, y, r, c, a, n, ph, sq) => { for (let i = 0; i < n; i++){ const an = i/n*TAU + (ph || 0); px(g, c, a, x + Math.cos(an)*r, y + Math.sin(an)*r*(sq || .5)); } };
/* a rune: a small glyph of strokes from its seed (Odrin's moments), 5 px high */
function rune(g, x, y, c, a, sd){ const s = (sd*2654435761) >>> 0; px(g, c, a, x, y - 4, 1, 5); for (let i = 0; i < 3; i++) if ((s >> i) & 1) px(g, c, a, x + ((s >> (i + 3)) & 1 ? 1 : -1), y - 4 + i*2, 1, 1); if ((s >> 7) & 1) px(g, c, a, x - 1, y, 3, 1); }

/* the sim's event to the view's effects: its cast, its icon rising, its name */
export function founderIngest(e, fx, nums){ if (e.type !== 'founder') return false; const F = FMFX[e.m]; if (!F) return true;
  fx.push({k: 'fm', m: e.m, id: e.id, fid: e.fid, to: e.to, x: e.tx != null ? e.tx : e.x, y: e.ty != null ? e.ty : e.y, r: e.r || 0, t: 0, life: F.life, seed: (e.id || 1)*3.17 + (e.fid || 0)*1.9});
  fx.push({k: 'fmicon', m: e.m, id: e.id, t: 0, life: 1.6});
  if (nums){ if (nums.length > 12) nums.shift(); nums.push({id: e.id, x: 0, y: 0, t: 0, n: F.word, col: e.m === 'unbroken' || e.m === 'fury' ? '#ff8a6a' : e.m === 'read' || e.m === 'word' || e.m === 'unravel' ? '#c8b8ff' : '#ffd878', dx: 0, dy: 30, follow: true, life: 1.8}); }
  return true; }

/* one cast, drawn where it acts (S: world to screen; LPOS: a unit's drawn place) */
export function drawFounderFx(g, f, S, run, LPOS){
  const k = Math.min(1, f.t/f.life), unit = id => id == null ? null : run.heroes.find(h => h.id === id) || run.foes.find(o => o.id === id), at = id => { const u = unit(id); return u ? S(...LPOS(u)) : null; };
  const C = FMFX[f.m].c, me = at(f.id), foe = at(f.fid), ally = at(f.to), p = foe || S(f.x, f.y), sd = f.seed, sw = Math.sin(Math.PI*Math.min(1, k*1.2));
  if (f.k === 'fmicon'){ if (!me) return; const y = me[1] - 44 - k*14, a = k < .15 ? k/.15 : 1 - Math.max(0, k - .7)/.3; g.save(); g.globalAlpha = Math.max(0, a); drawFmIcon(g, f.m, me[0] - 8, y - 8, 1); g.restore(); return; }
  g.save(); g.globalCompositeOperation = 'lighter';
  switch (f.m){
    case 'dive': { const [x, y] = p, a = Math.min(1, f.t*4)*(1 - Math.max(0, k - .8)/.2), r = 11 + 2*Math.sin(f.t*5);      // the mark: a ring of eight feathers turning over the foe, an eye above it
      for (let i = 0; i < 8; i++){ const an = i/8*TAU + f.t*1.4, fx0 = x + Math.cos(an)*r, fy0 = y - 6 + Math.sin(an)*r*.5; px(g, C[1], a*.85, fx0, fy0, 2, 1); px(g, C[0], a, fx0 + Math.cos(an)*2, fy0 + Math.sin(an), 1, 1); }
      const ey = y - 34 + Math.sin(f.t*3)*1.5; px(g, C[2], a, x - 3, ey, 7, 1); px(g, C[1], a, x - 2, ey - 1, 5, 1); px(g, C[1], a, x - 2, ey + 1, 5, 1); px(g, C[0], a, x, ey, 1, 1);
      if (f.t < .6){ glowAt(g, x, y - 16, 16, C[1], .4*(1 - f.t/.6)); const q = f.t/.6; for (let i = 0; i < 14; i++){ const t = i/14; if (t > q) break; px(g, i % 2 ? C[0] : C[1], (1 - q)*(.3 + .7*t), x - 40 + 40*t, y - 70 + 54*t, 2, 1); } }      /* her stoop's trail down out of the dark */
      for (let i = 0; i < 4; i++){ const t = (f.t*.5 + i/4) % 1; if (f.t < 1.6) px(g, C[2], (1 - t)*.8*(1 - f.t/1.6), x - 8 + i*5 + Math.sin(f.t*3 + i)*3, y - 30 + t*26, 2, 1); }      /* feathers drifting down */
      break; }
    case 'saving': { if (!me) break; const [fx0, fy0] = p, sx = me[0] + 6*(me[0] < fx0 ? 1 : -1), sy = me[1] - 18, ex = fx0, ey = fy0 - 14, fly = Math.min(1, k*5);      // the streak: core, glow and a trail of sparks; the pin; the friend's ward ring; Mira's cry
      const hx = sx + (ex - sx)*fly, hy = sy + (ey - sy)*fly, n = Math.max(6, R0(Math.hypot(ex - sx, ey - sy)/3));
      for (let i = 0; i <= n; i++){ const t = i/n; if (t > fly) break; const a = (1 - k)*(.4 + .6*t); const x = sx + (ex - sx)*t, y = sy + (ey - sy)*t; px(g, C[1], a*.6, x, y - 1, 1, 3); px(g, C[0], a, x, y, 2, 1); if ((i + R0(sd)) % 3 === 0) px(g, C[2], a*.7, x + Math.sin(i + sd)*2, y + 2 + k*6, 1, 1); }
      glowAt(g, hx, hy, 8, C[1], .5*(1 - k)); if (fly >= 1){ const kk = (k - .2)/.8; if (takeFlash(.03*(1 - kk)) > 0) glowAt(g, ex, ey, 22*(1 - kk*.5), C[0], .35*(1 - kk));
        for (let i = 0; i < 10; i++){ const an = i/10*TAU + sd, d = 4 + kk*14; px(g, C[i % 2], (1 - kk)*.9, ex + Math.cos(an)*d, ey + Math.sin(an)*d*.6, 1, 1); }
        px(g, C[2], 1 - kk*.6, fx0 - 1, fy0 - 8, 1, 8); px(g, C[0], 1 - kk*.6, fx0 - 1, fy0 - 9, 1, 1); px(g, C[1], 1 - kk*.6, fx0 - 3, fy0 - 2, 5, 1); }      // the shaft standing in the ground at its feet
      if (ally){ const r = 10 + 4*k; for (let i = 0; i < 16; i++){ const an = i/16*TAU; px(g, i % 4 ? C[1] : C[0], .7*sw, ally[0] + Math.cos(an)*r, ally[1] - 12 + Math.sin(an)*r*.75); } }
      const cry = me && [me[0] + 18, me[1] - 50]; if (cry && k < .6) for (let j = 0; j < 3; j++){ const rr = 3 + j*3 + k*10; g.strokeStyle = rgba(C[0], (.6 - k)*.9); g.lineWidth = 1; g.beginPath(); g.arc(cry[0], cry[1], rr, -.7, .7); g.stroke(); }
      break; }
    case 'lastlight': { if (!me) break; const [x, y] = me; glowAt(g, x, y - 16, 18, C[1], .4*(1 - k)); ring(g, x, y, 14 + k*12, C[0], .8*(1 - k), 20, sd); break; }
    case 'read': case 'unravel': case 'word': { const [x, y] = f.m === 'read' ? (me || p) : p, src = me || p;      // runes: unfurling over Odrin, or round the door or the master
      const top = f.m === 'read' ? y - 42 : y - 18, r = f.m === 'unravel' ? 10 + k*26 : 8 + 8*Math.min(1, k*2), n = f.m === 'read' ? 9 : 12;
      if (f.m === 'read'){ ring(g, x, y, 14 + 4*sw, C[1], .7*sw, 28, k*2); for (let i = 0; i < 8; i++){ const an = i/8*TAU - k*2; rune(g, x + Math.cos(an)*18, y + Math.sin(an)*9 + 2, C[0], .8*sw, sd + i*3); } glowAt(g, x, y - 20, 20, C[1], .3*sw);
        const wid = 34*Math.min(1, k*2.5); px(g, C[2], .7*sw, x - wid/2, top - 4, wid, 9); px(g, C[1], .8*sw, x - wid/2, top - 5, wid, 1); px(g, C[1], .8*sw, x - wid/2, top + 5, wid, 1);
        for (let i = 0; i < 8; i++) if (i*4 < wid - 5) rune(g, x - wid/2 + 3 + i*4, top + 2, C[0], .9*sw, sd + i); px(g, C[0], .9*sw, x - wid/2 - 2, top - 5, 2, 11); px(g, C[0], .9*sw, x + wid/2, top - 5, 2, 11);      /* the scroll's two rollers */
        if (foe){ for (let i = 0; i < 6; i++){ const t = (k*1.6 + i/6) % 1; px(g, C[0], .8*sw*(1 - t), x + (foe[0] - x)*t, top + (foe[1] - 28 - top)*t - Math.sin(t*Math.PI)*10, 2, 1); } } }
      else { for (let i = 0; i < n; i++){ const an = i/n*TAU + (f.m === 'unravel' ? k*3 : k*1.2), rx = x + Math.cos(an)*r, ry = top + Math.sin(an)*r*.5;
          rune(g, rx, ry + (f.m === 'unravel' ? k*k*10 : 0), i % 2 ? C[0] : C[1], (f.m === 'unravel' ? 1 - k : sw)*.9, sd + i); }
        ring(g, x, top + 4, r*.8, C[1], .6*sw, 24, -k*2); if (f.m === 'word'){ px(g, C[0], .5*sw, x - 1, top - 30*k, 3, 30*k); glowAt(g, x, top, 16, C[1], .4*sw);
          for (let i = 0; i < 5; i++){ const t = (k*2 + i/5) % 1; px(g, C[0], (1 - t)*.8, src[0] + (x - src[0])*t, src[1] - 30 + (top - src[1] + 30)*t, 1, 1); } }
        else glowAt(g, x, top, 12, C[1], .3*(1 - k)); }
      break; }
    case 'unbroken': { if (!me) break; const [x, y] = me, rr = (f.r || 2.5)*16, R = 6 + rr*Math.min(1, k*1.6);      // the shockwave: a red ring torn at its edge, a second behind it, dust, the roar's arcs
      if (k < .25 && takeFlash(.04*(1 - k*4)) > 0) glowAt(g, x, y - 16, 26, C[1], .45);
      for (const [d, a0] of [[0, .9], [.12, .5]]){ const kk = Math.max(0, k - d), RR = 6 + rr*Math.min(1, kk*1.6); for (let i = 0; i < 36; i++){ const an = i/36*TAU, j = ((i*7 + R0(sd)) % 3)*1.2; px(g, i % 3 ? C[1] : C[0], a0*(1 - k), x + Math.cos(an)*(RR + j), y + Math.sin(an)*(RR + j)*.5, 2, 1); } }
      for (let i = 0; i < 10; i++){ const an = sd + i*.63, d = R*.8; px(g, '150,110,90', .5*(1 - k), x + Math.cos(an)*d, y + Math.sin(an)*d*.5 - k*6, 1, 1); }
      for (let j = 0; j < 3; j++){ const rr2 = 5 + j*4 + k*14; g.strokeStyle = rgba(C[0], (1 - k)*.7); g.lineWidth = 1; g.beginPath(); g.arc(x, y - 22, rr2, -2.4, -.7); g.stroke(); } break; }
    case 'fury': { const r = (f.r || 8)*16*.5; for (const h of run.heroes){ if (h.downed || !h.alive || h.id === f.id) continue; const q = S(...LPOS(h)); if (!me || Math.hypot(q[0] - me[0], q[1] - me[1]) > r*2) continue;
        for (let i = 0; i < 10; i++){ const t = (k*1.8 + i/10) % 1, w = 2 - Math.round(t); px(g, i % 3 ? C[1] : C[0], (1 - t)*.9*sw, q[0] - 7 + i*1.5 + Math.sin(t*6 + i)*1.5, q[1] - 4 - t*30, w, 2); } glowAt(g, q[0], q[1] - 16, 14, C[1], .4*sw); ring(g, q[0], q[1], 9, C[1], .7*sw, 16, k*3);
        if (me && k < .5){ const kk = k/.5; for (let i = 0; i < 10; i++){ const t = i/10; if (t > kk) break; px(g, C[0], (1 - kk)*.8, me[0] + (q[0] - me[0])*t, me[1] - 10 + (q[1] - me[1])*t, 2, 1); } } } break; }
    case 'call': case 'none': { if (!me) break; const [x, y] = me, rr = (f.r || 7)*16, R = 10 + rr*Math.min(1, k*1.4);      // the sword raised: a beam from its tip, a ring of gold chevrons going out across the line
      const bh = 40*Math.min(1, k*4)*(1 - Math.max(0, k - .7)/.3); px(g, C[1], .5*sw, x + 3, y - 34 - bh, 3, bh); px(g, C[0], .9*sw, x + 4, y - 34 - bh, 1, bh); glowAt(g, x + 4, y - 36, 12, C[1], .45*sw);
      glowAt(g, x, y - 4, 20, C[1], .3*sw); for (const h of run.heroes){ if (h.id === f.id || !h.alive || h.downed) continue; const q = S(...LPOS(h)); if (Math.hypot(q[0] - x, (q[1] - y)*2) > R) continue; for (let i = 0; i < 5; i++){ const t = (k*2 + i/5) % 1; px(g, C[i % 2], (1 - t)*.85*sw, q[0] - 5 + i*2.5, q[1] - 4 - t*26, 1, 2); } ring(g, q[0], q[1] - 12, 8, C[1], .6*sw, 14, k); }
      for (let i = 0; i < 18; i++){ const an = i/18*TAU, cx = x + Math.cos(an)*R, cy = y + Math.sin(an)*R*.5, a = .8*(1 - k); px(g, C[1], a, cx - 2, cy, 2, 1); px(g, C[1], a, cx + 1, cy, 2, 1); px(g, C[0], a, cx, cy - 1, 1, 1); }
      if (f.m === 'none'){ const ka = Math.min(1, f.t*3)*(1 - Math.max(0, k - .85)/.15), bx = x - 2, by = y - 30;      // the golden banner of light behind him: its pole, its cloth waving, the guild's quill in it
        px(g, C[2], .85*ka, bx - 12, by - 46, 2, 56); px(g, C[0], .9*ka, bx - 13, by - 48, 4, 2);
        for (let r = 0; r < 28; r++){ const sag = r > 22 ? (r - 22)*1.6 : 0, w = 22 - sag*2, off = Math.sin(f.t*4 + r*.3)*2; px(g, r % 4 ? C[1] : C[0], .55*ka, bx - 10 + off*.4 + sag, by - 45 + r, w + off, 1); }      /* the cloth, its foot cut in a swallowtail */
        px(g, C[0], .95*ka, bx, by - 40, 2, 13); px(g, C[0], .95*ka, bx - 2, by - 28, 6, 2); px(g, '255,255,255', .8*ka, bx + 1, by - 39, 1, 4);      /* the guild's quill */
        glowAt(g, bx - 1, by - 32, 28, C[1], .35*ka); for (let i = 0; i < 6; i++){ const t = (f.t*.7 + i/6) % 1; px(g, C[0], (1 - t)*.7*ka, bx - 10 + i*4, by - 48 - t*16, 1, 1); } }
      break; } }
  g.restore(); }

/* what lasts while it holds, every frame (from view/skillfx.js drawLasting): Mira, the War-Song, Last Light, Unbroken's sliver */
export function drawFounderLasting(g, run, S, now){
  for (const h of run.heroes){ if (!h.alive || !isFounder(h)) continue; const [x, y] = S(h.x, h.y);
    if (h.name === 'Wren' && !h.downed && !run.raid){ g.save(); g.globalCompositeOperation = 'source-over'; drawMira(g, run, h, x, y, now, S); g.restore(); }
    if (h.downed) continue;
    if (h.name === 'Brynja' && h.rage > 0 && run.inFight){ const ph = (now*.9) % 1, r = 4*16*(.4 + .6*ph);      /* War-Song: a beat going out to her friends, red notes rising */
      ring(g, x, y, r, '236,90,60', .28*(1 - ph), 28, now*.3); for (let i = 0; i < 3; i++){ const t = (now*.7 + i/3) % 1; px(g, '255,150,100', (1 - t)*.6, x - 10 + i*10, y - 30 - t*14, 2, 1); px(g, '255,150,100', (1 - t)*.6, x - 9 + i*10, y - 33 - t*14, 1, 3); } }
    if (h.name === 'Brynja' && h.deathless > run.t){ const p = .5 + .5*Math.sin(now*9); glowAt(g, x, y - 14, 14, '236,64,48', .3 + .2*p); for (let i = 0; i < 4; i++){ const t = (now*1.6 + i/4) % 1; px(g, '255,170,110', (1 - t)*.8, x - 6 + i*4, y - 4 - t*28, 1, 2); } }
    if (h.name === 'Wren' && h.lastLight && run.heroes.filter(q => q.alive && !q.downed && !q.ally).length === 1){ const p = .5 + .5*Math.sin(now*3); glowAt(g, x, y - 18, 16, '255,220,150', .25 + .15*p); ring(g, x, y, 14, '255,240,200', .45, 14, now); } } }

/* the icons: 16 by 16 on the founder's medallion, each moment its own (drawn once, kept) */
const ICONS = {
  dive: D => { D.poly([[2, 6], [7, 8], [8, 4], [9, 8], [14, 6], [10, 11], [8, 14], [6, 11]], 'B'); D.px(8, 8, 'Y'); D.px(8, 13, 'Y'); D.ring(8, 8, 6, 'G', 8); },
  saving: D => { D.line(2, 13, 13, 2, 'W'); D.line(3, 13, 13, 3, 'G'); D.px(13, 2, 'W'); D.rect(11, 2, 3, 1, 'W'); D.rect(13, 2, 1, 3, 'W'); D.rect(2, 12, 2, 2, 'R'); D.ring(5, 11, 3, 'G', 6); },
  lastlight: D => { D.rect(7, 2, 2, 12, 'W'); D.rect(3, 7, 10, 2, 'G'); D.px(7, 7, 'W'); D.ring(8, 8, 5, 'Y', 10); },
  read: D => { D.rect(3, 5, 10, 7, 'P'); D.rect(3, 4, 10, 1, 'L'); D.rect(3, 12, 10, 1, 'L'); for (let i = 0; i < 4; i++) D.rect(4 + i*2.4, 7, 1, 3, 'W'); D.px(13, 8, 'L'); },
  word: D => { D.ring(8, 8, 6, 'L', 12); D.rect(7, 3, 2, 10, 'W'); D.rect(5, 6, 6, 1, 'L'); D.rect(5, 10, 6, 1, 'L'); },
  unravel: D => { D.ring(8, 8, 6, 'L', 10); D.line(3, 3, 13, 13, 'W'); D.line(4, 3, 13, 12, 'P'); D.px(2, 8, 'W'); D.px(14, 8, 'W'); },
  unbroken: D => { D.rect(7, 3, 2, 8, 'W'); D.rect(5, 4, 6, 2, 'R'); D.rect(6, 11, 4, 3, 'R'); D.ring(8, 9, 6, 'O', 14); D.px(4, 3, 'O'); D.px(12, 3, 'O'); },
  warsong: D => { D.rect(5, 4, 1, 8, 'W'); D.rect(10, 3, 1, 8, 'W'); D.rect(5, 3, 6, 1, 'R'); D.rect(3, 11, 3, 2, 'R'); D.rect(8, 10, 3, 2, 'R'); },
  fury: D => { D.poly([[8, 2], [11, 7], [10, 13], [6, 13], [5, 7]], 'R'); D.poly([[8, 6], [9.6, 9], [9, 12], [7, 12], [6.4, 9]], 'O'); D.px(8, 10, 'W'); },
  call: D => { D.rect(7, 2, 2, 9, 'W'); D.rect(5, 10, 6, 1, 'G'); D.rect(7, 11, 2, 3, 'Y'); D.ring(8, 6, 5, 'G', 10); },
  none: D => { D.rect(4, 2, 1, 12, 'Y'); D.rect(5, 3, 8, 6, 'G'); D.rect(5, 3, 8, 1, 'W'); D.rect(9, 5, 1, 3, 'W'); D.rect(5, 9, 3, 1, 'G'); D.rect(10, 9, 3, 1, 'G'); }};
const PAL = {B: '#a8703c', Y: '#ffe08a', G: '#f2c55e', W: '#fff6dc', R: '#e04838', O: '#ff9a52', P: '#7a68c8', L: '#c8b8ff'};
export const FM_ICONS = Object.keys(ICONS);
const IC = new Map();
export function iconPixels(key){ const out = new Map(), set = (x, y, c) => { x = R0(x); y = R0(y); if (x >= 0 && y >= 0 && x < 16 && y < 16) out.set(y*16 + x, PAL[c] || c); };
  const M = MEDC[MED[key] || 'k'];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++){ const d = Math.hypot(x - 7.5, y - 7.5); if (d < 7.6) out.set(y*16 + x, d > 6.6 ? (y < 8 ? M[2] : M[1]) : (y < 6 ? M[1] : M[0])); }      /* the medallion, lit from above */
  const D = {px: set, rect: (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); },
    line: (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) set(x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n, c); },
    ring: (cx, cy, r, c, n) => { for (let i = 0; i < n; i++){ const a = i/n*TAU; set(cx + Math.cos(a)*r, cy + Math.sin(a)*r, c); } },
    poly: (P, c) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++){ let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y + .5) !== (yj > y + .5) && x + .5 < (xj - xi)*(y + .5 - yi)/(yj - yi) + xi) k = !k; } if (k) set(x, y, c); } }};
  (ICONS[key] || (() => {}))(D); return out; }
export function drawFmIcon(g, key, x, y, scale){ scale = scale || 1; const k = key + '|' + scale; let c = IC.get(k);
  if (!c){ if (typeof document === 'undefined') return; c = document.createElement('canvas'); c.width = c.height = 16*scale; const q = c.getContext('2d'); for (const [i, col] of iconPixels(key)){ q.fillStyle = col; q.fillRect((i % 16)*scale, Math.floor(i/16)*scale, scale, scale); } IC.set(k, c); }
  g.drawImage(c, R0(x), R0(y)); }
