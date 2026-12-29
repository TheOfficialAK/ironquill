/* Riders at dawn, seen (29 Dec, his pick; sim/riders.js, sim/run.js dawnTick). When the line is failing a fire is lit in the
   iron basket by the gate; a horn sounds far down the road and heads turn on both sides; then those the guild once helped
   come up the whole of it, from past the picture's edge to where the raid has them, each as who they are:
     a guild     two abreast at a gallop, its standard at the head, its horses in its colours, dust behind them
     a town      on foot and out of breath, in a crowd and not in ranks, with torches when it is dark
     one alone   the one brought out of the dungeon, low over a plain horse, ahead of their own dust
   They swing down where the road meets the fight, and their horses go to the verge and wait there, never still. Who comes,
   when and where they stand is the raid's; everything here is worked out from its time, so a raid watched, watched again or
   opened half way shows the same. View only. */
import { destrierSteps, destrierReady, destrierArt } from './propart.js';
import { liveryCloth, flagAt } from './bannerart.js';
import { figureStill, rigDraw } from './rig.js';
import { backLayers } from './backs.js';
import { heroLayers } from './world.js';
import { laneMid } from './ground.js';
import { contactBlob } from '../gfx/shade.js';
import { dawnLooks, wayIn } from '../sim/run.js';

export const RIDEIN = {nobody: 29.6, next: [2, 2.6],      // how long after the fire the empty road is looked at
  horse: 8.6, foot: 4.7,      // tiles a second up the road, in the saddle and on foot (a run)
  far: 236, rank: 2.3, lane: .8, stride: .62,      // past any picture of the hall; between ranks; from the road's middle; tiles a beat of the gallop
  down: .5, verge: 4.2, lead: 2.6,                 // swinging down (s); how far off the road the horses wait; the walk there (tiles a second)
  heads: 2.6, fire: 5, look: 3.4, hold: 1.6, along: 9, ms: 1.2,       // heads turned to the horn (s); the camera on the fire so long, on the road before the first arrive and after, and along with them; painting ahead, a frame
  dark: [19.2, 6.4], plain: [['#6e5a42', '#8c7654'], ['#4e5648', '#6c7460'], ['#5c4a50', '#7c666a']]};
export const hash = (s, k = 0) => { let h = 2166136261 ^ k; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 13) >>> 0; };
const dark = g => { const h = ((g % 1800 + 1800) % 1800)/75; return h > RIDEIN.dark[0] || h < RIDEIN.dark[1]; };

/* the riders of one raid: how they look, their horses' coats and cloths, the way each comes. Made when the fire is lit */
class Party { constructor(R, q, no){ const d = R.d, [ex, ey] = wayIn(d, q.p), L = dawnLooks(R, q), n = L.length, last = Math.floor((n - 1)/2); this.q = q; this.p = q.p; this.no = no;
    this.men = L.map((h, i) => { const rank = Math.floor(i/2), s = hash(h.name, 5), cols = q.p.kind === 'guild' ? q.p.cols : RIDEIN.plain[s % 3];
      return {h, i, rank, back: last - rank, side: n === 1 ? 0 : i % 2 ? 1 : -1, x: h.x, y: h.y, coat: s >> 3 & 3, cols, sway: s % 628/100, fig: null, layers: null, wait: vergeAt(d, ex, ey, no, i), torch: q.p.kind === 'town' && i % 2 === 1}; }); } }
/* a place on the grass for this horse to wait: off the road, clear of walls and trees, each its own */
export function vergeAt(d, ex, ey, no, i){ const side = (i + no) % 2 ? 1 : -1; for (let k = 0; k < 14; k++){ const y = ey + 2.4 + Math.floor(i/2)*2.6 + no*5.4 + k*.4, x = laneMid(d, y) + side*(RIDEIN.verge + (i*7 % 3)*.7 + k*.5), c = Math.floor(y)*d.W + Math.floor(x);
      if (x > 2 && x < d.W - 2 && (y >= d.H - 1 || !d.block[c] && !d.block[c - 1] && !d.block[c + 1])) return [x, y, side]; } return [laneMid(d, ey + 6) + side*3, ey + 6 + i, side]; }

