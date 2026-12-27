/* The tower's landings lived in (iq-m5-450, view only; the hall itself is sim/landingmap.js): the Keeper at what they keep
   until somebody comes near, the lift's hand at the windlass and the platform coming up out of its shaft (down out of the
   dark in the Roots), unloaded and gone again; climbers of another guild resting by the fire only while one of its climbs is
   truly up there; the wall's gaps with the world outside them (view/towerlife.js). Nothing is kept, the sim never hears. */
import { TOWER_BANDS, bandKey } from './towerdress.js';
import { towerSight } from './towerlife.js';
import { liftDeck, part } from './footlife.js';
import { seatsOf } from '../world/seats.js';
import { climbingNow } from '../sim/towerodd.js';
import { partyOf } from '../sim/rivals.js';

export const LAND = {near: 3.6, H: 74, speed: 9, load: [9, 15], gone: [10, 18], rest: 4};
const ST = new WeakMap(), span = a => a[0] + Math.random()*(a[1] - a[0]);
const figure = (id, name, x, y, o) => Object.assign({id: 'ld' + id, name, team: 2, npc: true, cls: 'knight', gear: {}, x, y, px: x, py: y, alive: true, hp: 1, maxHp: 1, facing: 1, anim: {atk: 0, hit: 0, cast: 0, walk: 0, work: 0}}, o);
const face = (w, tx, ty) => { const s = (tx - w.x) - (ty - w.y); if (Math.abs(s) > .1) w.facing = s > 0 ? 1 : -1; w.fx = tx; w.fy = ty; };

function begin(sr, d, g){ const L = {F: {z: 0, v: 0, st: 'load', t: span([3, 9]), cargo: 2}, t: null, folk: [], hand: null}, h = d.landing.hatch, c = d.rooms[0]; if (!h) return L;
  L.at = [h.x + h.w/2, h.y + h.h/2]; L.hand = figure('h', 'A Keeper\'s hand', h.x + h.w + .6, h.y + .4, {layers: ['tf_docker']}); L.folk.push(L.hand);
  // another guild's climbers, only if one of its climbs is up the same way now
  const C = climbingNow(g, d.where.way), P = C && partyOf(C.q, C.T) || [], S = P.length ? seatsOf(d, d.objs) : []; P.slice(0, Math.min(LAND.rest, S.length)).forEach((q, i) => { const s = S[[0, 2, 1, 3][i]]; const w = figure('r' + i, q.name, s.x, s.y, {cls: q.cls, gear: q.gear, sub: q.sub, banner: C.q.banner || null}); w.anim.work = ['eatsit', 'sipsit', 'warmsit', 'talksit'][i]; Object.assign(w, {seated: s, seatView: s.back ? 'back' : null, dk: s.dk}); face(w, c.cx - 1, c.cy - 1); L.folk.push(w); });
  return L; }

/* the platform's own hours: unloaded, off, away a while, back with a load; z up from the landing, under it in the Spire's shaft */
function liftStep(F, dt, up){ F.t -= dt; const to = up ? -LAND.H : LAND.H;
  if (F.st === 'load'){ F.v = 0; if (F.t < 4 && F.cargo) F.cargo = F.t < 2 ? 0 : 1; if (F.t <= 0){ F.st = 'go'; F.cargo = 0; } }
  else if (F.st === 'go'){ F.v = Math.sign(to)*LAND.speed; F.z += F.v*dt; if (Math.abs(F.z) >= LAND.H){ F.z = to; F.v = 0; F.st = 'gone'; F.t = span(LAND.gone); } }
  else if (F.st === 'gone'){ if (F.t <= 0){ F.st = 'back'; F.cargo = 2 + (Math.random() < .5 ? 1 : 0); } }
  else { F.v = -Math.sign(to)*LAND.speed; F.z += F.v*dt; if (F.z*Math.sign(to) <= 0){ F.z = 0; F.v = 0; F.st = 'load'; F.t = span(LAND.load); } } }

/* the hatch: a planked kerb round a square shaft, its two far sides going down into the dark (the Spire), or a boarded floor under the pulley (the Roots) */
const HW = 22, HH = 11, D = 26;
const hatchPart = open => part('hatch' + (open ? 1 : 0), 56, 60, R => { const cx = 28, cy = 14;
  for (let y = -HH - 3; y <= HH + 3; y++){ const w = Math.round((1 - Math.abs(y)/(HH + 3.5))*(HW + 6)); if (w > 0) R(y < 0 ? '#6b4a2a' : '#8a6238', cx - w, cy + y, w*2, 1); }
  for (let y = -HH; y <= HH; y++){ const w = Math.round((1 - Math.abs(y)/(HH + .5))*HW); if (w <= 0) continue; for (let x = -w; x < w; x++){
    if (!open){ R(((x + y*2 + 200) >> 2) & 1 ? '#5a3e24' : '#4c321d', cx + x, cy + y, 1, 1); continue; }
    const top = HH*(1 - Math.abs(x)/HW), dep = y + top, k = Math.max(0, 1 - dep/D), j = (Math.floor(dep/4)*3 + (x < 0 ? x : -x)) % 7 === 0 || Math.floor(dep) % 4 === 0, b = (x < 0 ? 58 : 44)*k*k*(j ? .72 : 1) + 7; R(`rgb(${Math.round(b*1.02)},${Math.round(b*.96)},${Math.round(b*1.08)})`, cx + x, cy + y, 1, 1); } } });
