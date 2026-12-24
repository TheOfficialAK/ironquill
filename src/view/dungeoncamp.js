/* The Company's camp inside a long dungeon, drawn (iq-m5-130; the sim is sim/dungeoncamp.js). On the dungeon's own pixel
   art, with the camp's own kit from above ground (view/propart.js: the bedrolls at a person's length, the firewood, the cook
   pot, the packs; crates and sacks for a barricade), so it has the same depth: each piece a lit solid with its cast and
   contact shadow, drawn in the depth order with everything else (main.js adds them to the run's 3D pieces). The light is
   the camp's own hearth, by the kind of place (view/campset.js CAMPS), cast through the soft light (view/world.js) with its
   glow and embers; sleepers
   lie in their bedrolls (view/world.js sleeper), the watch stands at the doorway. View only: nothing here changes the run. */
import { art } from './propart.js';
import { faced } from '../world/catalogue.js';
import { bedRot, lieOut, bedDrawn } from './bedlay.js';
import { glow } from '../gfx/draw.js';
import { campLay, campOf } from './campset.js';      /* what it is made of, by the kind of place (24 Dec) */
import { grandPieces } from './grandcamp.js';      /* the grand camp's own pieces and the followers' bundles (the user, 1 Dec) */

const nightOf = run => run && run.busy && run.busy.kind === 'night' ? run.busy : null;
const laid = N => N.phase === 'sleep' || N.phase === 'settle' || (N.phase === 'pitch' && N.pt > 3) || (N.phase === 'strike' && N.pt < 9);
/* the camp's 3D pieces for this frame (bedrolls, the barricade, the hearth, each hero's own kit, the place's mark), as
   run.buildings entries */
export function campBuildings(run){ const N = nightOf(run), out = [], put = (type, v, x, y) => out.push({x, y, B: art(type, v), a: 1, birds: 0});
  for (const q of grandPieces(run) || []) put(q.type, q.v, q.x, q.y); if (!N || N.phase === 'go') return out;
  const L = campLay(run, N), C = L.C, fx = Math.floor(N.x), fy = Math.floor(N.y);
  if (laid(N)){ for (const q of N.beds){ const b = lieOut(q, C.mat), [x, y] = b.cell; put('bedroll', faced(b.look, bedRot(b)), Math.min(x, x + b.dx), Math.min(y, y + b.dy)); }
    for (const q of L.kits){ const h = run.heroes.find(e => e.id === q.id); put('cx_campkit', faced(q.look + (h && h.asleep ? 0 : 9), q.rot), q.x, q.y); }      /* (their arms by the bed while they sleep, on them when they are up or on watch) */
    if (L.mark) put('cx_campmark', L.mark.v, L.mark.x, L.mark.y); }
  if (N.lit){ put('cx_hearth', faced(C.hearth, 0), fx, fy); for (const q of L.side) put(q.type, q.v, q.x, q.y); }
  if (N.barred) for (const q of N.bar) put(q.look === 1 ? 'sacks' : 'crate', q.look === 2 ? 1 : (q.c + q.r) % 3, q.c, q.r);
  return out; }
/* the camp's light, for the soft light (view/world.js): where it is, how far it reaches and its colour; null before it is lit */
export function campLight(run, now){ const N = nightOf(run); if (!N || !N.lit || N.phase === 'go' || (N.phase === 'strike' && N.pt > 8)) return null;
  const C = campOf(run, N), k = [.02, .05, .1][C.fire], f = 1 - k + k*Math.sin(now*5.3 + N.x) + k*.5*Math.sin(now*13.1);
  return {x: N.x, y: N.y, z: C.z, r: C.r*f, rBase: C.r, c: C.c, a: Math.min(1, C.fire > 1 ? f : .9*f), rad: .3, fire: C.fire > 0}; }