export const waitDir = side => side > 0 ? 1 : 0;      /* standing by the road they look back towards it */
const ALL = new WeakMap();
const partiesOf = R => { let A = ALL.get(R); if (!A){ A = R.raid.dawn.parties.map((q, i) => new Party(R, q, i)); ALL.set(R, A); } return A; };
/* the horses painted before they are needed, a little a frame (the fire is lit a dozen seconds before anyone comes) */
let want = null, brush = null;
export const askHorses = L => { want = (want || []).slice(-40).concat(L); };
export function warmHorses(){ if (want && want.length || brush) warm(); }
function warm(A){ const end = performance.now() + RIDEIN.ms; if (!want) want = []; while (performance.now() < end){ if (brush){ if (brush.next().done) brush = null; continue; }
    const next = want.find(([k, dir]) => !destrierReady(k, dir)); if (!next) return; brush = destrierSteps(...next); } }

/* where one of them is D tiles short of where the raid has them, the ranks closing up as they come */
export function onRoad(d, M, D){ const k = Math.min(1, D/7), y = M.y + D + M.back*(RIDEIN.rank - 1.3)*k, m = laneMid(d, y); if (m == null) return [M.x, y];
  return [M.x + (m + M.side*RIDEIN.lane + Math.sin(M.sway + D*.13)*.16 - M.x)*k, y]; }
export const stepOf = (M, D) => Math.floor(D/RIDEIN.stride + M.i*1.7 + 4000) & 3;

/* the horse and who is on it. dir: 0 +x, 1 +y, 2 -x, 3 -y (view/propart.js destrierArt) */
export function horse(g, X, Y, M, dir, o){ const still = o.still, look = (still ? 4 : o.frame) | M.coat << 3; if (!destrierReady(look, dir) && !still && !o.now) return false;
  const A = liveryCloth(destrierArt(look, dir), M.cols), x = Math.round(X - A.ax), y = Math.round(Y - A.ay); if (A.sh) g.drawImage(A.sh.cv, Math.round(X - A.shx), Math.round(Y - A.shy));
  const up = still ? 0 : [0, 1, 1, 0][o.frame], W = A.cv.width, H = A.cv.height;
  if (still){ const b = o.breath, cut = Math.round(H*.55); g.drawImage(A.cv, 0, 0, W, cut, x, y + b, W, cut); g.drawImage(A.cv, 0, cut, W, H - cut, x, y + cut, W, H - cut); if (b){ g.drawImage(A.cv, 0, cut - 1, W, 1, x, y + cut, W, 1); } } else g.drawImage(A.cv, x, y - up);
  if (o.rider){ const f = figure(M, dir); if (f){ const right = dir === 0 || dir === 3, sx = Math.round(X), sy = Math.round(Y - 31 - up); g.save(); if (!right){ g.translate(sx, 0); g.scale(-1, 1); g.translate(-sx, 0); }
        g.drawImage(f, 0, 0, 26, 25, sx - 13, sy - 23 + (o.low ? 2 : 0), 26, 25); g.restore(); g.fillStyle = '#4a3a2a'; g.fillRect(sx + (right ? 1 : -3), sy + 1, 2, 6); g.fillStyle = '#2c2018'; g.fillRect(sx + (right ? 1 : -3), sy + 7, 3, 1); } }
  return true; }
/* the upper half of them in the saddle, their backs to us on the way in */
/* the same for somebody of the hall's own map getting into the saddle there (view/riderhall.js) */
export function figureOf(w, M){ M.layers = heroLayers(w); return figure(M, 1); }
function figure(M, dir){ const back = dir === 3 || dir === 2, k = back ? 'fb' : 'fig'; if (M[k]) return M[k]; const L = M.layers || (M.layers = heroLayers(M.h)); let f = null;
  try { const B = back && backLayers(Array.from(L).filter(n => !ARM.test(n))); if (!B) f = figureStill(L); else { const w = figureStill(Array.from(L).filter(n => ARM.test(n))), b = figureStill(B); if (b){ f = document.createElement('canvas'); f.width = 26; f.height = 40; const q = f.getContext('2d'); if (w) q.drawImage(w, 0, 0); q.drawImage(b, 0, 0); } } } catch (e){} return M[k] = f; }