const shape = (g, X, Y, up) => { g.beginPath(); g.moveTo(X - HW, up); g.lineTo(X - HW, Y); g.lineTo(X, Y + HH); g.lineTo(X + HW, Y); g.lineTo(X + HW, up); g.closePath(); };
function drawLift(g, X, Y, F, up, now){ X = Math.round(X); Y = Math.round(Y); const z = F.z, py = -Math.round(z), sway = F.v ? Math.round(Math.sin(now*2.1)*1.2) : 0, T = 58;
  const post = (x, y) => g.drawImage(part('ldpost', 4, T + 2, R => { R('#5a3e24', 0, 0, 3, T); R('#8a6238', 0, 0, 1, T); R('#3a2616', 3, 1, 1, T); }), X + x - 2, Y + y - T);
  post(0, -HH - 3); post(-HW - 4, 0);
  if (Math.abs(z) < LAND.H){ g.save(); if (up){ shape(g, X, Y, Y - T); g.clip(); }
    const a = up ? 1 : Math.max(0, Math.min(1, (T + 14 - z)/22)); g.globalAlpha *= a; const dy = Y + py;
    if (z > 1){ g.save(); g.globalAlpha *= .3; g.fillStyle = '#0c0a12'; g.beginPath(); g.ellipse(X, Y, 13, 6, 0, 0, 7); g.fill(); g.restore(); }
    g.drawImage(liftDeck(F.cargo), X + sway - 14, dy - 16);
    g.restore();
    if (up && z < 0){ g.save(); shape(g, X, Y, Y - HH); g.clip(); g.globalAlpha = Math.min(.9, -z/D); g.fillStyle = '#0b0910'; g.beginPath(); g.moveTo(X - HW, Y); g.lineTo(X, Y - HH); g.lineTo(X + HW, Y); g.lineTo(X, Y + HH); g.fill(); g.restore(); } }
  // the ropes from the pulley beam to the platform, or off into the dark
  const top = Y - T + 4, end = up ? Math.min(Y + HH - 4, Y + py - 20) : Y + py - 20; g.fillStyle = '#a68d5f'; if (up ? true : z < T - 20) g.fillRect(X + sway*(end > top ? 1 : 0), top, 1, Math.max(0, end - top)); if (!up){ g.fillRect(X, Y - T - 40, 1, 40); }
  post(0, HH + 5); post(HW + 6, 0);
  g.drawImage(part('ldbeam', 64, 40, R => { for (let i = 0; i < 56; i++){ R('#8a6238', 4 + i, 4 + (i >> 1), 1, 2); R('#4c321d', 4 + i, 6 + (i >> 1), 1, 2); R('#7a542f', 4 + i, 32 - (i >> 1), 1, 2); R('#4c321d', 4 + i, 34 - (i >> 1), 1, 1); } R('#2c2a31', 30, 18, 5, 5); R('#8a8794', 31, 18, 2, 2); }), X - 32, Y - T - 18); }

/* what the view is handed for a scene on the stair (main.js sceneFrame) */
export function landingFrame(sr, d, foes, cam, buildings, g, hour, now){ let L = ST.get(d); if (!L) ST.set(d, L = begin(sr, d, g)); const dt = L.t == null ? 0 : Math.max(0, Math.min(.1, now - L.t)); L.t = now;
  const c = d.rooms[0], up = d.where.way !== 'roots', near = w => sr.heroes.some(h => h.x != null && Math.hypot(h.x - w.x, h.y - w.y) < LAND.near);
  // the Keeper: at what they keep there, till somebody comes; then up and turned to them (a beat of the scene's own is never overridden: anim.work comes first)
  const K = sr.npcs[0]; if (K && d.landing.does){ const n = near(K); K.anim.lone = n || K.path && K.path.length ? null : d.landing.does; if (!n && !L.k0){ L.k0 = 1; const t = d.landing.to; face(K, c.cx + t[0], c.cy + t[1]); } else if (n) L.k0 = 0; }
  if (L.hand){ liftStep(L.F, dt, up); const F = L.F; L.hand.anim.work = F.v ? 'crank' : F.st === 'load' && F.cargo ? 'sort' : 0; L.hand.anim.lone = L.hand.anim.work ? null : F.st === 'gone' ? 'leanon' : 'look'; face(L.hand, L.at[0], L.at[1]); }
  const air = TOWER_BANDS[bandKey(d.where)];
  const o = Object.assign(Object.create(sr), {where: d.where, heroes: [...sr.heroes, ...sr.npcs, ...L.folk], foes, home: false, bars: true, cam, buildings, sky: {k: 'clear', sev: 0}, ambient: air ? air.air : 'rgb(70,62,82)'});
  if (L.at){ const [x, y] = L.at; o.stageGround = [(G, t, H) => { const [X, Y] = H.S(x, y); G.drawImage(hatchPart(up), Math.round(X) - 28, Math.round(Y) - 14); }]; o.stage = [{x, y, dk: .4, draw: (G, X, Y) => drawLift(G, X, Y, L.F, up, now)}]; }
  towerSight(o, g, hour); return o; }
