/* A raid of squads read at a glance (the user, 29 Dec: "smart battle AI so it not just spamming of attacks"; shown to fresh
   eyes with nothing said, they saw three fights but not who led nor what anybody was trying to do). View only:
   - standardOver: whoever leads a squad (sim/captains.js) wears a tall standard on their back in their side's colours, high
     over the heads round them, dipping toward where the squad is sent as an order is given. Only a captain has one: the
     small banners of the rank and file are put away in a raid of squads.
   - drawOrder: an order seen on the ground, under everyone's feet: one solid arrow in the side's colour running out from the
     captain toward where it is sent, seen faintly through whatever stands over it (solid, so it is never taken for a skill's ring or light).
   - overHeap: where many casts land on one spot the fighters stand in front of the light, not lost inside it; no light is
     dimmed for it (view/fxbudget.js lends its shared brush). */
import { flagAt } from './bannerart.js';
import { NAMELOOK } from './namelook.js';
import { squadRaid } from './floatnums.js';
import { crowdNext } from './fxbudget.js';

export const SIGN = {pole: 41, w: 17, h: 13, raise: 5, back: 4,      // the standard: how high over the shoulder, its cloth, how far it goes up with an order, how far behind the shoulder
  life: 1.9, thru: .5, reach: [3, 5.4],                                    // an order's marks: how long, how strongly through a tree or a crowd over them, how long the arrow is (cells)
  heap: 4, near: 1.8, show: .85, most: 26};                          // so many casts within so many cells of a fighter are a heap; how strongly they are drawn over it; the most redrawn a frame
const raidOf = run => run.siege || run, OWN = ['#24386e', '#e0bc5c'], SPLIT = ['pale', 'chevron'], hyp = Math.hypot;
/* the squad this one leads, or null */
export const leads = (run, e, foe) => { if (!squadRaid(run) || e.id == null || e.sq == null) return null; const q = raidOf(run).raid.cap[foe ? 1 : 0].squads[e.sq]; return q && q.lead === e.id ? q : null; };
const guestOf = (run, e) => { const W = e.rider != null && raidOf(run).raid.dawn, q = W && W.parties.find(z => z.p.key === e.rider); return q ? q.p : null; }, HOMESPUN = ['#b8a888', '#6a5238'];      // riders at dawn stand under their own colours, a town's under undyed cloth (sim/riders.js)
const colsOf = (run, e, foe) => { const G0 = guestOf(run, e); if (G0) return G0.heroes.length > 1 ? G0.cols || HOMESPUN : null;      /* (somebody come alone carries none) */ const ours = foe === !!raidOf(run).raid.away, G = NAMELOOK.guild; return !ours && e.banner ? e.banner : ours ? G ? [G[1], G[0]] : OWN : (raidOf(run).raid.host || {}).cols || null; };
export function standardOver(g, run, e, foe, RG, fc, sc, now){ if (!leads(run, e, foe) || RG.rot) return false; const C = colsOf(run, e, foe); if (!C) return false;
  const up = e.anim.order > 0 ? Math.min(1, e.anim.order*3) : 0, x = Math.round(RG.x + (RG.body ? RG.body[0] : 0)) - SIGN.back*fc, y0 = Math.round(RG.y - 13*sc), y1 = Math.round(RG.y - 13*sc - SIGN.pole - up*SIGN.raise), a = g.globalAlpha;
  g.fillStyle = '#2a1a12'; g.fillRect(x - 1, y1, 4, y0 - y1); g.fillStyle = '#a87c48'; g.fillRect(x, y1, 1, y0 - y1); g.fillStyle = '#6e4a2a'; g.fillRect(x + 1, y1, 1, y0 - y1);
  g.fillStyle = '#5a3c14'; g.fillRect(x - 2, y1 - 4, 6, 5); g.fillStyle = '#f4d680'; g.fillRect(x - 1, y1 - 3, 3, 3); g.fillStyle = '#fff6d2'; g.fillRect(x - 1, y1 - 3, 1, 1);      // the gilt head
  const w = SIGN.w, left = fc > 0; flagAt(g, left ? x - w - 1 : x + 1, y1 + 1, {div: SPLIT[foe ? 1 : 0], em: 'none'}, C, w, SIGN.h, Math.floor(now*3 + e.id) & 1, 'tail', left);
  g.globalAlpha = a; return true; }