const ARM = /^h[wo]_/;      /* (what is in their hands has no back of its own: seen past the body, as on foot) */
/* the standard at the head of a guild, streaming back from a tall pole */
export function standard(g, X, Y, p, now, right){ const px = Math.round(X) + (right ? 5 : -5), top = Math.round(Y) - 82; g.fillStyle = '#3a2a1a'; g.fillRect(px, top, 1, 46); g.fillStyle = '#d8b860'; g.fillRect(px - 1, top - 2, 3, 2);
  flagAt(g, right ? px - 23 : px + 1, top + 1, {div: 'pale', em: 'none', marks: [], charge: p.charge}, p.cols, 22, 14, Math.floor(now/130), 'flag', right); }
/* dust off the road behind hooves and feet: small soft puffs, each its own age, laid where it was raised */
export function dust(g, S, d, M, D, v, now, run){ for (let j = 1; j <= 5; j++){ const D1 = D + j*.95 - (now*.001*v % .95 + .95) % .95 + .5, a = 1 - j/6, [x, y] = onRoad(d, M, D1), [X, Y] = S(x, y), r = 1.5 + j*.9; g.globalAlpha = a*.3; g.fillStyle = j & 1 ? '#c8b894' : '#b0a080';
    g.beginPath(); g.ellipse(Math.round(X + Math.sin(M.sway + j*2.1)*3), Math.round(Y - 2 - j*1.1), r*1.5, r, 0, 0, 6.3); g.fill(); } g.globalAlpha = 1; }
/* a flame: three tongues of it, none ever twice alike */
function flame(g, X, Y, s, now, seed){ const C = ['#c8401c', '#f08a2c', '#ffd070', '#fff2c0']; for (let k = 0; k < 4; k++){ const w = Math.max(1, Math.round(s*(1 - k*.24))), h = s*(1.7 - k*.36)*(1 + .22*Math.sin(now*.013 + seed + k*2)); g.fillStyle = C[k];
    for (let y = 0; y < h; y++){ const q = 1 - y/h, l = Math.round(w*q*(.8 + .2*Math.sin(now*.02 + y*.8 + seed))), o = Math.round(Math.sin(now*.009 + y*.35 + seed)*y*.13); g.fillRect(Math.round(X - l/2 + o), Math.round(Y - y), Math.max(1, l), 1); } } }
function smoke(g, X, Y, now, k){ for (let j = 0; j < 7; j++){ const a = (now*.00022 + j/7) % 1, r = 3 + a*9; g.globalAlpha = .26*(1 - a)*k*Math.min(1, a*6); g.fillStyle = j & 1 ? '#4a4650' : '#5c5862'; g.beginPath(); g.ellipse(Math.round(X + a*26 + Math.sin(a*7 + j)*4), Math.round(Y - a*78), r, r*.8, 0, 0, 6.3); g.fill(); } g.globalAlpha = 1; }
/* the fire basket: an iron cage on a stone foot beside the gate, logs in it, unlit till the hall is failing */
export function beaconAt(d){ const G = d.raid.gate; if (!G) return [d.raid.entry[0] - 3, d.raid.entry[1] - 6];
  if (!d._bk) for (const [x, y] of [[-1.5, -1.5], [G.w + .5, -1.5], [-2.5, -1.5], [G.w + 1.5, -1.5], [-1.5, -2.5], [G.w + .5, -2.5]]){ const X = G.x + x, Y = G.y + y, c = Math.floor(Y)*d.W + Math.floor(X); if (d.tiles[c] === 1 && !d.block[c]){ d._bk = [X, Y]; break; } }
  return d._bk || (d._bk = [G.x - 1.5, G.y - 1.5]); }
