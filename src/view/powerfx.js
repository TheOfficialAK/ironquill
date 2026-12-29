/* Legendary powers, seen (iq-m5-199, the equipment spec's 5A: "each power's name shows in the fight when it fires, and
   its effect is drawn in the power's own look"). The fight leaves a 'power' event when one fires (sim/run.js pwFire: a
   look at most every PWT.look seconds a power, its name at most once a hero every PWT.name seconds). The name rises over
   the hero in orange, as skill names rise in their side's colour; the look is drawn where it acted: on the foe it struck
   or laid open, on the ally it mended or warded, or round the hero. Each look is small pixel work in the game's way:
   hue-shifted ramps, no black, lit sides up, at most a few dozen pixels, 'lighter' only at low alpha, so a busy fight
   never washes out. View only: nothing here touches the fight; its flicker comes from the clock.
   Looks: wall (a ward's shield), crack (a foe laid open), echo (a cast's ghost), banner (a rally held), mend (a thread of
   light to an ally), hammer (a hammer falling again), ring (a wider sweep), blood, arrows, eye (the hunter's mark), roots,
   fang, venom, spark, frost (the ground slick), star (a second star), flame, drain, note, storm, bell. */
import { squadRaid } from './floatnums.js';
export const PW_LIFE = {wall: .8, crack: .7, echo: .6, banner: .9, mend: .8, hammer: .6, ring: .5, blood: .6, arrows: .45, eye: .8, roots: .8, fang: .4, venom: .8, spark: .45, frost: 1, star: .6, flame: .7, drain: .8, note: 1, storm: .45, bell: .8};
/* each look's ramp, lightest first */
const C = {gold: ['#fff2bc', '#ffcf5a', '#c08a2a'], orange: ['#ffdcaa', '#f39a48', '#b0582a'], red: ['#ff9a8a', '#c83a3a', '#6a1e22'], green: ['#d8ffc0', '#8fd46a', '#3a8a3e'],
  venom: ['#e0ffb0', '#9ad83a', '#4a7a1e'], blue: ['#e0f0ff', '#a8d0ff', '#4a7ad0'], violet: ['#f4d8ff', '#d08af0', '#8a4ab0'], ember: ['#ffe08a', '#f39a48', '#b0582a'], drain: ['#c8f0b0', '#5aa85a', '#2a4a3a'], bark: ['#c8b080', '#7a8a3a', '#4a3a22']};
const LOOK_COL = {wall: 'gold', crack: 'orange', echo: 'violet', banner: 'gold', mend: 'gold', hammer: 'gold', ring: 'orange', blood: 'red', arrows: 'ember', eye: 'gold', roots: 'bark', fang: 'blue', venom: 'venom', spark: 'blue', frost: 'blue', star: 'ember', flame: 'ember', drain: 'drain', note: 'gold', storm: 'blue', bell: 'gold'};
/* (in a raid of squads a power goes off without its name; its look is everybody's) */
/* a 'power' event into the view: its name over the hero (orange), and its look */
export function powerIngest(e, fx, nums, run){ if (e.type !== 'power') return false;
  if (e.nm && nums && !squadRaid(run)){ if (nums.length > 12) nums.shift(); nums.push({id: e.id, x: 0, y: 0, t: 0, n: String(e.name || '').toUpperCase(), col: '#f39a48', dx: 0, dy: 22, follow: true, life: 1.5, pw: true}); }
  if (fx.filter(f => f.k === 'pw').length > 18) return true;      // (a busy fight: never a pile of looks)
  fx.push({k: 'pw', look: e.look, id: e.id, to: e.to, to2: e.to2, fid: e.fid, x: e.tx != null ? e.tx : e.x, y: e.ty != null ? e.ty : e.y, r: e.r || 0, t: 0, life: PW_LIFE[e.look] || .6, seed: (e.id || 1)*5.71 + (e.fid || 0)*2.3});
  return true; }
