/* The founders' moments, seen (1 Dec): each moment's own cast, grander than an ordinary skill and layered like the path
   forms' casts, gold for the friendly moments, every glow and flash through view/fxbudget.js so a fight never whites out;
   each moment's own icon (on the hero page and popping over the founder when it fires); and what lasts while it holds:
   Mira (view/mira.js), Brynja's War-Song round her while she rages, Wren's Last Light, the sliver Unbroken leaves her on,
   the golden banner of None Fall Today. Fed by the sim's events {type: 'founder', m} (sim/founders.js); view only. */
import { takeGlow, takeFlash } from './fxbudget.js';
import { drawMira } from './mira.js';
import { kickShake } from './stature.js';
import { isFounder } from '../sim/founders.js';

const TAU = Math.PI*2, R0 = Math.round;
/* each moment: its colours [core, glow, deep], its life on screen in seconds, its name as it rises over the founder */
export const FMFX = {
  dive: {c: ['255,236,170', '255,196,96', '150,96,40'], life: 6, word: 'MIRA STOOPS'}, saving: {c: ['255,250,230', '255,214,120', '200,140,60'], life: 1.3, word: 'THE SAVING SHOT'},
  lastlight: {c: ['255,246,214', '255,220,150', '200,160,90'], life: 1.4, word: 'LAST LIGHT'},
  read: {c: ['214,200,255', '160,140,255', '90,70,190'], life: 2.8, word: 'READING THE MASTER'}, word: {c: ['220,214,255', '150,190,255', '80,90,200'], life: 2.4, word: 'THE WORD THAT OPENS'},
  unravel: {c: ['230,214,255', '180,140,255', '110,70,200'], life: 1.8, word: 'UNRAVELLED'},
  unbroken: {c: ['255,190,150', '236,64,48', '140,24,24'], life: 1.6, word: 'UNBROKEN'}, fury: {c: ['255,170,90', '230,80,50', '140,30,20'], life: 1.6, word: 'FOR BRYNJA!'},
  call: {c: ['255,246,214', '255,210,110', '200,150,60'], life: 2, word: 'THE GUILD MASTER\'S CALL'}, none: {c: ['255,250,226', '255,214,110', '210,160,60'], life: 3.3, word: 'NONE FALL TODAY'}};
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
export function founderIngest(e, fx, nums, now){ if (e.type !== 'founder') return false; const F = FMFX[e.m]; if (!F) return true;
  if (e.m === 'unbroken' && now != null) kickShake(now, 3, .3);      /* a few pixels for 0.3 s, through the one shake budget */
  fx.push({k: 'fm', m: e.m, id: e.id, fid: e.fid, to: e.to, x: e.tx != null ? e.tx : e.x, y: e.ty != null ? e.ty : e.y, r: e.r || 0, t: 0, life: F.life, seed: (e.id || 1)*3.17 + (e.fid || 0)*1.9});
  fx.push({k: 'fmicon', m: e.m, id: e.id, t: 0, life: 1.6});
  if (nums){ if (nums.length > 12) nums.shift(); nums.push({id: e.id, x: 0, y: 0, t: 0, n: F.word, col: e.m === 'unbroken' || e.m === 'fury' ? '#ff8a6a' : e.m === 'read' || e.m === 'word' || e.m === 'unravel' ? '#c8b8ff' : '#ffd878', dx: 0, dy: 30, follow: true, life: 1.8}); }
  return true; }

