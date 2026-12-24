/* The Company's camp inside a long dungeon, drawn (iq-m5-130; the sim is sim/dungeoncamp.js). On the dungeon's own pixel
   art, with the camp's own kit from above ground (view/propart.js: the bedrolls at a person's length, the firewood, the cook
   pot, the packs; crates and sacks for a barricade), so it has the same depth: each piece a lit solid with its cast and
   contact shadow, drawn in the depth order with everything else (main.js adds them to the run's 3D pieces). The light is
   the camp's own: a small fire of what wood was found in mines, caves and dens, or a shuttered lantern stood on the floor
   in built halls and wet places, both cast through the soft light (view/world.js) with their glow and embers; sleepers
   lie in their bedrolls (view/world.js sleeper), the watch stands at the doorway. View only: nothing here changes the run. */
import { art } from './propart.js';
import { faced } from '../world/catalogue.js';
import { bedRot, lieOut, bedDrawn } from './bedlay.js';
import { glow } from '../gfx/draw.js';
import { grandPieces } from './grandcamp.js';      /* the grand camp's own pieces and the followers' bundles (the user, 1 Dec) */

const nightOf = run => run && run.busy && run.busy.kind === 'night' ? run.busy : null;
const laid = N => N.phase === 'sleep' || N.phase === 'settle' || (N.phase === 'pitch' && N.pt > 3) || (N.phase === 'strike' && N.pt < 9);
/* the camp's 3D pieces for this frame (bedrolls, the barricade, the kit), as run.buildings entries */
export function campBuildings(run){ const N = nightOf(run), out = [], put = (type, v, x, y) => out.push({x, y, B: art(type, v), a: 1, birds: 0});
  for (const q of grandPieces(run) || []) put(q.type, q.v, q.x, q.y); if (!N) return out;
  if (laid(N)) for (const q of N.beds){ const b = lieOut(q, 0), [x, y] = b.cell; put('bedroll', faced(b.look, bedRot(b)), Math.min(x, x + b.dx), Math.min(y, y + b.dy)); }
  const fx = Math.floor(N.x), fy = Math.floor(N.y);
  if (N.lit && N.phase !== 'go'){ if (N.style === 'wild'){ put('firepit', 0, fx, fy); put('firewood', 0, fx, fy + 1); put('cookpot', 0, fx + 1, fy); }      // (a ring of stones round the fire, as the camp above ground keeps from rank B)
    put('sacks', (fx + fy) % 3, fx + 1, fy + 1); }
  if (N.barred) for (const q of N.bar) put(q.look === 1 ? 'sacks' : 'crate', q.look === 2 ? 1 : (q.c + q.r) % 3, q.c, q.r);
  return out; }
/* the camp's light, for the soft light (view/world.js): where it is, how far it reaches and its colour; null before it is lit */
export function campLight(run, now){ const N = nightOf(run); if (!N || !N.lit || N.phase === 'go' || (N.phase === 'strike' && N.pt > 8)) return null;
  const f = .9 + .1*Math.sin(now*5.3 + N.x) + .05*Math.sin(now*13.1);
  return N.style === 'wild' ? {x: N.x, y: N.y, z: 6, r: 118*f, rBase: 118, c: '255,160,80', a: Math.min(1, f), rad: .4, fire: true}
    : {x: N.x, y: N.y, z: 9, r: 86*(.96 + .04*f), rBase: 86, c: '255,196,120', a: .82, rad: .18, fire: false}; }
/* the fire or the lantern in the depth order, and the sleepers' slow breath (a few drifting z's) */
export function drawCampPieces(run, S, add, g, now, spr, ember){ const N = nightOf(run); if (!N || !N.lit || N.phase === 'go') return;
  const [x, y] = S(N.x, N.y), out = N.phase === 'strike' && N.pt > 8;
  if (N.style === 'wild'){ if (!out) add(N.x + N.y + .05, () => { spr(g, 'bflame' + (Math.floor(now*9) % 3), x, y - 3); smoke(g, x, y - 12, now, 9); }); /* (and its thin smoke while it burns, the user, 12 Dec) */ else add(N.x + N.y + .05, () => smoke(g, x, y, now, N.pt - 8)); }      // the flames licking up out of the pit (its stones and coals a 3D piece, campBuildings); put out as they strike camp, its smoke (iq-m5-285)
  else add(N.x + N.y - .1, () => lantern(g, x, y, now, out));
  if (N.phase === 'sleep' && !N.inFight) for (const h of run.heroes){ if (!h.asleep || !h.bed) continue; const b = bedDrawn(h.bed), [hx, hy] = S(b.cx - b.dx*.4, b.cy - b.dy*.4), ph = (now*.45 + h.id*.37) % 1;
    add(b.cx + b.cy + .6, () => zees(g, hx, hy - 8, ph)); } }
