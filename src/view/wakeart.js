/* Boats that look as fast as they go (iq-m5-335g, the user, 25 Nov: "leave the boat alone then. but it should visually be
   faster at least no"). View only: nothing here moves a boat. The Company's boat is drawn where it truly is
   (view/realmmap.js partyPt), the scenery riverboats and ships where their own clocks put them (iq-m5-335e); here only
   how each reads as working, by the speed it really makes:
     - a bow wave folding off the stem and a Kelvin wake widening behind the stern, both longer, brighter and quicker to
       stream aft the faster the boat goes: strong for a riverboat running downstream (TRAVEL.boat.speed, 2.6 times a
       walk), slight for one working upstream (TRAVEL.boat.up, 1.5), longest for a ship at sea (TRAVEL.ship.speed);
     - a riverboat downstream under its sail with its sweeps dipping in rhythm; upstream with the sail brailed up and a
       poleman down each side, walking aft along the deck as he leans on his pole and back to the bow for the next push;
     - a pennant at the masthead streaming aft, longer and quicker at speed.
   All in map pixels laid through the map's own projection, a few one-pixel fills a boat; whole pixels from the view's
   clock, never the sim; with the system's reduce motion the water and the crews stand still. Off with WAKE.on = false. */
import { REALM_SCALE } from '../world/rules.js';
import { TRAVEL, WALK_PX } from '../sim/world.js';
import { HOUR } from '../sim/realm.js';
import { stillWater } from './waterlap.js';

export const WAKE = {on: true, arms: 13, spread: .36, flow: 1.3, crew: true, pennant: true};
const FOAM = '#e8f2fa', WOOD = '#4a2e1a', TUNIC = ['#7a4a2a', '#4a5a7a', '#6a6a3a'], SKIN = '#d8a878', PEN = ['#a03a2a', '#2a5a9a', '#e8b04a'];
const BIG = {rowboat: .6, raft: .6, riverboat: 1, cog: 1.35, carrack: 1.7};
const DECK = {rowboat: 1.2, raft: 1.4, riverboat: 1.6, cog: 2.4, carrack: 3};
const MASTS = {riverboat: [.05], cog: [.02], carrack: [.16]};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const fr = v => v - Math.floor(v);

/* how hard a boat is working, 0 to about 1.2, from its speed in walks (1 a walk, TRAVEL.boat.speed downstream = 1) */
export const paceK = mult => clamp((mult - 1)/(TRAVEL.boat.speed - 1), 0, 1.25);
export const WAKE_K = {down: paceK(TRAVEL.boat.speed), up: paceK(TRAVEL.boat.up), ship: paceK(TRAVEL.ship.speed)};
/* a riverboat's way by its speed: downstream (sail and sweeps) or upstream (furled and poled) */
export const isDown = mult => mult >= (TRAVEL.boat.speed + TRAVEL.boat.up)/2;

/* the Company's speed on the leg it is on now, in walks (0 when it is halted or not afloat): the leg's share of the
   path's length over its share of the trip's time (sim/travel.js plan0 lays both; sim/company.js movedFrac the clock) */
export function legPace(T, clock, len){
  if (!T || !T.legs || !T.legs.length || !(len > 0)) return 0;
  const span = Math.max(1, T.end - T.start); let halt = 0, stood = 0;
  for (const e of T.events || []) if (e.halt){ halt += e.halt; if (e.firedAt != null){ const s = clock - e.firedAt; stood += Math.min(e.halt, Math.max(0, s)); if (s >= 0 && s < e.halt) return 0; } }
  const f = Math.max(0, Math.min(1, (clock - T.start - stood)/Math.max(1, span - halt)));
  const L = T.legs.find(q => f <= q.t1) || T.legs[T.legs.length - 1]; if (!L || L.t1 <= L.t0) return 0;
  const hours = (L.t1 - L.t0)*(span - halt)/HOUR; if (!(hours > 0)) return 0;
  return (L.l1 - L.l0)*len/hours/WALK_PX; }

/* the water's part, drawn before the hull so it covers what lies under it: (wx, wy) the hull's middle in map pixels,
   (dx, dy) its heading, kind the vessel, k how hard it works (paceK), t the view's clock, seed a boat's own number */