/* who is called, and toward where, kept as the order was given: a squad sent back or round shows it from the first step */
export function orderMarks(run, ev){ const R = raidOf(run), s = R.raid && R.raid.cap && R.raid.cap[ev.side], q = s && s.squads.find(z => z.lead === ev.id); if (!q) return null; return {sq: q.i, side: ev.side}; }
const HUE = [['#fff0bc', '#e8b23c', '#1c2648'], ['#ffd9c4', '#d8452c', '#2a0e18']];      // light edge, body, rim: ours, theirs
export function drawOrder(g, run, f, S, k = 1){ const R = raidOf(run), M = f.marks, q = M && R.raid && R.raid.cap && R.raid.cap[M.side].squads[M.sq]; if (!q || f.t < 0) return;
  if (!f.way){ const C = (M.side ? R.foes : R.heroes).find(u => u.id === q.lead); if (!C) return; const cx = C.x, cy = C.y, to = q.to || q.at; let dx = to ? to[0] - cx : 0, dy = to ? to[1] - cy : 0, far = hyp(dx, dy); if (far < 1.6 && q.dir){ dx = q.dir[0]*f.dir; dy = q.dir[1]*f.dir; far = 0; } const l = hyp(dx, dy); if (!l) return; f.way = [cx, cy, dx/l, dy/l, Math.max(SIGN.reach[0], Math.min(SIGN.reach[1], far - 2.2))]; }
  const [cx, cy, dx, dy, len] = f.way, [x, y] = S(cx + dx*1.3, cy + dy*1.3), [ex, ey] = S(cx + dx*(1.3 + len), cy + dy*(1.3 + len)), W = Math.hypot(ex - x, (ey - y)*2) || 1, ux = (ex - x)/W, uy = (ey - y)*2/W;
  const N = W*Math.min(1, f.t/.35), head = 20, [c0, c1, c2] = HUE[M.side ? 1 : 0], A = g.globalAlpha, half = t => t > N ? -1 : t > N - head ? (N - t)*.72 : t < 0 ? -1 : 5.6;
  g.globalAlpha = A*k*.92*Math.min(1, (f.life - f.t)*3); const x0 = Math.floor(Math.min(x, ex) - 16), x1 = Math.max(x, ex) + 16, y0 = Math.floor(Math.min(y, ey) - 9), y1 = Math.max(y, ey) + 9;
  for (let py = y0; py <= y1; py++){ let c = null, from = 0; for (let px = x0; px <= x1 + 1; px++){ const rx = px - x, ry = (py - y)*2, t = rx*ux + ry*uy, w = Math.abs(ry*ux - rx*uy), h = half(t); const k = px > x1 ? null : w <= h - 1.8 && t > 1.8 && t < N - 2.4 ? (ry*ux - rx*uy < -h + 4 ? c0 : c1) : w <= h + .4 || t >= 0 && t <= N && w <= Math.max(h, 0) ? c2 : null; if (k !== c){ if (c){ g.fillStyle = c; g.fillRect(from, py, px - from, 1); } c = k; from = px; } } }
  g.globalAlpha = A; }

/* the fighters in a heap of light drawn once more over it, in their order, whoever stands behind a wall left behind it.
   D the frame's pieces in depth order [key, draw, box, whose], again(g, draw) draws one without its labels */
export function overHeap(g, run, fx, D, again, hidden){ if (!squadRaid(run)) return 0; const P = fx.filter(f => !(f.t < 0) && f.k !== 'order').map(f => [f.x, f.y, f.k === 'skillfx' ? 2 : 1]); if (P.length < SIGN.heap) return 0; let n = 0;
  for (let i = 0; i < D.length && n < SIGN.most; i++){ const [, draw, , m] = D[i], u = m && m.u; if (!u || u.sq == null || u.alive === false || u.downed) continue;
    let w = 0; for (const [x, y, v] of P) if (hyp(x - u.x, y - u.y) < SIGN.near) w += v; if (w < SIGN.heap) continue;
    const B = [m.x - 8, m.y - 30, m.x + 8, m.y]; let shut = false; for (let j = i + 1; j < D.length && !shut; j++){ const o = D[j][3], b = o ? !o.u && (o.ob || o.box) : D[j][2] && !D[j][2].many && D[j][2]; if (b && hidden([b], B) > .5) shut = true; } if (shut) continue;
    crowdNext({crowdK: SIGN.show*Math.min(1, w/(SIGN.heap*2) + .4)}); again(g, draw); n++; }
  return n; }
