// The room taking part in the fight, drawn (sim/elements.js): lightning running through water and up whoever stands in
// it, and people dripping once they are out. View only: each figure is made from the event's own seed, no two alike.
import { glow } from './spells.js';
const h01 = (a, b = 0, c = 0) => { let h = Math.imul(a + 1, 374761393) ^ Math.imul(b + 11, 668265263) ^ Math.imul(c + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
export const CURRENT = {life: .95, front: .26, reroll: .075, arms: 9, hold: .42};      // the whole of it, how long it takes to cross, how often each arm jumps, how many wander, when it starts to die

/* the way back from a cell of the pool to where the lightning struck: cell by cell towards fewer steps */
function wayBack(P, W, i, seed){ const out = [i]; let n = P.get(i), guard = 40; while (n > 0 && guard--){ const near = [i - 1, i + 1, i - W, i + W].filter(j => P.has(j) && P.get(j) < n); if (!near.length) break; i = near[Math.floor(h01(seed, i, n)*near.length)]; n = P.get(i); out.push(i); } return out.reverse(); }
export function currentIngest(e, fx, run){ if (e.type !== 'current') return false;
  const W = run.d.W, P = new Map(e.pool || []), arms = [], mid = i => [i % W + .5 + (h01(i, e.seed, 1) - .5)*.6, Math.floor(i/W) + .5 + (h01(i, e.seed, 2) - .5)*.6];
  const path = (way, end) => { const Q = [[e.x, e.y], ...way.slice(1).map(mid)]; if (end) Q[Q.length > 1 ? Q.length - 1 : 1] = end; return Q; };
  for (const h of e.hits){ const i = Math.floor(h.y)*W + Math.floor(h.x); arms.push({p: path(P.has(i) ? wayBack(P, W, i, e.seed) : [0], [h.x, h.y]), w: 1}); }
  const far = [...P].filter(([, n]) => n >= 2); for (let k = 0; k < CURRENT.arms && far.length; k++){ const [i] = far[Math.floor(h01(e.seed, k, 5)*far.length)]; arms.push({p: path(wayBack(P, W, i, e.seed + k)), w: .5}); }
  fx.push({k: 'current', x: e.x, y: e.y, t: 0, life: CURRENT.life, seed: e.seed, arms, hits: e.hits, far: Math.max(1, ...arms.map(a => a.p.length)), wet: P.size > 0, cells: [...P].filter(([i]) => run.d.tiles[i] !== undefined).map(([i, n]) => [i % W, Math.floor(i/W), n])}); return true; }

/* one arm laid on the water: short crooked lengths, thrown afresh every few hundredths, thin twigs off its elbows */
function arm(g, S, A, f, roll, a, front){ const {p, w} = A; let [x, y] = S(p[0][0], p[0][1]), n = 0;
  const from = w < 1 && A.k % 3 && p.length > 3 ? 2 : 1; if (from > 1) [x, y] = S(p[1][0], p[1][1]);      /* (most wanderers fork off a pace out, so the middle is never a white knot) */
  for (let i = from; i < p.length; i++){ if (i > front + 1) break; const cut = Math.min(1, front + 1 - i + .35), [X, Y] = S(p[i][0], p[i][1]), L = Math.hypot(X - x, Y - y), m = Math.max(2, Math.round(L/5)); const x0 = x, y0 = y;
    for (let j = 1; j <= m*cut; j++){ const u = j/m, off = j === m ? 0 : (h01(f.seed + roll, i*31 + j, A.k)*2 - 1)*5.5, nx = x0 + (X - x0)*u + off, ny = y0 + (Y - y0)*u + off*.3*(h01(roll, j, i) > .5 ? 1 : -1);
      seg(g, x, y, nx, ny, w, a); if (h01(f.seed, i*17 + j + roll*5, 3) < .3*w + .12){ const t = 5 + h01(j, roll, i)*9, s = h01(i, j, roll) > .5 ? 1 : -1; seg(g, nx, ny, nx + t*s, ny + t*(h01(j, i, f.seed) - .5)*.7, .3, a*.75); }
      x = nx; y = ny; n++; } } return [x, y]; }
function seg(g, x0, y0, x1, y1, w, a){ const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); const c = w > .8 ? 2 : 1;
  for (const [col, al, th] of [['#6f8cff', .34*a, c + 2], ['#bcd6ff', .8*a, c], ['#ffffff', w > .4 ? a : 0, 1]]){ if (al < .02) continue; g.fillStyle = col; g.globalAlpha = Math.min(1, al); for (let i = 0; i <= n; i += th > 2 ? 2 : 1){ const u = i/n; g.fillRect(Math.round(x0 + (x1 - x0)*u) - (th >> 1), Math.round(y0 + (y1 - y0)*u) - (th > 2 ? 1 : 0), th, th > 2 ? 3 : 1); } } }

const state = f => { const t = f.t, roll = Math.floor(t/CURRENT.reroll); return {t, roll, front: f.far*Math.min(1, t/CURRENT.front), die: t < CURRENT.hold ? 1 : Math.max(0, 1 - (t - CURRENT.hold)/(CURRENT.life - CURRENT.hold)*1.5), fl: .72 + .28*h01(roll, f.seed)}; };
function arms(g, f, S, k0, tips){ const {t, roll, front, die, fl} = state(f); if (die <= 0) return;
  f.arms.forEach((A, k) => { A.k = k; const a = k0*die*fl*(k % 3 === roll % 3 && t > CURRENT.front ? .45 : 1), [ex, ey] = arm(g, S, A, f, roll, a, front); if (tips){ if (front < f.far && front < A.p.length) glow(g, ex, ey, 13, '190,214,255', .6*a/k0); else if (A.w < 1 && k % 2) glow(g, ex, ey, 17, '96,130,255', .22*a/k0); } }); }
/* on the water itself, under everyone: rings running out from where it struck, the light in the water, then the arms */
export function drawCurrentFloor(g, fx, S, wetAt){ for (const f of fx){ if (f.k !== 'current' || !f.wet) continue; const {t, roll, die, fl} = state(f), [sx, sy] = S(f.x, f.y);
    g.save(); for (let q = 0; q < 3; q++){ const u = (t - q*.13)/.8; if (u <= 0 || u >= 1) continue; const R = u*(3.4 + q*.6), n = Math.round(26 + R*16), a = .75*(1 - u); for (let i = 0; i < n; i++){ if (h01(i, q, f.seed) < .22 + u*.3) continue; const an = i/n*Math.PI*2, X = f.x + Math.cos(an)*R*.72, Y = f.y + Math.sin(an)*R*.72; if (!wetAt(X, Y)) continue; const [x, y] = S(X, Y); g.globalAlpha = a; g.fillStyle = h01(i, f.seed) > .6 ? '#e6f3ff' : '#8db8e6'; g.fillRect(Math.round(x), Math.round(y), 2 + (Math.abs(Math.sin(an)) > .7 ? 1 : 0), 1); } }
    g.globalCompositeOperation = 'lighter'; if (die > 0){ glow(g, sx, sy, 46, '90,140,255', .34*die*fl); for (const [X, Y] of f.arms.flatMap(A => A.p.filter((_, i) => i % 2))) if (h01(X*9 | 0, Y*9 | 0) > .4) glow(g, ...S(X, Y), 20, '70,110,235', .2*die*fl); } if (die > 0) for (const [c, r, n] of f.cells){ const lag = CURRENT.front*n/f.far; if (t < lag) continue; for (let q = 0; q < 3; q++){ const v = h01(c*3 + q, r, f.seed + (roll >> 1)); if (v > .62) continue; const [x, y] = S(c + h01(c, r, q), r + h01(r, c, q + 4)); g.globalAlpha = die*fl*(.85 - n*.09)*(.4 + v); g.fillStyle = v > .4 ? '#dcebff' : '#7ea6f0'; g.fillRect(Math.round(x), Math.round(y), 2 + Math.floor(v*7), 1); } }      /* (the water's face catching it) */
    arms(g, f, S, 1, false); g.restore(); } }
export function drawCurrent(g, f, S, run, LPOS){ const {t, roll, die, fl} = state(f);
  g.save(); g.globalCompositeOperation = 'lighter'; if (die > 0) glow(g, ...S(f.x, f.y), 26 + 8*fl, '120,160,255', .22*die*fl); arms(g, f, S, f.wet ? .22 : 1, true);
  for (const h of f.hits){ const e = run.heroes.find(q => q.id === h.id) || run.foes.find(q => q.id === h.id); if (!e) continue; const at = CURRENT.front*Math.min(1, Math.hypot(h.x - f.x, h.y - f.y)/f.far), u = t - at; if (u < 0) continue;
    const [x, y] = S(...LPOS(e)), a = Math.max(0, 1 - u/.6)*fl; if (a > .03){ glow(g, x, y - 4, 20, '150,184,255', .5*a); for (let s = 0; s < 2; s++){ let px = x + (s ? 3 : -3), py = y - 1; const top = 11 + 7*h01(h.id, roll, s); for (let q = 0; q < 4; q++){ const nx = x + (h01(roll, q + s*5, h.id) - .5)*12, ny = y - top*(q + 1)/4; seg(g, px, py, nx, ny, .5, a); px = nx; py = ny; } } }
    g.globalCompositeOperation = 'source-over'; if (u < .5 && f.wet) for (let q = 0; q < 7; q++){ const v = h01(h.id, q, f.seed), an = (q/7 + v*.1)*Math.PI*2, r = (6 + v*9)*Math.min(1, u*3.4), z = 34*u - 88*u*u + 2*v; if (z < 0) continue; g.globalAlpha = .85*(1 - u*1.6); g.fillStyle = v > .5 ? '#d9ecff' : '#8fb4d8'; g.fillRect(Math.round(x + Math.cos(an)*r), Math.round(y + Math.sin(an)*r*.5 - z), 1, v > .6 ? 2 : 1); } g.globalCompositeOperation = 'lighter'; }
  g.restore(); }
/* the light it throws on the room: where it struck and out along its longest arms */
export function currentLights(f){ const a = f.t < CURRENT.hold ? 1 : Math.max(0, 1 - (f.t - CURRENT.hold)/.3); if (a <= 0) return []; const k = a*(.75 + .25*h01(Math.floor(f.t/CURRENT.reroll), f.seed)); return [[f.x, f.y, 120, .85*k], ...f.arms.slice(0, 5).map(A => [...A.p[Math.floor((A.p.length - 1)*.7)], 80, .6*k])]; }

/* soaked and out of the water: drops off the elbows and hems, fewer as it dries, and a damp patch underfoot */
export function drawWet(g, run, S, LPOS, now, wet, seen){ for (const e of run.heroes.concat(run.foes)){ if (!e.alive || !(e.wetT > run.t) || !seen(e) || wet(e)) continue; const left = Math.min(1, (e.wetT - run.t)/7), [x, y] = S(...LPOS(e)), id = e.id*13;
    for (let q = 0; q < 5; q++){ const per = .7 + h01(id, q)*.9, u = (now/per + h01(q, id)) % 1, c = Math.floor(now/per + h01(q, id)); if (h01(c, q, id) > left) continue; const dx = (h01(c, q + 3, id) - .5)*11, z = 13 - 13*u*u - 3*h01(q, c); if (z < 0) continue; g.globalAlpha = .8; g.fillStyle = '#b9d8ee'; g.fillRect(Math.round(x + dx), Math.round(y - z), 1, u > .4 ? 2 : 1); } } g.globalAlpha = 1; }