/* the strokes of the large rune Odrin draws in the air at a door (the Word that Opens), in a 10 by 16 box */
const WORD_RUNE = [[[5, 0], [5, 16]], [[5, 3], [10, 0]], [[5, 3], [0, 0]], [[5, 9], [10, 6]], [[5, 9], [0, 12]], [[2, 16], [8, 16]]];
const stroke = (g, c, a, w, pts) => { if (a <= 0) return; g.strokeStyle = rgba(c, a); g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
/* a thick beam: a wide soft glow, then the bright core */
const beam = (g, x0, y0, x1, y1, w, C, a) => { stroke(g, C[1], a*.35, w*2.4, [[x0, y0], [x1, y1]]); stroke(g, C[1], a*.8, w, [[x0, y0], [x1, y1]]); stroke(g, C[0], a, Math.max(1, w*.4), [[x0, y0], [x1, y1]]); };
/* a thick ring on the ground (glow and core) */
const bigRing = (g, x, y, r, C, a, w) => { g.strokeStyle = rgba(C[1], a*.3); g.lineWidth = (w || 2)*2.6; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke(); g.strokeStyle = rgba(C[0], a); g.lineWidth = w || 2; g.beginPath(); g.ellipse(x, y, r, r*.5, 0, 0, TAU); g.stroke(); };
/* the hawk sigil over a marked foe: spread wings, a head, a tail, in gold */
function sigil(g, x, y, C, a){ stroke(g, C[2], a*.6, 4, [[x - 9, y - 2], [x - 4, y - 5], [x, y - 1], [x + 4, y - 5], [x + 9, y - 2]]); stroke(g, C[0], a, 2, [[x - 9, y - 2], [x - 4, y - 5], [x, y - 1], [x + 4, y - 5], [x + 9, y - 2]]);
  px(g, C[0], a, x - 1, y - 4, 2, 2); px(g, C[1], a, x - 1, y, 2, 3); px(g, C[1], a, x - 2, y + 3, 4, 1); }
/* the gold pin over the foe Wren pinned: a shaft and its fletching, a ring round it */
function pinGlyph(g, x, y, C, a){ stroke(g, C[1], a*.5, 4, [[x, y - 12], [x, y + 4]]); stroke(g, C[0], a, 2, [[x, y - 12], [x, y + 4]]); stroke(g, C[0], a, 1, [[x - 3, y - 12], [x, y - 9], [x + 3, y - 12]]); px(g, C[0], a, x - 2, y + 4, 5, 1); g.strokeStyle = rgba(C[1], a*.8); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 4, 7, 3, 0, 0, TAU); g.stroke(); }