const px = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w || 1, h || 1); };
const line = (g, c, x0, y0, x1, y1, step) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)/(step || 1))); for (let i = 0; i <= n; i++){ const t = i/n; px(g, c, x0 + (x1 - x0)*t, y0 + (y1 - y0)*t); } };
/* one look, drawn where it acted (S: world to screen; LPOS: a unit's drawn place) */
export function drawPowerFx(g, f, S, run, LPOS){
  const k = f.t/f.life, unit = id => id == null ? null : run.heroes.find(h => h.id === id) || run.foes.find(o => o.id === id), at = id => { const u = unit(id); return u ? S(...LPOS(u)) : null; };
  const R = C[LOOK_COL[f.look] || 'orange'], hero = at(f.id), foe = at(f.fid), ally = at(f.to), p = foe || ally || S(f.x, f.y), a = Math.sin(Math.PI*Math.min(1, k*1.15));
  if (!p) return; const [x, y] = p, sd = f.seed;
  g.save();
  switch (f.look){
    case 'wall': { const q = ally || hero || p, r = 9 + 3*k; g.globalAlpha = .7*a;      // a shield of light round the one warded
      for (let i = 0; i < 18; i++){ const an = i/18*6.283, wx = q[0] + Math.cos(an)*r, wy = q[1] - 8 + Math.sin(an)*r*.8; px(g, i % 3 ? R[1] : R[0], wx, wy); }
      px(g, R[0], q[0] - 1, q[1] - 18 - 2*k, 3, 1); px(g, R[2], q[0], q[1] - 17 - 2*k, 1, 3); break; }
    case 'crack': { g.globalAlpha = .9*(1 - k); let cx = x - 6, cy = y - 16;      // a jagged crack across the foe
      for (let i = 0; i < 6; i++){ const nx = cx + 2.2, ny = cy + ((i*7 + Math.round(sd)) % 3) - 1 + 1.2; line(g, i % 2 ? R[1] : R[0], cx, cy, nx, ny); cx = nx; cy = ny; }
      px(g, R[2], x - 1, y - 22, 3, 1); px(g, R[1], x, y - 23); break; }
    case 'echo': { g.globalCompositeOperation = 'lighter';      // the cast's ghost, ringing out twice
      for (const d of [0, .3]){ const kk = Math.max(0, Math.min(1, (k - d)/.7)); if (!kk) continue; g.globalAlpha = .5*(1 - kk); const r = 4 + 12*kk;
        for (let i = 0; i < 16; i++){ const an = i/16*6.283 + sd; px(g, i % 2 ? R[1] : R[0], x + Math.cos(an)*r, y - 6 + Math.sin(an)*r*.5); } } break; }
    case 'banner': { const q = hero || p; g.globalAlpha = .85*a;      // small pennants rising round the hero
      for (let i = 0; i < 3; i++){ const bx = q[0] + (i - 1)*7, by = q[1] - 14 - k*14 - (i % 2)*3; px(g, R[2], bx, by, 1, 6); px(g, R[1], bx + 1, by, 3, 2); px(g, R[0], bx + 1, by, 1, 1); px(g, R[1], bx + 1, by + 2, 2, 1); } break; }
    case 'mend': case 'drain': { const src = f.look === 'drain' ? (foe || p) : (hero || p), dst = f.look === 'drain' ? (ally || hero || p) : (ally || p);      // a thread of light from the one who cast it to the one it reached
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .7*a; const n = Math.max(5, Math.round(Math.hypot(dst[0] - src[0], dst[1] - src[1])/3));
      for (let i = 0; i <= n; i++){ const t = i/n, wx = src[0] + (dst[0] - src[0])*t, wy = src[1] - 10 + (dst[1] - src[1])*t - Math.sin(Math.PI*t)*5; if ((i + Math.floor(k*12)) % 3) px(g, i % 2 ? R[1] : R[0], wx, wy); }
      for (let i = 0; i < 4; i++){ const ph = (k + i/4) % 1; px(g, R[0], dst[0] + (i - 1.5)*3, dst[1] - 6 - ph*12); } break; }
    case 'hammer': { const fall = Math.min(1, k*2.2), hy = y - 30 + fall*18; g.globalAlpha = .9*(1 - Math.max(0, k - .6)/.4);      // a hammer of light falling again
      px(g, R[2], x - 1, hy - 8, 2, 8); px(g, R[1], x - 4, hy - 11, 9, 4); px(g, R[0], x - 4, hy - 11, 9, 1);
      if (fall >= 1){ const r = 4 + 10*(k - .45); for (let i = 0; i < 12; i++){ const an = i/12*6.283; px(g, R[1], x + Math.cos(an)*r, y - 4 + Math.sin(an)*r*.45); } } break; }
    case 'ring': case 'frost': { const q = hero || p, r0 = Math.max(10, (f.r || 2)*13), r = r0*(f.look === 'frost' ? 1 : .5 + .5*k); g.globalAlpha = (f.look === 'frost' ? .55 : .7)*(1 - k*.8);      // a wider sweep, or the ground gone slick
      const n = Math.round(r*.9); for (let i = 0; i < n; i++){ const an = i/n*6.283 + sd; if (f.look === 'frost' && (i*7 + Math.round(sd)) % 3) continue; px(g, i % 4 ? R[1] : R[0], q[0] + Math.cos(an)*r, q[1] + Math.sin(an)*r*.5); }
      if (f.look === 'frost') for (let i = 0; i < 6; i++){ const an = sd + i*1.05, d = r*.55; const cx = q[0] + Math.cos(an)*d, cy = q[1] + Math.sin(an)*d*.5; px(g, R[0], cx, cy - 1); px(g, R[1], cx - 1, cy); px(g, R[1], cx + 1, cy); px(g, R[2], cx, cy + 1); } break; }
    case 'blood': { const q = foe || hero || p; g.globalAlpha = .9*(1 - k);      // red drops flung round
      for (let i = 0; i < 7; i++){ const an = sd + i*.9, d = 3 + k*10; px(g, R[i % 3], q[0] + Math.cos(an)*d, q[1] - 12 + Math.sin(an)*d*.6 + k*k*6, 1, i % 2 ? 2 : 1); } break; }
    case 'arrows': { g.globalAlpha = .9*(1 - k);      // shafts fanning onto the foe
      for (let i = -1; i <= 1; i++){ const ex = x + i*5, ey = y - 10, sx = ex - 10 + k*8, sy = ey - 6 - i*2 + k*4; line(g, R[1], sx, sy, ex, ey); px(g, R[0], ex, ey); } break; }
    case 'eye': { g.globalAlpha = .9*a; const ey = y - 30, open = Math.abs(Math.sin(k*Math.PI)) > .2;      // the hunter's eye over the foe
      px(g, R[2], x - 4, ey, 9, 1); if (open){ px(g, R[1], x - 3, ey - 1, 7, 1); px(g, R[1], x - 3, ey + 1, 7, 1); px(g, R[0], x, ey, 1, 1); } break; }
    case 'roots': { g.globalAlpha = .9*a;      // tendrils up out of the ground round the foe
      for (let i = 0; i < 4; i++){ const rx = x - 6 + i*4, h = Math.round(4 + 6*Math.min(1, k*2)); for (let j = 0; j < h; j++) px(g, j > h - 2 ? R[0] : R[(i + j) % 2 ? 1 : 2], rx + Math.round(Math.sin(j*.9 + i)*1), y + 2 - j); } break; }
    case 'fang': { g.globalAlpha = .9*(1 - k);      // two crescent cuts
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++){ const t = i/7, an = -1.2 + t*2.4; px(g, i > 2 && i < 6 ? R[0] : R[1], x + s*3 + Math.cos(an)*6*s, y - 12 + Math.sin(an)*6); } break; }
    case 'venom': { g.globalAlpha = .85*(1 - k*.7);      // green bubbles rising off the foe
      for (let i = 0; i < 5; i++){ const ph = (k + i/5) % 1, bx = x + (i - 2)*3 + Math.sin(ph*6 + i)*1.2, by = y - 6 - ph*16; px(g, R[ph < .5 ? 1 : 0], bx, by); if (i % 2) px(g, R[2], bx + 1, by + 1); } break; }
    case 'spark': case 'storm': { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8*(1 - k);      // a bolt onto the foe (and on to the one beside it)
      const bolt = (bx, by, tx, ty) => { let cx = bx, cy = by; const n = 6; for (let i = 1; i <= n; i++){ const t = i/n, nx = bx + (tx - bx)*t + (i < n ? ((i*13 + Math.round(sd)) % 5) - 2 : 0), ny = by + (ty - by)*t; line(g, i % 2 ? R[0] : R[1], cx, cy, nx, ny); cx = nx; cy = ny; } };
      if (f.look === 'storm') bolt(x + 2, y - 44, x, y - 10); else bolt(x - 8, y - 18, x + 6, y - 8);
      const o = at(f.to2); if (o) bolt(x, y - 10, o[0], o[1] - 10); break; }
    case 'star': { const fall = Math.min(1, k*2), sx = x + 14 - fall*14, sy = y - 40 + fall*30; g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8*(1 - Math.max(0, k - .5)*2);      // a second star falling
      line(g, R[2], sx + 6, sy - 6, sx, sy); px(g, R[0], sx - 1, sy - 1, 3, 3); if (fall >= 1) for (let i = 0; i < 10; i++){ const an = i/10*6.283, r = 3 + 9*(k - .5); px(g, R[1], x + Math.cos(an)*r, y - 8 + Math.sin(an)*r*.5); } break; }
    case 'flame': { const q = hero || p; g.globalCompositeOperation = 'lighter';      // small flames licking up round the hero
      for (let i = 0; i < 8; i++){ const an = i/8*6.283 + sd, ph = (k*2 + i/8) % 1; g.globalAlpha = .7*(1 - ph)*(1 - k*.5); px(g, ph < .35 ? R[0] : R[1], q[0] + Math.cos(an)*10, q[1] - 2 + Math.sin(an)*5 - ph*9); } break; }
    case 'note': { const q = hero || p; g.globalAlpha = .9*a;      // notes rising from the singer
      for (let i = 0; i < 3; i++){ const ph = (k + i/3) % 1, nx = q[0] + (i - 1)*6 + Math.sin(ph*5)*2, ny = q[1] - 14 - ph*16; px(g, R[1], nx, ny, 2, 2); px(g, R[2], nx + 2, ny - 4, 1, 5); px(g, R[0], nx, ny); } break; }
    case 'bell': { const q = hero || p; g.globalAlpha = .9*a;      // a small bell over the wearer, its ring reaching the ally
      px(g, R[2], q[0] - 2, q[1] - 30, 5, 4); px(g, R[1], q[0] - 1, q[1] - 31, 3, 1); px(g, R[0], q[0] - 1, q[1] - 30, 1, 2); px(g, R[2], q[0], q[1] - 26);
      const d = ally; if (d){ g.globalAlpha = .45*a; for (let i = 0; i < 3; i++){ const r = 4 + i*4 + k*6; for (let j = -3; j <= 3; j++) px(g, R[1], d[0] + Math.sin(j*.4)*r, d[1] - 12 + Math.cos(j*.4)*r*.5 - r*.5); } } break; }
    default: { g.globalAlpha = .7*(1 - k); for (let i = 0; i < 6; i++){ const an = sd + i*1.05, d = 3 + k*8; px(g, R[i % 3], x + Math.cos(an)*d, y - 12 + Math.sin(an)*d*.6); } }
  }
  g.restore();
}