/* the flames or the breathing coals in the depth order, and the sleepers' slow breath (a few drifting z's) */
export function drawCampPieces(run, S, add, g, now, spr, ember){ const N = nightOf(run); if (!N || !N.lit || N.phase === 'go') return;
  const [x, y] = S(N.x, N.y), out = N.phase === 'strike' && N.pt > 8, C = campOf(run, N), D = N.x + N.y + .52;      /* (over its own hearth, a piece a cell across) */
  if (out) add(D, () => { if (C.fire) smoke(g, x, y - C.z, now, N.pt - 8); }); else if (C.fire > 1) add(D, () => { spr(g, 'bflame' + (Math.floor(now*9) % 3), x, y - C.z + 1); smoke(g, x, y - C.z - 9, now, 9); }); else if (C.fire) add(D, () => licks(g, x, y - C.z, now));      // the flames licking up out of the coals, and their thin smoke (the user, 12 Dec); put out as they strike camp (iq-m5-285)
  if (N.phase === 'sleep' && !N.inFight) for (const h of run.heroes){ if (!h.asleep || !h.bed) continue; const b = bedDrawn(h.bed), [hx, hy] = S(b.cx - b.dx*.4, b.cy - b.dy*.4), ph = (now*.45 + h.id*.37) % 1;
    add(b.cx + b.cy + .6, () => zees(g, hx, hy - 8, ph)); } }
/* over the dark: the glow round the hearth, and a fire's embers */
export function drawCampGlow(run, S, g, now, ember){ const N = nightOf(run); if (!N || !N.lit || N.phase === 'go' || (N.phase === 'strike' && N.pt > 8)) return;
  const [x, y] = S(N.x, N.y), f = .9 + .1*Math.sin(now*5.3 + N.x), C = campOf(run, N);
  glow(g, x, y - C.z - 3, (C.fire > 1 ? 17 : 13)*f, C.c, (C.fire ? .4 : .3)*f); if (C.fire) ember(x, y - C.z - 4, C.fire > 1 ? 1.6 : .5); }
/* coals: three small tongues of flame that come and go over them */
function licks(g, x, y, now){ for (let k = 0; k < 3; k++){ const q = Math.sin(now*(4.1 + k*1.3) + k*2.2), h = Math.round(4.5 + q*2.5 + (k === 1 ? 2 : 0)); if (h < 1) continue; const X = Math.round(x - 4 + k*3), Y = Math.round(y + (k === 1 ? 1 : 0));
  g.fillStyle = '#ff9a3c'; g.fillRect(X, Y - h, 2, h); g.fillStyle = '#ffe08a'; g.fillRect(X, Y - Math.ceil(h/2), 1, Math.ceil(h/2)); } }
/* a fire put out as the camp is struck: thin grey smoke rising from the wet coals, thinning (iq-m5-285) */
function smoke(g, x, y, now, t){ const fade = Math.max(0, 1 - t/14); if (fade <= 0) return; for (let i = 0; i < 7; i++){ const q = (now*.22 + i/7) % 1, px = x + Math.sin(i*2.7 + q*3)*3 + q*8, py = y - 4 - q*40, r = 1.5 + q*5;
  g.fillStyle = `rgba(150,148,156,${((1 - q)*.4*fade).toFixed(2)})`; g.beginPath(); g.ellipse(Math.round(px), Math.round(py), r, r*.8, 0, 0, 7); g.fill(); } }
/* a sleeper's slow breath: a small z drifting up and fading */
function zees(g, x, y, ph){ const a = Math.sin(ph*Math.PI)*.75; if (a < .05) return; const X = Math.round(x + ph*5), Y = Math.round(y - ph*10), s = ph < .5 ? 2 : 3;
  g.fillStyle = `rgba(214,226,255,${a.toFixed(2)})`; g.fillRect(X, Y, s, 1); g.fillRect(X + s - 1 - (s > 2 ? 1 : 0), Y + 1, 1, 1); if (s > 2) g.fillRect(X, Y + 2, 1, 1); g.fillRect(X, Y + s, s, 1); }