/* one cast, drawn where it acts (S: world to screen; LPOS: a unit's drawn place) */
export function drawFounderFx(g, f, S, run, LPOS){
  const k = Math.min(1, f.t/f.life), unit = id => id == null ? null : run.heroes.find(h => h.id === id) || run.foes.find(o => o.id === id), at = id => { const u = unit(id); return u ? S(...LPOS(u)) : null; };
  const C = FMFX[f.m].c, me = at(f.id), foe = at(f.fid), ally = at(f.to), p = foe || S(f.x, f.y), sd = f.seed, sw = Math.sin(Math.PI*Math.min(1, k*1.2)), T = f.t;
  if (f.k === 'fmicon'){ if (!me) return; const y = me[1] - 48 - k*14, a = k < .15 ? k/.15 : 1 - Math.max(0, k - .7)/.3; g.save(); g.globalAlpha = Math.max(0, a); drawFmIcon(g, f.m, me[0] - 8, y - 8, 1); g.restore(); return; }
  g.save(); g.globalCompositeOperation = 'lighter';
  switch (f.m){
    case 'dive': { const [x, y] = p, hit = .45, a = Math.min(1, T*3)*(1 - Math.max(0, k - .85)/.15);      // Mira's stoop out of the dark in an arc (she is drawn by view/mira.js), the flash where she strikes, the hawk sigil over the foe while the mark lasts
      if (T < hit){ const q = T/hit; for (let i = 0; i < 18; i++){ const t = i/18; if (t > q) break; const ax = x - 70 + 70*t + Math.sin(t*Math.PI)*-22, ay = y - 90 + 74*t*t; px(g, i % 2 ? C[0] : C[1], (.25 + .75*t)*(1 - q*.4), ax, ay, 2, 2); } }
      if (T >= hit && T < hit + .5){ const q = (T - hit)/.5; if (q < .2) takeFlash(.025); glowAt(g, x, y - 18, 22, C[1], .55*(1 - q)); for (let i = 0; i < 12; i++){ const an = i/12*TAU + sd, d = 4 + q*20; px(g, i % 3 ? C[1] : C[2], 1 - q, x + Math.cos(an)*d, y - 18 + Math.sin(an)*d*.7 + q*q*8, 2, 1); } }
      const on = unit(f.fid); if (on && on.alive) f.gone = null; else if (f.gone == null) f.gone = T; const left = f.gone == null ? 1 : 1 - (T - f.gone)/.4;      /* (the mark is the foe's: gone with them, never left on the bare floor) */
      if (T >= hit && left > 0){ const by = y - 40 + Math.sin(T*2.6)*2; glowAt(g, x, by, 14, C[1], .3*a*left); sigil(g, x, by, C, a*left); bigRing(g, x, y, 12 + Math.sin(T*4), C, .55*a*left, 1); } break; }
    case 'saving': { if (!me) break; const [fx0, fy0] = p, sx = me[0] + 6*(me[0] < fx0 ? 1 : -1), sy = me[1] - 18, ex = fx0, ey = fy0 - 14, fly = Math.min(1, k*5);      // the streak: a thick beam with a bright head and a trail; the burst where it pins; the pin glyph; the friend warded; Mira's cry
      const hx = sx + (ex - sx)*fly, hy = sy + (ey - sy)*fly, tx = sx + (ex - sx)*Math.max(0, fly - .45), ty = sy + (ey - sy)*Math.max(0, fly - .45);
      beam(g, tx, ty, hx, hy, 3, C, (1 - k)*.95); glowAt(g, hx, hy, 10, C[0], .7*(1 - k)); px(g, '255,255,255', 1 - k, hx - 2, hy - 1, 4, 2);
      if (fly >= 1){ const q = (k - .2)/.8; if (q < .15) takeFlash(.05); glowAt(g, ex, ey, 30*(1 - q*.4), C[1], .6*(1 - q));
        for (let i = 0; i < 16; i++){ const an = i/16*TAU + sd, d0 = 3 + q*6, d1 = d0 + 6 + q*16; stroke(g, i % 2 ? C[0] : C[1], (1 - q)*.9, 1, [[ex + Math.cos(an)*d0, ey + Math.sin(an)*d0*.7], [ex + Math.cos(an)*d1, ey + Math.sin(an)*d1*.7 + q*q*6]]); }
        pinGlyph(g, fx0, fy0 - 34 - q*3, C, Math.min(1, (1 - q)*1.6)); }
      if (ally){ const r = 12 + 5*k; g.strokeStyle = rgba(C[1], .75*sw); g.lineWidth = 2; g.beginPath(); g.ellipse(ally[0], ally[1] - 12, r, r*.8, 0, 0, TAU); g.stroke(); glowAt(g, ally[0], ally[1] - 12, 16, C[1], .3*sw); }
      if (k < .7) for (let j = 0; j < 3; j++){ const rr = 4 + j*4 + k*14; g.strokeStyle = rgba(C[0], (.7 - k)); g.lineWidth = 2; g.beginPath(); g.arc(me[0] + 14, me[1] - 52, rr, -.8, .8); g.stroke(); }
      break; }
    case 'lastlight': { if (!me) break; const [x, y] = me; takeFlash(.02*(1 - k)); glowAt(g, x, y - 20, 28, C[1], .5*(1 - k)); bigRing(g, x, y, 14 + k*22, C, .9*(1 - k), 2); break; }
    case 'read': { const [x, y] = me || p;      // glyph rings unfurling round Odrin, rising and turning, and runes flowing from him to the master
      for (let L = 0; L < 3; L++){ const kk = Math.max(0, Math.min(1, (k - L*.12)*2.2)), r = 13 + L*6, yy = y - 6 - L*14 - k*6, n = 10 + L*2, show = Math.ceil(n*kk), a = sw*(1 - L*.15);
        g.strokeStyle = rgba(C[1], .55*a); g.lineWidth = 1; g.beginPath(); g.ellipse(x, yy, r, r*.4, 0, 0, TAU*kk); g.stroke();
        for (let i = 0; i < show; i++){ const an = i/n*TAU + T*(L % 2 ? -1.2 : 1.2); rune(g, x + Math.cos(an)*r, yy + Math.sin(an)*r*.4 + 2, i % 2 ? C[0] : C[1], .95*a, sd + i + L*7); } }
      glowAt(g, x, y - 24, 26, C[1], .4*sw);
      if (foe){ for (let i = 0; i < 9; i++){ const t = (T*.7 + i/9) % 1, mx = x + (foe[0] - x)*t, my = (y - 34) + (foe[1] - 24 - (y - 34))*t - Math.sin(t*Math.PI)*24; rune(g, mx, my, i % 2 ? C[0] : C[1], .95*sw*Math.sin(t*Math.PI), sd + i*3); glowAt(g, mx, my - 2, 5, C[1], .2*sw); } }
      break; }
    case 'word': { const [x, y] = p, src = me || p, ox = x - 10, oy = y - 58, draw = Math.min(1, k/.55), N = WORD_RUNE.length;      // a large rune drawn in the air at the door, stroke by stroke, then the door flaring open in violet
      for (let i = 0; i < N; i++){ const q = Math.max(0, Math.min(1, draw*N - i)); if (!q) continue; const [[a0, b0], [a1, b1]] = WORD_RUNE[i], P0 = [ox + a0*2, oy + b0*2.4], P1 = [ox + a0*2 + (a1 - a0)*2*q, oy + b0*2.4 + (b1 - b0)*2.4*q];
        const fade = k > .8 ? 1 - (k - .8)/.2 : 1; stroke(g, C[1], .45*fade, 5, [P0, P1]); stroke(g, C[0], .95*fade, 2, [P0, P1]); }
      if (k < .55) for (let i = 0; i < 6; i++){ const t = (T*1.6 + i/6) % 1; px(g, C[0], (1 - t)*.8, src[0] + (x - src[0])*t, src[1] - 30 + (oy + 20 - src[1] + 30)*t, 2, 1); }
      if (k >= .55){ const q = (k - .55)/.45; if (q < .12) takeFlash(.04); glowAt(g, x, y - 20, 36*(1 - q*.3), C[1], .6*(1 - q)); px(g, C[0], .6*(1 - q), x - 4, y - 70, 9, 66); px(g, '255,255,255', .5*(1 - q), x - 1, y - 70, 3, 66);
        for (let i = 0; i < 14; i++){ const an = i/14*TAU + sd, d = 6 + q*30; px(g, C[i % 2], 1 - q, x + Math.cos(an)*d, y - 20 + Math.sin(an)*d*.6, 2, 1); } bigRing(g, x, y, 10 + q*28, C, 1 - q, 2); }
      break; }
    case 'unravel': { const [x, y] = p, src = me || p;      // the rite torn apart: its burning ring shatters into shards that Odrin draws in
      const RC = ['255,200,150', '255,120,70'];
      if (k < .25){ const q = k/.25; bigRing(g, x, y - 16, 16, [RC[0], RC[1]], 1 - q*.3, 2); glowAt(g, x, y - 16, 24, RC[1], .5); for (let i = 0; i < 8; i++){ const an = i/8*TAU + q*2; stroke(g, RC[0], .9, 2, [[x + Math.cos(an)*16, y - 16 + Math.sin(an)*8], [x + Math.cos(an + .5)*16, y - 16 + Math.sin(an + .5)*8]]); } if (q > .8) takeFlash(.03); }
      else { const q = (k - .25)/.75; for (let i = 0; i < 22; i++){ const an = i/22*TAU + sd, out = Math.min(1, q*3), d = 16 + out*18, bx = x + Math.cos(an)*d, by = y - 16 + Math.sin(an)*d*.55, back = Math.max(0, (q - .33)/.67), mx = bx + (src[0] - bx)*back*back, my = by + (src[1] - 22 - by)*back*back;
          px(g, back > 0 ? C[i % 2] : RC[i % 2], 1 - back*.6, mx, my, 2, back > .2 ? 1 : 2); }
        if (me) glowAt(g, me[0], me[1] - 22, 14 + 10*q, C[1], .5*q*(1 - q)*2); }
      break; }
    case 'unbroken': { if (!me) break; const [x, y] = me, rr = (f.r || 2.5)*16, R = 8 + rr*Math.min(1, k*3.2);      // the big one: a red flash on her, the roar as a burst of red light and dust, a thick shockwave going out fast with debris
      if (k < .12){ takeFlash(.06); glowAt(g, x, y - 16, 34, C[1], .7); }
      if (k < .45){ const q = k/.45; for (let i = 0; i < 14; i++){ const an = i/14*TAU + sd, d0 = 6 + q*6, d1 = d0 + 12 + q*24; stroke(g, i % 2 ? C[0] : C[1], (1 - q)*.9, i % 3 ? 1 : 2, [[x + Math.cos(an)*d0, y - 20 + Math.sin(an)*d0*.7], [x + Math.cos(an)*d1, y - 20 + Math.sin(an)*d1*.7]]); } }
      for (const [d, a0, w] of [[0, 1, 3], [.08, .55, 2]]){ const kk = Math.max(0, k - d), RR = 8 + rr*Math.min(1, kk*3.2); if (kk > 0) bigRing(g, x, y, RR, C, a0*(1 - kk), w); }
      for (let i = 0; i < 18; i++){ const an = i/18*TAU + sd*.7, t = Math.min(1, k*2.4), d = 6 + t*(R*.9), h0 = Math.sin(Math.min(1, k*2)*Math.PI)*(8 + (i % 4)*4); px(g, i % 3 ? '150,112,90' : '200,160,130', (1 - k)*.95, x + Math.cos(an)*d, y + Math.sin(an)*d*.5 - h0, i % 2 ? 2 : 1, i % 2 ? 2 : 1); }      /* debris and dust flung out */
      for (let j = 0; j < 3; j++){ const rr2 = 6 + j*5 + k*18; g.strokeStyle = rgba(C[0], (1 - k)*.8); g.lineWidth = 2; g.beginPath(); g.arc(x, y - 24, rr2, -2.5, -.6); g.stroke(); } break; }
    case 'fury': { const r = (f.r || 8)*16*.5; for (const h of run.heroes){ if (h.downed || !h.alive || h.id === f.id) continue; const q = S(...LPOS(h)); if (!me || Math.hypot(q[0] - me[0], q[1] - me[1]) > r*2) continue;
        bigRing(g, q[0], q[1], 10 + k*6, C, .8*sw, 2); glowAt(g, q[0], q[1] - 16, 18, C[1], .45*sw); for (let i = 0; i < 10; i++){ const t = (k*2 + i/10) % 1; px(g, i % 3 ? C[1] : C[0], (1 - t)*sw, q[0] - 7 + i*1.5 + Math.sin(t*6 + i)*1.5, q[1] - 4 - t*32, 2, 2); }
        if (me && k < .4){ beam(g, me[0], me[1] - 10, me[0] + (q[0] - me[0])*k/.4, me[1] - 10 + (q[1] - me[1])*k/.4, 2, C, 1 - k/.4); } } break; }
    case 'call': case 'none': { if (!me) break; const [x, y] = me, rr = (f.r || 7)*16;      // the sword raised: a pillar of gold light from the blade into the sky; gold rings rolling out over the party; every friend it reaches flashing gold
      const up = Math.min(1, k*5), fade = 1 - Math.max(0, k - .6)/.4; if (k < .08) takeFlash(.04);
      g.fillStyle = rgba(C[1], .25*fade); g.fillRect(R0(x - 3), R0(y - 34 - 150*up), 12, R0(150*up)); g.fillStyle = rgba(C[0], .7*fade); g.fillRect(R0(x + 1), R0(y - 34 - 150*up), 4, R0(150*up)); g.fillStyle = rgba('255,255,255', .6*fade); g.fillRect(R0(x + 2), R0(y - 34 - 150*up), 2, R0(150*up));
      glowAt(g, x + 3, y - 36, 22, C[1], .55*fade);
      for (let j = 0; j < 3; j++){ const kk = Math.max(0, Math.min(1, (k - j*.12)*1.8)); if (kk > 0 && kk < 1) bigRing(g, x, y, 10 + rr*kk, C, .85*(1 - kk), 3 - j*.5); }
      for (const h of run.heroes){ if (h.id === f.id || !h.alive || h.downed) continue; const q = S(...LPOS(h)), d = Math.hypot(q[0] - x, (q[1] - y)*2); if (d > rr) continue; const at0 = .1 + d/rr*.35, q2 = (k - at0)/.3; if (q2 <= 0 || q2 >= 1) continue;
        glowAt(g, q[0], q[1] - 14, 18, C[1], .55*(1 - q2)); px(g, C[0], .9*(1 - q2), q[0] - 1, q[1] - 40 + q2*10, 3, 26); for (let i = 0; i < 5; i++){ const t = (q2 + i/5) % 1; px(g, C[i % 2], (1 - t)*.9, q[0] - 6 + i*3, q[1] - 4 - t*22, 1, 2); } }
      if (f.m === 'none'){ const ka = Math.min(1, T*2.5)*(1 - Math.max(0, k - .88)/.12), bx = x - 6, by = y - 22, un = Math.min(1, T*1.6);      // the golden banner of light unfurling behind him, the cloth moving; a gold dome over each friend in reach
        px(g, C[2], .9*ka, bx - 20, by - 70, 3, 76); px(g, C[0], .95*ka, bx - 22, by - 74, 7, 4); glowAt(g, bx - 18, by - 72, 8, C[0], .5*ka);
        for (let c = 0; c < 34; c++){ const len = R0(50*un*(1 - (c > 26 ? (c - 26)*.06 : 0))), wave = Math.sin(T*3.4 + c*.28)*3*(c/34), cx = bx - 17 + c, top = by - 68 + wave; if (len <= 0) continue;
          g.fillStyle = rgba(c % 6 === 0 ? C[0] : C[1], .42*ka); g.fillRect(cx, R0(top), 1, len); if (c % 3 === 0) px(g, C[0], .5*ka, cx, top + len - 1, 1, 2); }
        if (un > .6){ const ua = ka*(un - .6)/.4, qx = bx - 1, qy = by - 58; stroke(g, C[2], .7*ua, 5, [[qx, qy], [qx + 6, qy + 24]]); stroke(g, '255,255,255', .9*ua, 2, [[qx, qy], [qx + 6, qy + 24]]); stroke(g, C[0], .9*ua, 2, [[qx - 3, qy + 4], [qx + 2, qy - 4], [qx + 5, qy + 6]]); }      /* the guild's quill on it */
        glowAt(g, bx, by - 44, 36, C[1], .35*ka);
        for (const h of run.heroes){ if (!h.alive || h.downed) continue; const q = S(...LPOS(h)); if (Math.hypot(q[0] - x, (q[1] - y)*2) > 6*16) continue; const da = ka*(.35 + .15*Math.sin(T*5 + h.id));
          g.strokeStyle = rgba(C[1], da); g.lineWidth = 2; g.beginPath(); g.ellipse(q[0], q[1] - 2, 13, 26, 0, Math.PI, TAU); g.stroke(); g.strokeStyle = rgba(C[0], da*.6); g.lineWidth = 1; g.beginPath(); g.ellipse(q[0], q[1] - 2, 10, 22, 0, Math.PI*1.1, Math.PI*1.9); g.stroke(); } }
      break; } }
  g.restore(); }