/* over the dark: the glow round the fire or the lantern, and the fire's embers */
export function drawCampGlow(run, S, g, now, ember){ const N = nightOf(run); if (!N || !N.lit || N.phase === 'go' || (N.phase === 'strike' && N.pt > 8)) return;
  const [x, y] = S(N.x, N.y), f = .9 + .1*Math.sin(now*5.3 + N.x);
  if (N.style === 'wild'){ glow(g, x, y - 6, 17*f, '255,150,60', .4*f); ember(x, y - 8, 1.6); }
  else { glow(g, x, y - 9, 8, '255,200,130', .55); glow(g, x, y - 2, 13, '255,180,100', .16); } }
/* a shuttered lantern stood on the floor: an iron foot and hood with its ring, horn panes lit amber, one side's shutter
   drawn across so the light falls towards the beds and not out of the door (drawn by hand, lit from the upper left) */
function lantern(g, x, y, now, out){ const X = Math.round(x), Y = Math.round(y), P = (dx, dy, c, w, h) => { g.fillStyle = c; g.fillRect(X + dx, Y + dy, w || 1, h || 1); };
  g.fillStyle = 'rgba(16,12,22,.45)'; g.beginPath(); g.ellipse(X, Y, 5, 2, 0, 0, 7); g.fill();      // its contact shadow on the floor
  P(-3, -2, '#2a2630', 7, 2); P(-3, -2, '#4a4452', 6, 1);                                             // the foot
  const k = out ? 0 : .82 + .12*Math.sin(now*6.1) + .06*Math.sin(now*15.7), pane = out ? '#4a3c30' : `rgb(255,${Math.round(150 + 70*k)},${Math.round(70 + 50*k)})`;
  P(-3, -9, '#24202a', 1, 7); P(3, -9, '#1c1822', 1, 7);                                              // the corner posts
  P(-2, -9, pane, 3, 7); P(-1, -8, out ? '#5a4a3a' : '#fff0c0', 1, 2);                               // the lit pane (the flame behind the horn)
  P(1, -9, '#3a3440', 2, 7); P(1, -9, '#55505e', 1, 7);                                              // the shutter drawn across the right side
  P(-3, -10, '#3a3440', 7, 1); P(-2, -11, '#4a4452', 5, 1); P(-1, -12, '#5a5462', 3, 1);              // the hood
  P(0, -14, '#6a6472', 1, 1); P(-1, -13, '#4a4452', 1, 1); P(1, -13, '#4a4452', 1, 1);               // the ring
  if (!out){ g.fillStyle = `rgba(255,${Math.round(200*k)},120,.35)`; g.fillRect(X - 6, Y - 3, 4, 2); } }      // the light it throws out of its open side, on the floor
/* a fire put out as the camp is struck: thin grey smoke rising from the wet coals, thinning (iq-m5-285) */
function smoke(g, x, y, now, t){ const fade = Math.max(0, 1 - t/14); if (fade <= 0) return; for (let i = 0; i < 7; i++){ const q = (now*.22 + i/7) % 1, px = x + Math.sin(i*2.7 + q*3)*3 + q*8, py = y - 4 - q*40, r = 1.5 + q*5;
  g.fillStyle = `rgba(150,148,156,${((1 - q)*.4*fade).toFixed(2)})`; g.beginPath(); g.ellipse(Math.round(px), Math.round(py), r, r*.8, 0, 0, 7); g.fill(); } }
/* a sleeper's slow breath: a small z drifting up and fading */
function zees(g, x, y, ph){ const a = Math.sin(ph*Math.PI)*.75; if (a < .05) return; const X = Math.round(x + ph*5), Y = Math.round(y - ph*10), s = ph < .5 ? 2 : 3;
  g.fillStyle = `rgba(214,226,255,${a.toFixed(2)})`; g.fillRect(X, Y, s, 1); g.fillRect(X + s - 1 - (s > 2 ? 1 : 0), Y + 1, 1, 1); if (s > 2) g.fillRect(X, Y + 2, 1, 1); g.fillRect(X, Y + s, s, 1); }