function basket(g, X, Y, now, k){ X = Math.round(X); Y = Math.round(Y); const c = contactBlob(9, 4, .5); if (c) g.drawImage(c.cv || c, X - ((c.cv || c).width >> 1), Y - ((c.cv || c).height >> 1));
  g.fillStyle = '#3c3a40'; g.fillRect(X - 6, Y - 6, 12, 6); g.fillStyle = '#5c5a62'; g.fillRect(X - 6, Y - 8, 12, 3); g.fillStyle = '#767480'; g.fillRect(X - 6, Y - 8, 9, 1); g.fillStyle = '#1e1c22'; g.fillRect(X - 1, Y - 40, 3, 33); g.fillStyle = '#48464e'; g.fillRect(X - 1, Y - 40, 1, 33);
  g.fillStyle = '#3a2418'; g.fillRect(X - 7, Y - 47, 14, 4); g.fillStyle = '#5a3a22'; g.fillRect(X - 5, Y - 49, 10, 3);
  if (k > 0){ smoke(g, X, Y - 66, now, k); flame(g, X, Y - 46, 6 + 9*k, now, 1.3); for (let j = 0; j < 6; j++){ const a = (now*.0006 + j*.171) % 1; g.fillStyle = a < .5 ? '#ffd070' : '#f08a2c'; if (a < k) g.fillRect(Math.round(X + Math.sin(j*4 + a*5)*8), Math.round(Y - 54 - a*42), 1, 1); } }
  g.fillStyle = '#1e1c22'; for (const o of [-8, -4, 0, 4, 8]) g.fillRect(X + o - (o > 0 ? 1 : 0), Y - 49 + Math.abs(o)/2 | 0, 1, 10 - Math.abs(o)/2 | 0); g.fillStyle = '#48464e'; g.fillRect(X - 8, Y - 46, 17, 1); g.fillRect(X - 6, Y - 40, 13, 1); }

/* what of them is to be drawn now: things on the ground in their place among everybody (run.stage), and their light. clock:
   the realm's, for the dark */
export function ridersSeen(R, t, clock, look){ const W = R.raid && R.raid.dawn; if (!W || !W.t || !look) return null; const d = R.d, A = partiesOf(R), stage = [], lights = [], night = dark(clock), [bx, by] = beaconAt(d), k = Math.min(1, (t - W.t)/2.2);
  stage.push({x: bx, y: by, draw: (g, X, Y, now) => basket(g, X, Y, now, k)}); lights.push({x: bx, y: by, z: 46, r: 120*k, c: '255,150,70', a: night ? .8 : .35, flick: 2});
  for (const P of A){ const {q, p} = P; if (!q.at) continue; const v = p.mounted ? RIDEIN.horse : RIDEIN.foot, D = (q.at - t)*v; if (D > RIDEIN.far) continue;
    if (!P.asked && p.mounted){ P.asked = true; want = (want || []).slice(-40); for (const M of P.men) for (const f of [0, 1, 2, 3, 4]) want.push([f | M.coat << 3, 3]); for (const M of P.men) want.push([4 | M.coat << 3, waitDir(M.wait[2])]); }
    for (const M of P.men){
      if (D > 0){ const [x, y] = onRoad(d, M, D); if (!look(x, y)) continue; const fr = stepOf(M, D);
        stage.push({x, y, draw: (g, X, Y, now, H) => { dust(g, H.S, d, M, D, v, now); if (p.mounted){ horse(g, X, Y, M, 3, {frame: fr, rider: true, low: p.kind === 'person', now: D < 14}); if (p.kind === 'guild' && M.i === 0) standard(g, X, Y, p, now, true); } else runner(g, X, Y, M, D, now, night); }});
        if (night && (M.torch || p.kind === 'person')) lights.push({x, y, z: 24, r: 62, c: '255,170,90', a: .6, flick: 1}); continue; }
      const u = -D/v;      // seconds since they came
      if (p.mounted){ const [hx, hy, side] = M.wait, l = Math.hypot(hx - M.x, hy - M.y), w = Math.max(0, u - RIDEIN.down)*RIDEIN.lead, s = Math.min(1, w/l), x = M.x + (hx - M.x)*s, y = M.y + (hy - M.y)*s; if (!look(x, y)) continue; const going = s > 0 && s < 1;
        stage.push({x, y, dk: -.01, draw: (g, X, Y, now) => horse(g, X, Y, M, going ? side > 0 ? 0 : 2 : waitDir(side), {still: !going, frame: Math.floor(w/.5) & 3, breath: (now*.001 + M.sway) % 3.4 < 1.5 ? 1 : 0, now: true})}); }
      else if (M.torch && night){ const x = M.x + M.side*2.2, y = M.y + 1.6 + M.back; if (!look(x, y)) continue; const f = Math.max(.35, 1 - u/150); stage.push({x, y, draw: (g, X, Y, now) => { g.fillStyle = '#4a3220'; g.fillRect(Math.round(X) - 1, Math.round(Y) - 2, 9, 2); flame(g, X, Y - 2, 5*f, now, M.sway); }}); lights.push({x, y, z: 4, r: 48*f, c: '255,150,70', a: .5, flick: 1}); } } }      /* (their torches thrown down by the road as they reach the fight, still burning) */
  warm(); return {stage, lights}; }