/* a heat shimmer: wavering red-gold lines and embers rising off one standing there (War-Song, the friends' fury) */
function shimmer(g, x, y, now, C, a){ for (let i = 0; i < 4; i++){ const ph = now*2.4 + i*1.7, sx = x - 7 + i*4.5; for (let j = 0; j < 7; j++) px(g, j % 2 ? C[0] : C[1], a*(1 - j/7), sx + Math.sin(ph + j*.9)*1.4, y - 4 - j*4, 1, 3); }
  for (let i = 0; i < 7; i++){ const t = (now*.9 + i/7) % 1; px(g, i % 2 ? C[0] : '255,240,200', Math.min(1, (1 - t)*a*1.6), x - 8 + i*2.6 + Math.sin(now*3 + i)*1.5, y - 8 - t*36, 2, 2); } }      /* embers rising clearly */
/* what lasts while it holds, every frame (from view/skillfx.js drawLasting): Mira, the War-Song and the fury as a heat
   shimmer, Wren's Last Light as a pillar of dawn, Unbroken's sliver */
export function drawFounderLasting(g, run, S, now){
  const Y = run.heroes.find(h => h.name === 'Brynja' && isFounder(h) && h.alive && !h.downed && h.rage > 0 && run.inFight), YP = Y && [Y.x, Y.y];
  for (const h of run.heroes){ if (!h.alive && !run.home) continue; const [x, y] = S(h.x, h.y), founder = isFounder(h) && (!run.home || (typeof h.id === 'string' && h.id.startsWith('h_')) || h.hero);
    if (founder && h.name === 'Wren' && !h.downed && !run.raid && !h.sleep && !h.asleep && !h.lying && !h.inTent && !h.carried && !h.outOfTown){ g.save(); g.globalCompositeOperation = 'source-over'; drawMira(g, run, h, x, y, now, S); g.restore(); }
    if (h.downed) continue;
    const fury = (h.buffs || []).some(b => b.fury && b.until > run.t), song = YP && h !== Y && Math.hypot(h.x - YP[0], h.y - YP[1]) <= 4;
    if (fury || song) shimmer(g, x, y, now + (+h.id || 0), ['255,200,120', '236,90,50'], fury ? .9 : .7); if (song) glowAt(g, x, y - 14, 12, '236,110,60', .22);
    if (founder && h === Y){ const ph = (now*.9) % 1; ring(g, x, y, 4*16*(.4 + .6*ph), '236,90,60', .3*(1 - ph), 32, now*.3); }
    if (founder && h.name === 'Brynja' && h.deathless > run.t){ const p = .5 + .5*Math.sin(now*9); glowAt(g, x, y - 14, 16, '236,64,48', .35 + .2*p); for (let i = 0; i < 5; i++){ const t = (now*1.6 + i/5) % 1; px(g, '255,170,110', (1 - t)*.85, x - 8 + i*4, y - 4 - t*30, 1, 2); } }
    if (founder && h.name === 'Wren' && h.lastLight && run.heroes.filter(q => q.alive && !q.downed && !q.ally).length === 1){ const p = .5 + .5*Math.sin(now*2);      /* a steady pillar of dawn on her and a gold rim */
      g.fillStyle = rgba('255,220,150', .14 + .04*p); g.fillRect(R0(x - 9), R0(y - 120), 18, 118); g.fillStyle = rgba('255,244,214', .18); g.fillRect(R0(x - 3), R0(y - 120), 6, 118);
      glowAt(g, x, y - 18, 20, '255,220,150', .3 + .1*p); g.strokeStyle = rgba('255,236,190', .5 + .2*p); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 13, 7, 14, 0, 0, TAU); g.stroke(); } } }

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