export function drawWake(c, S, wx, wy, dx, dy, kind, k, t, seed){
  if (!WAKE.on || !(k > .02)) return; if (stillWater()) t = 0;
  const D = REALM_SCALE[kind] || REALM_SCALE.riverboat, L = D.len, B = D.beam, big = BIG[kind] || 1, l0 = Math.hypot(dx, dy) || 1, ux = dx/l0, uy = dy/l0, nx = -uy, ny = ux;
  const px = (u, s) => S(wx + ux*u + nx*s, wy + uy*u + ny*s);
  c.fillStyle = FOAM;
  // the wake: two arms from the stern opening at about Kelvin's angle, the foam streaming aft as fast as the boat goes
  const N = Math.round(3 + k*WAKE.arms*big), step = (2 + k*1.6)*big, flow = fr(t*WAKE.flow*(.4 + k) + seed*.37), sp = WAKE.spread*(.6 + .4*Math.min(1, k)), a0 = .3 + .6*Math.min(1, k);
  for (let i = 0; i < N; i++){ const r = (i + flow)*step, fade = 1 - r/(N*step); if (fade <= 0) continue; const lat = B*.4 + r*sp;
    c.globalAlpha = a0*fade; for (const sg of [-1, 1]){ const [x, y] = px(-L/2 - r, sg*lat); c.fillRect(x, y, k > .4 && fade > .3 ? 2 : 1, 1); if (k > .6 && fade > .55){ c.globalAlpha = a0*fade*.5; const [x2, y2] = px(-L/2 - r - step*.5, sg*lat*.85); c.fillRect(x2, y2, 1, 1); c.globalAlpha = a0*fade; } }
    if (i % 2 === 0 && fade > .35){ c.globalAlpha = a0*fade*.6; const j = (((i*7 + seed*13) % 5) - 2)*.25, [x, y] = px(-L/2 - r*.8, j*B*.3); c.fillRect(x, y, 1, 1); } }      // the churned water down the middle
  // the bow wave: a fold of white off the stem and down each side, higher and longer at speed
  const m = Math.round(1 + k*3*Math.min(1.4, big)), a1 = .35 + .45*Math.min(1, k), lap = Math.sin(t*(3 + k*4) + seed)*.3;
  for (let j = 0; j <= m; j++){ c.globalAlpha = Math.max(0, a1 - j*.12); for (const sg of [-1, 1]){ const [x, y] = px(L/2 - .6 - j*1.3*big, sg*(B*.36 + j*(.55 + .25*k) + lap)); c.fillRect(x, y, 1, 1); } }
  if (k > .45){ c.globalAlpha = a1; const [x, y] = px(L/2 + .4, 0); c.fillRect(x - 1, y, 2, 1); }
  c.globalAlpha = 1; }

/* the crew and the pennant, drawn after the hull: way 'sweep' (downstream), 'pole' (upstream) or null; bob the hull's
   pixel of rise; facing the near side (towards the viewer) */
export function drawCrew(c, S, wx, wy, dx, dy, kind, k, t, seed, way, bob){
  if (!WAKE.on) return; if (stillWater()) t = 0;
  const D = REALM_SCALE[kind] || REALM_SCALE.riverboat, L = D.len, B = D.beam, fb = DECK[kind] || 1.6, l0 = Math.hypot(dx, dy) || 1, ux = dx/l0, uy = dy/l0, nx = -uy, ny = ux;
  const at = (u, s, z) => { const [x, y] = S(wx + ux*u + nx*s, wy + uy*u + ny*s); return [x, y - z + (bob || 0)]; };
  const line = (a, b, col) => { c.fillStyle = col; const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); for (let i = 0; i <= n; i++) c.fillRect(Math.round(a[0] + (b[0] - a[0])*i/n), Math.round(a[1] + (b[1] - a[1])*i/n), 1, 1); };
  const near = nx + ny >= 0 ? 1 : -1;      /* (the side whose outward normal faces the viewer: down the screen on the map's projection x - y, (x + y)/2) */
  if (WAKE.crew && way === 'sweep' && k > .02){ const ph = t*(1.1 + .9*k)*Math.PI*2 + seed;
    for (const sg of [-near, near]) for (const u of [.18, -.02]){ const q = ph + u*4, sw = Math.cos(q)*1.3, lift = Math.sin(q) > 0 ? 1.2*Math.sin(q) : 0;
      const g0 = at(L*u, sg*B/2, fb), bl = at(L*u + sw, sg*(B/2 + 3.2), lift); line(g0, bl, WOOD);
      if (lift === 0 && Math.sin(q) > -.25){ c.fillStyle = FOAM; c.globalAlpha = .7; c.fillRect(bl[0], bl[1] + 1, 1, 1); c.globalAlpha = 1; } } }      // the blade going in: a splash
  if (WAKE.crew && way === 'pole' && k > .02){ const per = 3.4/(.6 + k);
    for (const sg of [-near, near]){ const q = fr(t/per + (sg > 0 ? 0 : .5) + seed*.13), push = q < .78, u = push ? L*(.36 - .58*q/.78) : L*(-.22 + .58*(q - .78)/.22);
      const foot = at(u, sg*(B/2 - .6), fb), hand = [foot[0], foot[1] - 3];
      if (push){ const bed = at(u - 3.2, sg*(B/2 + 1.6), 0); line(hand, bed, WOOD); c.fillStyle = FOAM; c.globalAlpha = .6; c.fillRect(bed[0], bed[1], 1, 1); c.globalAlpha = 1; }
      else line([hand[0], hand[1] - 1], at(u + 3.6, sg*(B/2 - .2), fb + 5.5), WOOD);      // carried forward, lifted clear of the water
      if (sg === near){ c.fillStyle = '#2a1a12'; c.fillRect(foot[0], foot[1] - 1, 1, 1); c.fillStyle = TUNIC[seed % 3]; c.fillRect(foot[0], foot[1] - 3, 1, 2); c.fillRect(foot[0] + (push ? -1 : 1), foot[1] - 3, 1, 1); c.fillStyle = SKIN; c.fillRect(foot[0], foot[1] - 4, 1, 1); } } }      // the poleman on the near side, leaning into it
  // the masthead pennant, streaming aft and fluttering quicker at speed
  const ms = MASTS[kind]; if (WAKE.pennant && ms && way !== 'pole'){ const mast = D.mast || 0, top = at(L*ms[0], 0, fb + mast + 2), n = Math.round(2 + Math.min(1.2, k)*4), col = PEN[(seed + 1) % 3];
    c.fillStyle = col; for (let j = 1; j <= n; j++){ const [x, y] = at(L*ms[0] - j*.9, Math.sin(t*(5 + 7*k) - j*1.1 + seed)*.5*Math.min(1, j/2), fb + mast + 2 - j*.15); c.fillRect(x, y, 1, 1); } void top; }
}