/* one of a town's people at a run: the game's own figure, its feet by the ground covered */
function runner(g, X, Y, M, D, now, night){ const h = M.h, L = M.layers || (M.layers = heroLayers(h)); h.px = h.x; h.py = h.y; h.anim.walk = (400 - D)*.85; const c = contactBlob(7, 3, .55); if (c && c.cv) g.drawImage(c.cv, Math.round(X) - (c.cv.width >> 1), Math.round(Y) - (c.cv.height >> 1));
  rigDraw(g, h, L, Math.round(X), Math.round(Y), 1, 1, now, {moving: true, back: true, wx: M.x, wy: 400 - D, run: true}); if (night && M.torch){ g.fillStyle = '#4a3220'; g.fillRect(Math.round(X) + 7, Math.round(Y) - 27, 1, 9); flame(g, X + 7, Y - 27, 5, now, M.sway); } }

/* swinging down: for a moment after they come they are still on their way to the ground (drawn only: nothing in the sim reads lift) */
export function dismount(R, t){ for (const h of R.heroes || []) if (h.riding && h.inT != null){ const u = t - h.inT; if (u < RIDEIN.down) h.lift = Math.round(20*(1 - u/RIDEIN.down)**2); else if (h.lift) h.lift = 0; } }
/* where everybody looks just after the horn, or null */
export const headsTo = (R, t) => { const W = R.raid && R.raid.dawn; return W && W.on && t - W.on < RIDEIN.heads && !R.result ? R.d.raid.entry : null; };
/* where the camera would go, or null: the fire catching and heads turning to the horn, the road as the first of them come up
   it, then along with them as they run in, till the fight has them. Only when nobody is looking about by hand */
export function roadLook(R, t){ const W = R.raid && R.raid.dawn; if (!W || !W.t || R.result) return null; const [ex, ey] = R.d.raid.entry; if (t < W.t + RIDEIN.fire) return [ex, ey - 3]; if (!W.parties.length) return W.said && t < W.t + RIDEIN.nobody ? [ex, ey + 2.5] : null; for (let i = W.parties.length - 1; i > 0; i--){ const a = W.parties[i].at; if (a && t > a - RIDEIN.next[0]){ if (t < a + RIDEIN.next[1]) { const E = wayIn(R.d, W.parties[i].p); return [E[0], E[1] + 2.5]; } break; } }      /* (each party after the first gets a look of its own as it comes) */
  const q = W.parties[0]; if (!q || !q.at || t < q.at - RIDEIN.look) return null; if (t < q.at + RIDEIN.hold) return [ex, ey + 2.5];
  if (t > q.at + RIDEIN.along) return null; const P = R.heroes.filter(h => h.riding && !h.downed && h.inT != null && Math.abs(h.inT - q.at) < 2); if (!P.length) return null; const x = P.reduce((a, h) => a + h.x, 0)/P.length, y = P.reduce((a, h) => a + h.y, 0)/P.length;
  return R.foes.some(f => f.alive && Math.hypot(f.x - x, f.y - y) < 6) ? null : [x, y]; }
/* laid on whatever the raid is drawn as: the living hall's view, or a raid watched again (src/main.js). hv the view, R its run */
export function ridersOn(hv, R, clock, look){ const W = R && R.raid && R.raid.dawn; hv.heads = null; if (!W || !W.t){ if (hv === R && R.stage) R.stage = R.stageLights = null; return hv; }
  const Q = ridersSeen(R, R.t, clock, look); hv.stage = Q ? Q.stage : null; hv.stageLights = Q ? Q.lights : null; hv.heads = headsTo(R, R.t); dismount(R, R.t); return hv; }
