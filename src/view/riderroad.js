/* Riders at dawn, seen (29 Dec, his pick; sim/riders.js, sim/run.js dawnTick). When the line is failing a fire is lit in the
   iron basket by the gate; a horn sounds far down the road and heads turn on both sides; then those the guild once helped
   come up the whole of it, from past the picture's edge to where the raid has them, each as who they are:
     a guild     two abreast at a gallop, its standard at the head, its horses in its colours, dust behind them
     a town      on foot and out of breath, in a crowd and not in ranks, with torches when it is dark
     one alone   the one brought out of the dungeon, low over a plain horse, ahead of their own dust
   The first light comes up the road with them (view/dawnlight.js). They cross the grounds in the saddle, lances coming down,
   and go through the raiders' flank: those in the way are thrown and get up again (drawn only: a blow is the raid's), the
   riders jump down among them, and the horses run on loose, round and out by the gate to the verge, where they wait, never
   still. Who comes, when and where they stand is the raid's; everything here is worked out from its time, so a raid watched, watched again or
   opened half way shows the same. View only. */
import { courserSteps, courserReady, courserArt } from './propart.js';
import { liveryCloth, flagAt } from './bannerart.js';
import { figureStill, rigDraw } from './rig.js';
import { backLayers } from './backs.js';
import { heroLayers } from './world.js';
import { laneMid } from './ground.js';
import { contactBlob } from '../gfx/shade.js';
import { dawnLooks, wayIn } from '../sim/run.js';
import { isFront } from '../sim/classes.js';
import { findPath } from '../sim/path.js';
import { hourLight, lightAt, shaded, layFirst, longShadow, mistOver, breathOut } from './dawnlight.js';

export const RIDEIN = {nobody: 29.6, next: [.5, 2.6],      // how long after the fire the empty road is looked at
  horse: 8.6, foot: 4.7,      // tiles a second up the road, in the saddle and on foot (a run)
  far: 236, rank: 2.3, lane: .8, stride: .62, pace: .38,      // past any picture of the hall; between ranks; from the road's middle; tiles a beat of the gallop, and of a walk
  down: .5, verge: 4.2, stroll: 2.6,               // jumping down (s); how far off the road the horses wait; the walk there (tiles a second)
  loose: [8.6, 1.1, 6.2], walk: 3.2,               // a horse with nobody on it: at the gallop so long, then a canter, the last of the way at a walk (tiles a second, s, tiles)
  throw: {n: 3, ahead: 4.6, wide: 1.9, by: 2.8, hop: 1.5, fly: .6, lie: 1.5, up: .9, fan: [1.1, -.9, .45, -.3, 1.7, -1.6]},      // of the raiders in a horse's way: how many, how far on and across, thrown how far and high (tiles), in the air, down and getting up (s); and which way from the horse's own
  lance: [15, 8],                                  // the lances come down between so far from a raider and so near
  heads: 2.6, fire: 2.5, look: 3.4, lead: 2.4, along: 16, clash: 4.2, ms: 1.2,       // heads turned to the horn (s); the camera on the fire so long, on the road before the first arrive, so far ahead of them (tiles), along with them at the most, and on the clash after it; painting ahead, a frame
  dark: [19.2, 6.4], plain: [['#6e5a42', '#8c7654'], ['#4e5648', '#6c7460'], ['#5c4a50', '#7c666a']]};
export const hash = (s, k = 0) => { let h = 2166136261 ^ k; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h ^ h >>> 13) >>> 0; };
const dark = g => { const h = ((g % 1800 + 1800) % 1800)/75; return h > RIDEIN.dark[0] || h < RIDEIN.dark[1]; };

/* the riders of one raid: how they look, their horses' coats and cloths, the way each comes. Made when the fire is lit */
class Party { constructor(R, q, no){ const d = R.d, [ex, ey] = wayIn(d, q.p), L = dawnLooks(R, q), n = L.length, last = Math.floor((n - 1)/2); this.q = q; this.p = q.p; this.no = no;
    this.men = L.map((h, i) => { const rank = Math.floor(i/2), s = hash(h.name, 5), cols = q.p.kind === 'guild' ? q.p.cols : RIDEIN.plain[s % 3];
      return {h, i, mounted: !!q.p.mounted, rank, back: last - rank, side: n === 1 ? 0 : i % 2 ? 1 : -1, x: h.x, y: h.y, coat: s >> 3 & 3, cols, sway: s % 628/100, fig: null, layers: null, wait: vergeAt(d, ex, ey, no, i), torch: q.p.kind === 'town' && i % 2 === 1}; }); } }
/* a place on the grass for this horse to wait: off the road, clear of walls and trees, each its own */
export function vergeAt(d, ex, ey, no, i){ const side = (i + no) % 2 ? 1 : -1; for (let k = 0; k < 14; k++){ const y = ey + 2.4 + Math.floor(i/2)*2.6 + no*5.4 + k*.4, x = laneMid(d, y) + side*(RIDEIN.verge + (i*7 % 3)*.7 + k*.5), c = Math.floor(y)*d.W + Math.floor(x);
      if (x > 2 && x < d.W - 2 && (y >= d.H - 1 || !d.block[c] && !d.block[c - 1] && !d.block[c + 1])) return [x, y, side]; } return [laneMid(d, ey + 6) + side*3, ey + 6 + i, side]; }

export const waitDir = side => side > 0 ? 1 : 0;      /* standing by the road they look back towards it */
const ALL = new WeakMap();
const partiesOf = R => { let A = ALL.get(R); if (!A){ A = R.raid.dawn.parties.map((q, i) => new Party(R, q, i)); ALL.set(R, A); } return A; };
/* the horses painted before they are needed, a little a frame (the fire is lit a dozen seconds before anyone comes) */
let want = null, brush = null;
export const askHorses = L => { want = (want || []).slice(-120).concat(L); };
export function warmHorses(){ if (want && want.length || brush) warm(); }
function warm(A){ const end = performance.now() + RIDEIN.ms; if (!want) want = []; while (performance.now() < end){ if (brush){ if (brush.next().done) brush = null; continue; }
    const next = want.find(([k, dir]) => !courserReady(k, dir)); if (!next) return; brush = courserSteps(...next); } }

/* where one of them is D tiles short of where the raid has them, the ranks closing up as they come */
export function onRoad(d, M, D){ const k = Math.min(1, D/7), y = M.y + D + M.back*(RIDEIN.rank - (M.mounted ? RIDEIN.rank : 1.3))*k, m = laneMid(d, y); if (m == null) return [M.x, y];
  return [M.x + (m + M.side*RIDEIN.lane + Math.sin(M.sway + D*.13)*.16 - M.x)*k, y]; }
/* the beat a horse is at after so many tiles: six to a gallop, or a walk's four (view/propart.js courser) */
export const stepOf = (M, D, walk) => walk ? 32 | Math.floor(D/RIDEIN.pace + M.i*1.7 + 4000) & 3 : Math.floor(D/RIDEIN.stride + M.i*1.7 + 6000) % 6;
export const GAITS = [0, 1, 2, 3, 4, 5], WALKS = [32, 33, 34, 35];
/* a horse's nose on the screen from the middle of it, by the way it faces */
export const noseAt = dir => [dir === 0 || dir === 3 ? 22 : -22, dir < 2 ? -16 : -38];

/* the horse and who is on it. dir: 0 +x, 1 +y, 2 -x, 3 -y (view/propart.js courserArt). At the gallop they ride low, rising and
   falling with it, their weight thrown forward. o.bare: no cloth nor saddle, a halter only (a horse led, at grass or in a stall) */
export function horse(g, X, Y, M, dir, o){ const still = o.still, look = (still ? 6 : o.frame) | M.coat << 3 | (o.bare ? 64 : 0); if (!courserReady(look, dir) && !still && !o.now) return false;
  const A = liveryCloth(courserArt(look, dir), M.cols), x = Math.round(X - A.ax), y = Math.round(Y - A.ay); if (A.sh) g.drawImage(A.sh.cv, Math.round(X - A.shx), Math.round(Y - A.shy));
  const run = !still && o.frame < 6, up = run ? [3, 1, 0, 4, 2, 1][o.frame] : 0, W = A.cv.width, H = A.cv.height;
  if (still){ const b = o.breath, cut = Math.round(H*.55); g.drawImage(A.cv, 0, 0, W, cut, x, y + b, W, cut); g.drawImage(A.cv, 0, cut, W, H - cut, x, y + cut, W, H - cut); if (b){ g.drawImage(A.cv, 0, cut - 1, W, 1, x, y + cut, W, 1); } } else g.drawImage(A.cv, x, y);
  if (o.rider){ const f = figure(M, dir); if (f){ const right = dir === 0 || dir === 3, sx = Math.round(X), sy = Math.round(Y - 27 - up); g.save(); if (!right){ g.translate(sx, 0); g.scale(-1, 1); g.translate(-sx, 0); }
        const n = run ? 5 : 1, h = 25/n, lean = o.low ? 1.4 : 1; for (let k = 0; k < n; k++) g.drawImage(f, 0, k*h, 26, h, sx - 13 + (run ? Math.round((n - 1 - k)*lean) - 1 : 0), sy - 23 + (o.low ? 2 : 0) + k*h, 26, h); g.restore();
        g.fillStyle = '#4a3a2a'; g.fillRect(sx + (right ? 1 : -3), sy + 1, 2, 6); g.fillStyle = '#2c2018'; g.fillRect(sx + (right ? 1 : -4), sy + 7, 3, 2); } }
  return true; }
/* the upper half of them in the saddle, their backs to us on the way in */
/* the same for somebody of the hall's own map getting into the saddle there (view/riderhall.js) */
export function figureOf(w, M){ M.layers = heroLayers(w); return figure(M, 1); }
function figure(M, dir){ const back = dir === 3 || dir === 2, k = back ? 'fb' : 'fig'; if (M[k]) return M[k]; const L = M.layers || (M.layers = heroLayers(M.h)); let f = null;
  try { const B = back && backLayers(Array.from(L).filter(n => !ARM.test(n))); if (!B) f = figureStill(L); else { const w = figureStill(Array.from(L).filter(n => ARM.test(n))), b = figureStill(B); if (b){ f = document.createElement('canvas'); f.width = 26; f.height = 40; const q = f.getContext('2d'); if (w) q.drawImage(w, 0, 0); q.drawImage(b, 0, 0); } } } catch (e){} return M[k] = f; }
const ARM = /^h[wo]_/;      /* (what is in their hands has no back of its own: seen past the body, as on foot) */
/* the standard at the head of a guild, streaming back from a tall pole */
export function standard(g, X, Y, p, now, right){ const px = Math.round(X) + (right ? 5 : -5), top = Math.round(Y) - 78; g.fillStyle = '#3a2a1a'; g.fillRect(px, top, 1, 46); g.fillStyle = '#d8b860'; g.fillRect(px - 1, top - 2, 3, 2);
  flagAt(g, right ? px - 23 : px + 1, top + 1, {div: 'pale', em: 'none', marks: [], charge: p.charge}, p.cols, 22, 14, Math.floor(now/130), 'flag', right); }
/* what hooves and feet throw up behind them: soft puffs of dust off a dry road, spray and mud off a wet one, each its own age,
   laid where it was raised. at(j): the place j tiles back */
function dust(g, S, at, M, v, now, wet){ const ph = (now*.001*v % .95 + .95) % .95; for (let j = 5; j >= 0; j--){ const back = j*1.05 + 2.1 - ph, q = j/6, [x, y] = at(back), [X, Y] = S(x, y), r = (wet ? 3 : 4) + q*(wet ? 6 : 11), X0 = X + Math.sin(M.sway + j*2.1)*3, Y0 = Y - 2 - q*(wet ? 5 : 12);
    for (let k = 0; k < 3; k++){ const o = k - 1, a = M.sway*3 + j*1.9 + k*2.2; g.globalAlpha = (1 - q)*(wet ? .5 : .5)*(k ? .8 : 1); g.fillStyle = (wet ? ['#b2bec8', '#d8e2ea', '#ffffff'] : ['#a08c68', '#d0ba8e', '#f4e2b8'])[k]; g.beginPath(); g.ellipse(Math.round(X0 + o*r*.8 + Math.sin(a)*2), Math.round(Y0 - k*r*.32 + Math.cos(a)), r*(1.15 - k*.18), r*(.72 - k*.1), 0, 0, 6.3); g.fill(); } }
  const [X, Y] = S(...at(1.5)); for (let k = 0; k < 12; k++){ const u = (now*.0021 + k*.083 + M.sway) % 1, d = Math.sin(k*2.6 + M.i)*(5 + u*13); g.globalAlpha = .95*(1 - u*u); g.fillStyle = wet ? k & 1 ? '#eef4f8' : '#b8c6d0' : k & 1 ? '#5a462c' : '#7e6a40'; g.fillRect(Math.round(X + d), Math.round(Y - (u*30 - u*u*30) - 1), k % 3 ? 1 : 2, k % 3 ? 1 : 2); } g.globalAlpha = 1; }
/* a lance with its pennon: held up on the road, coming down as they near the raiders (k 0 to 1), pointing where they ride */
function lance(g, X, Y, right, k, hx, hy, cols, now, n){ const x0 = Math.round(X) + (right ? 6 : -6), y0 = Math.round(Y) - 34, up = [.1*(right ? 1 : -1), -1], l = Math.hypot(hx, hy) || 1, e = k*k*(3 - 2*k), dx = up[0] + (hx/l*1.02 - up[0])*e, dy = up[1] + (hy/l*.98 - .04 - up[1])*e, m = Math.hypot(dx, dy) || 1, ux = dx/m, uy = dy/m;
  for (let j = -12; j <= 34; j++){ g.fillStyle = j > 31 ? '#e8eef4' : j > 29 ? '#9aa4b0' : j & 4 ? '#8a6a44' : '#7a5c3a'; g.fillRect(Math.round(x0 + ux*j), Math.round(y0 + uy*j), j < 31 && Math.abs(uy) < .7 ? 1 : j < 31 ? 2 : 1, j < 31 && Math.abs(uy) < .7 ? 2 : 1); }
  const px = x0 + ux*28, py = y0 + uy*28, bx = -hx/l || -1; for (let j = 0; j < 11; j++){ const w = Math.sin(now*.016 + n + j*.6)*(.4 + j*.16), h = j > 6 ? 5 - Math.ceil((j - 6)*.9) : 5; if (h <= 0) break; g.fillStyle = cols[j < 4 ? 1 : 0]; g.fillRect(Math.round(px + bx*(j + 1)), Math.round(py - hy/l*j*.4 + w), 1, h); } }
/* where a horse goes through: the turf and mud it throws, for a second (u since) */
function burst(g, X, Y, u, wet, seed, c){ const k = u/1.1; for (let j = 0; j < 9; j++){ const a = j*.7 + seed, r = 4 + 20*Math.sqrt(k), R = (3.4 + j % 3)*(1 + k*1.5); g.globalAlpha = .42*(1 - k); g.fillStyle = wet ? j & 1 ? '#b8c2ca' : '#8c8e88' : j & 1 ? c : '#b09a72'; g.beginPath(); g.ellipse(Math.round(X + Math.cos(a)*r*1.5), Math.round(Y + Math.sin(a)*r*.6 - 5 - k*9), R*1.5, R, 0, 0, 6.3); g.fill(); }
  if (u < .8) for (let j = 0; j < 16; j++){ const a = j*2.399 + seed, v = 26 + j*13 % 34, h = 58 + j*29 % 46; g.globalAlpha = 1; g.fillStyle = ['#4c3a26', '#6a5236', '#4e6236', wet ? '#dfe8ee' : '#8a7650'][j & 3]; const y = Y - 4 + Math.sin(a)*v*u*.5 - h*u + 118*u*u; if (y < Y + 12) g.fillRect(Math.round(X + Math.cos(a)*v*u*1.4), Math.round(y), 1 + (j % 3 > 0), 1 + (j % 4 === 0)); } g.globalAlpha = 1; }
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

/* the way a loose horse takes from where its rider jumped down: on through them, round in a wide curve, and out by the way it
   came to its place on the verge. Worked out once a horse */
function looseWay(R, M){ if (M.way) return M.way; const d = R.d, h = M.run, [x, y] = h.off, free = (X, Y) => { const c = Math.floor(Y)*d.W + Math.floor(X); return X > 1 && Y > 1 && X < d.W - 1 && Y < d.H && d.tiles[c] === 1 && !d.block[c]; };
  const side = M.side || 1, a = h.off[2] + side*(.12 + .3*(M.i >> 1)), px = -Math.sin(a)*side, py = Math.cos(a)*side, P = [[x, y]]; let on = 0; while (on < 3 + (M.i*7 % 3)*1.3 && free(x + Math.cos(a)*(on + .6), y + Math.sin(a)*(on + .6))) on += .6; let f = [x + Math.cos(a)*on, y + Math.sin(a)*on]; P.push(f);
  for (let k = 4 + (M.i >> 1)*2; k > 1; k--){ const q = [f[0] + px*k - Math.cos(a)*k*.5, f[1] + py*k - Math.sin(a)*k*.5]; if (free(q[0], q[1])){ P.push(q); f = q; break; } }
  const E = wayIn(d, M.p), W = findPath(d, f[0], f[1], E[0] + .5, E[1] + .5, {cap: d.W*d.H, gateOpen: true}) || []; for (let i = 5; i < W.length - 3; i += 5) P.push(W[i]); P.push([E[0] + .5, E[1] + .5], [E[0] + .5 + (M.wait[0] - E[0])*.35, (E[1] + M.wait[1])/2 + .5], [M.wait[0], M.wait[1]]);
  let Q = P; for (let n = 0; n < 2; n++){ const N = [Q[0]]; for (let i = 0; i < Q.length - 1; i++){ const [ax, ay] = Q[i], [bx, by] = Q[i + 1]; N.push([ax*.75 + bx*.25, ay*.75 + by*.25], [ax*.25 + bx*.75, ay*.25 + by*.75]); } N.push(Q[Q.length - 1]); Q = N; }
  const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); return M.way = {Q, L, len: L[L.length - 1]}; }
/* where on it, u seconds on: [x, y, heading x, y, how far gone, how fast; 0 there] */
export function looseAt(W, u){ const [v, t1, c] = RIDEIN.loose, w = RIDEIN.stroll, end = Math.max(0, W.len - RIDEIN.walk), gone = u < t1 ? u*v : t1*v + (u - t1)*c; let s = gone, sp = u < t1 ? v : c;
  if (gone > end){ const tEnd = end < t1*v ? end/v : t1 + (end - t1*v)/c; s = end + (u - tEnd)*w; sp = w; if (s >= W.len) sp = 0; } s = Math.min(s, W.len); let i = 1; while (i < W.L.length - 1 && W.L[i] < s) i++; const [ax, ay] = W.Q[i - 1], [bx, by] = W.Q[i], l = W.L[i] - W.L[i - 1] || 1, k = Math.min(1, (s - W.L[i - 1])/l); return [ax + (bx - ax)*k, ay + (by - ay)*k, (bx - ax)/l, (by - ay)/l, s, sp]; }
/* the way a horse faces for a heading over the ground, held a little so it never flickers between two */
const dirOf = (hx, hy, was) => { const ax = Math.abs(hx), ay = Math.abs(hy); if (was != null && Math.abs(ax - ay) < .18) return was; return ax > ay ? hx > 0 ? 0 : 2 : hy > 0 ? 1 : 3; };

/* those of the raiders who stand in a horse's way as its rider comes among them: thrown aside, down, and up again to where the
   raid has them all along. Drawn only; the great and their captains keep their feet */
const FLUNG = new WeakMap();
function throwBy(R, M){ const T = RIDEIN.throw, h = M.run, [x, y, a] = h.off, d = R.d, c = Math.cos(a), s = Math.sin(a), F = FLUNG.get(R) || new Map(); FLUNG.set(R, F); const L = [];
  for (const f of R.foes) if (f.alive && !F.has(f) && (f.big || 1) < 1.3 && !f.wb && !f.boss && !f.lt && !f.master && !f.great){ const dx = f.x - x, dy = f.y - y, on = dx*c + dy*s, ac = -dx*s + dy*c; if (on > -.9 && on < T.ahead && Math.abs(ac) < T.wide) L.push([on, ac, f]); }
  const op = (x, y) => { const i = Math.floor(y)*d.W + Math.floor(x); return d.tiles[i] === 1 && !d.block[i]; }, clear = (f, X, Y) => [.2, .4, .6, .8, 1].every(k => op(f.x + X*k, f.y + Y*k)) && op(f.x + X - .8, f.y + Y) && op(f.x + X + .8, f.y + Y) && op(f.x + X, f.y + Y - .8) && op(f.x + X, f.y + Y + .8);
  L.sort((p, q) => p[0] - q[0]); for (const [on, ac, f] of L.slice(0, T.n)){ const n = F.size, by = T.by*(1.1 - n % 3*.12); let to = [0, 0];      /* (scattered: each thrown his own way out of it, never two in a heap, never onto a wall or into a hedge) */
    out: for (const q of [1, .75, .5]) for (let j = 0; j < T.fan.length; j++){ const b = a + T.fan[(n + j) % T.fan.length], X = Math.cos(b)*by*q, Y = Math.sin(b)*by*q; if (clear(f, X, Y) && ![...F].some(([o, p]) => o.alive && Math.hypot(p.x - f.x - X, p.y - f.y - Y) < 1.1)){ to = [X, Y]; break out; } }
    F.set(f, {t: h.offT + Math.max(0, on)/RIDEIN.horse, x: f.x + to[0], y: f.y + to[1]}); } }
function flungNow(R, t){ const F = FLUNG.get(R), T = RIDEIN.throw; if (F) for (const [f, q] of F){ const u = t - q.t, end = T.fly + T.lie + T.up; f.flung = null; if (u < 0 || u > end || !f.alive) continue; const k = u < T.fly ? 1 - (1 - u/T.fly)**2 : u < T.fly + T.lie ? 1 : 1 - soft((u - T.fly - T.lie)/T.up), z = u < T.fly ? Math.sin(Math.PI*u/T.fly)*T.hop : 0; f.flung = {x: (q.x - f.x)*k - z, y: (q.y - f.y)*k - z, down: u > .1 && u < T.fly + T.lie}; } }
const soft = u => { u = Math.max(0, Math.min(1, u)); return u*u*(3 - 2*u); };

/* what of them is to be drawn now: things on the ground in their place among everybody (run.stage), and their light. clock:
   the realm's, for the dark; L the light that comes with them; wet: rain or snow underfoot */
export function ridersSeen(R, t, clock, look, L, wet){ const W = R.raid && R.raid.dawn; if (!W || !W.t || !look) return null; const d = R.d, A = partiesOf(R), stage = [], lights = [], long = [], night = dark(clock), [bx, by] = beaconAt(d), k = Math.min(1, (t - W.t)/2.2), al = R.part || 0;
  stage.push({x: bx, y: by, draw: (g, X, Y, now) => basket(g, X, Y, now, k)}); lights.push({x: bx, y: by, z: 46, r: 120*k, c: '255,150,70', a: night ? .8 : .35, flick: 2});
  for (const P of A){ const {q, p} = P; if (!q.at) continue; const v = p.mounted ? RIDEIN.horse : RIDEIN.foot, D = (q.at - t)*v; if (D > RIDEIN.far) continue;
    if (!P.asked && p.mounted){ P.asked = true; want = (want || []).slice(-120); for (const dir of [3, 0, 1, 2]) for (const M of P.men) for (const f of GAITS) want.push([f | M.coat << 3, dir]); for (const M of P.men) for (const f of [6, ...WALKS]) want.push([f | M.coat << 3, waitDir(M.wait[2])]); }
    for (const M of P.men){ const h = M.run || (M.run = R.heroes.find(q => q.rider === p.key && q.name === M.h.name) || null);
      if (D > 0 && !(h && h.saddle)){ const [x, y] = onRoad(d, M, D); if (!look(x, y)) continue; const fr = stepOf(M, D), at = b => onRoad(d, M, D + b); if (p.mounted) long.push([x, y, 'horse']); else long.push([x, y]);
        stage.push({x, y, draw: (g, X, Y, now, H) => { if (p.mounted || M.i % 3 === 0) dust(g, H.S, at, M, v, now, wet); if (p.mounted){ horse(g, X, Y, M, 3, {frame: fr, rider: true, low: p.kind === 'person', now: D < 14}); breathOut(g, X + 22, Y - 38, true, now*.001, M.sway, L); if (p.kind === 'guild') M.i === 0 ? standard(g, X, Y, p, now, true) : isFront(M.h) && lance(g, X, Y, true, 0, 16, -8, p.cols, now, M.i); } else runner(g, X, Y, M, D, now, night); }});
        if (night && (M.torch || p.kind === 'person')) lights.push({x, y, z: 24, r: 62, c: '255,170,90', a: .6, flick: 1}); continue; }
      if (!h) continue;
      if (p.mounted && h.saddle && !h.downed){ const x = h.px + (h.x - h.px)*al, y = h.py + (h.y - h.py)*al, a = h.hd ?? -Math.PI/2, c = Math.cos(a), s = Math.sin(a); if (!look(x, y)) continue; const dir = M.dir = dirOf(c, s, M.dir), gone = (t - h.inT)*v, fr = stepOf(M, 400 - gone), right = dir === 0 || dir === 3; let near = 1e9; for (const f of R.foes) if (f.alive) near = Math.min(near, Math.hypot(f.x - x, f.y - y)); const low = Math.max(0, Math.min(1, (RIDEIN.lance[0] - near)/(RIDEIN.lance[0] - RIDEIN.lance[1]))); long.push([x, y, 'horse']);
        stage.push({x, y, draw: (g, X, Y, now, H) => { dust(g, H.S, b => [x - c*b, y - s*b], M, v, now, wet); horse(g, X, Y, M, dir, {frame: fr, rider: true, low: low > .5 || p.kind === 'person', now: true}); breathOut(g, X + noseAt(dir)[0], Y + noseAt(dir)[1], right, now*.001, M.sway, L); if (p.kind === 'guild') M.i === 0 ? standard(g, X, Y, p, now, right) : isFront(M.h) && lance(g, X, Y, right, low, (c - s)*16, (c + s)*8, p.cols, now, M.i); }}); continue; }
      const u = t - (h.offT != null ? h.offT : q.at);
      if (p.mounted && h.off){ if (!M.hit && u < .5){ M.hit = true; throwBy(R, M); } if (u < 1.1 && look(h.off[0], h.off[1])) stage.push({x: h.off[0], y: h.off[1], dk: .6, draw: (g, X, Y) => burst(g, X, Y, u, wet, M.sway, L && L.a ? '#e0c49a' : '#c8b48c')});
        const [x, y, hx, hy, s, sp] = looseAt(looseWay(R, M), u); if (!look(x, y)) continue; const go = sp > 0, dir = go ? M.dir = dirOf(hx, hy, M.dir) : waitDir(M.wait[2]), right = dir === 0 || dir === 3; long.push([x, y, 'horse']);
        stage.push({x, y, dk: -.01, draw: (g, X, Y, now, H) => { if (sp > 4) dust(g, H.S, b => [x - hx*b, y - hy*b], M, sp, now, wet); horse(g, X, Y, M, dir, {still: !go, frame: stepOf(M, s, sp <= 4), breath: (now*.001 + M.sway) % 3.4 < 1.5 ? 1 : 0, now: true}); if (u < 90) breathOut(g, X + noseAt(dir)[0], Y + noseAt(dir)[1], right, now*.0006, M.sway, L); }}); }
      else if (M.torch && night){ const x = M.x + M.side*2.2, y = M.y + 1.6 + M.back; if (!look(x, y)) continue; const f = Math.max(.35, 1 - u/150); stage.push({x, y, draw: (g, X, Y, now) => { g.fillStyle = '#4a3220'; g.fillRect(Math.round(X) - 1, Math.round(Y) - 2, 9, 2); flame(g, X, Y - 2, 5*f, now, M.sway); }}); lights.push({x, y, z: 4, r: 48*f, c: '255,150,70', a: .5, flick: 1}); } } }      /* (their torches thrown down by the road as they reach the fight, still burning) */
  flungNow(R, t); warm(); return {stage, lights, long}; }
/* one of a town's people at a run: the game's own figure, its feet by the ground covered */
function runner(g, X, Y, M, D, now, night){ const h = M.h, L = M.layers || (M.layers = heroLayers(h)); h.px = h.x; h.py = h.y; h.anim.walk = (400 - D)*.85; const c = contactBlob(7, 3, .55); if (c && c.cv) g.drawImage(c.cv, Math.round(X) - (c.cv.width >> 1), Math.round(Y) - (c.cv.height >> 1));
  rigDraw(g, h, L, Math.round(X), Math.round(Y), 1, 1, now, {moving: true, back: true, wx: M.x, wy: 400 - D, run: true}); if (night && M.torch){ g.fillStyle = '#4a3220'; g.fillRect(Math.round(X) + 7, Math.round(Y) - 27, 1, 9); flame(g, X + 7, Y - 27, 5, now, M.sway); } }

/* jumping down: for a moment after they leave the saddle they are still on their way to the ground (drawn only: nothing in the sim reads lift) */
export function dismount(R, t){ for (const h of R.heroes || []) if (h.riding && h.offT != null){ const u = t - h.offT; if (u < RIDEIN.down) h.lift = Math.round(24*(1 - (u/RIDEIN.down)**2)); else if (h.lift) h.lift = 0; } }
/* where everybody looks just after the horn, or null */
export const headsTo = (R, t) => { const W = R.raid && R.raid.dawn; return W && W.on && t - W.on < RIDEIN.heads && !R.result ? R.d.raid.entry : null; };
/* where the camera would go, or null: the fire catching; the fight as the horn sounds and heads turn; the road as the first of
   them come up it with the light, then along with them over the grounds, and on the clash. Each party after the first gets a
   look of its own as it comes. Only when nobody is looking about by hand */
export function roadLook(R, t){ const W = R.raid && R.raid.dawn, C = RIDEIN; if (!W || !W.t || R.result) return null; const [ex, ey] = R.d.raid.entry; if (t < W.t + C.fire) return [ex, ey - 3]; if (!W.parties.length) return W.said && t < W.t + C.nobody ? [ex, ey + 2.5] : null;
  for (let i = W.parties.length - 1; i >= 0; i--){ const q = W.parties[i], E = wayIn(R.d, q.p); if (!q.at || t < q.at - (i ? C.next[0] : C.look)) continue; if (t < q.at) return [E[0] + .5, E[1] + 6 - Math.max(0, t - q.at + 1)*3]; const H = R.heroes.filter(h => h.rider === q.p.key), on = H.filter(h => h.saddle && !h.downed), off = H.filter(h => h.off);
    if (i && t > q.at + C.next[1]) return null; if (t > q.at + C.along) return null; const first = off.length ? Math.min(...off.map(h => h.offT)) : null; if (first != null){ if (t > first + C.clash) return null; const O = off.find(h => h.offT === first); return [O.off[0] - 1.6, O.off[1] - 6]; }      /* (looking a little past them, so the clash is clear of the fight's table) */
    if (!on.length) return t < q.at + C.next[1] ? [E[0] + .5, E[1] + 2.5] : null; const x = on.reduce((a, h) => a + h.x + Math.cos(h.hd ?? -1.57)*C.lead, 0)/on.length, y = on.reduce((a, h) => a + h.y + Math.sin(h.hd ?? -1.57)*C.lead, 0)/on.length; return [x + 1.2, y - 3.4]; }      /* (they ride a little left of the middle, with the ground they make for before them) */
  return null; }
/* the horn puts the birds up out of the trees by the road: they come over the heads of everyone in the hall and are gone */
const FLOCK = {n: 19, t: 4.4, v: 8, h: 46}, WING = [[[-6, -5], [-5, -4], [-4, -3], [-3, -2], [-2, -1], [2, -1], [3, -2], [4, -3], [5, -4], [6, -5]], [[-7, -1], [-6, -1], [-5, 0], [-4, 0], [-3, 0], [-2, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, -1], [7, -1]], [[-6, 3], [-5, 2], [-4, 1], [-3, 1], [-2, 0], [2, 0], [3, 1], [4, 1], [5, 2], [6, 3]]];
function flock(g, S, R, W, t){ const u = t - W.on; if (!(u >= 0) || u > FLOCK.t) return; const F = W.over || (W.over = (() => { const T = (R.foes || []).filter(f => f.alive && f.face), n = T.length || 1, [ex, ey] = R.d.raid.entry; return T.length ? [T.reduce((a, f) => a + f.x, 0)/n, T.reduce((a, f) => a + f.y, 0)/n] : [ex, ey - 14]; })());
  g.save(); for (let i = 0; i < FLOCK.n; i++){ const a = i*2.4, r = 1.1 + Math.sqrt(i)*1.25, late = .25 + (i*7 % 5)*.09, s = (u - late - 1.35)*FLOCK.v*(1 + (i % 4)*.05), x = F[0] + Math.cos(a)*r + Math.sin(u*2 + i)*.25, y = F[1] + Math.sin(a)*r*1.5 - s, k = Math.min(1, u*3, (FLOCK.t - u)*2); if (k <= 0) continue;
    const [X, Y] = S(x, y), h = FLOCK.h + (i*13 % 26) + Math.sin(u*3 + i*1.7)*4, bx = Math.round(X), by = Math.round(Y - h), beat = [0, 1, 2, 1][Math.floor(u*13 + i*1.9) & 3];
    g.globalAlpha = .2*k; g.fillStyle = '#14102a'; g.fillRect(bx + 14, Math.round(Y) + 5, 6, 2); g.fillRect(bx + 16, Math.round(Y) + 4, 2, 4);
    g.globalAlpha = k; for (const [px, py] of WING[beat]){ const n = Math.abs(px), th = n < 5 ? 3 : n < 6 ? 2 : 1; g.fillStyle = '#5d6684'; g.fillRect(bx + px, by + py + 1, 1, th); g.fillStyle = n > 5 ? '#3c4058' : '#c4cde0'; g.fillRect(bx + px, by + py, 1, th > 1 ? 2 : 1); }
    g.fillStyle = '#8c96b2'; g.fillRect(bx - 2, by, 4, 3); g.fillRect(bx - 4, by + 2, 2, 2); g.fillStyle = '#eef2fa'; g.fillRect(bx - 1, by - 1, 4, 2); g.fillRect(bx + 2, by - 2, 2, 2); g.fillStyle = '#e8b860'; g.fillRect(bx + 4, by - 1, 1, 1); }
  g.restore(); }
/* laid on whatever the raid is drawn as: the living hall's view, or a raid watched again (src/main.js). hv the view, R its run */
export function ridersOn(hv, R, clock, look){ const W = R && R.raid && R.raid.dawn; hv.heads = null; if (!W || !W.t){ if (hv === R && R.stage) R.stage = R.stageLights = R.stageGround = R.overlay = R.firstLight = null; return hv; }
  const d = R.d, sky = hv.sky || {}, H = hourLight(((clock % 1800 + 1800) % 1800)/75, sky), came = W.parties.map(q => q.at).filter(Boolean), at = came.length ? Math.min(...came) : null, up = (R.cam || [0])[0] < d.raid.zoneX, door = W.door ?? (W.door = d.raid.stairsUp[1]), L = up ? lightAt(R.t, W.t, at, d.raid.entry[1], door, H) : null, wet = (sky.rain || 0) > .12 || (sky.storm || 0) > .12 || sky.precip === 'snow';
  const Q = ridersSeen(R, R.t, clock, look, L, wet); hv.stage = Q ? Q.stage : null; hv.stageLights = Q ? Q.lights : null; hv.heads = headsTo(R, R.t); dismount(R, R.t); hv.stageGround = hv.overlay = hv.firstLight = null;
  if (L && Q){ hv.ambient = shaded(hv.ambient, L); if (L.a > 0){ hv.firstLight = (g, S, w, h, now, cx) => layFirst(g, S, L, d.raid.entry[0], now);
      hv.stageGround = [(g, now, HP) => { for (const [x, y, k] of Q.long) longShadow(g, HP.S, L, x, y, k); const al = R.part || 0; for (const e of hv.heroes.concat(hv.foes)) if (!e.saddle && !e.downed && !e.asleep && !e.hidden && !e.away && !e.seated && !e.animal && e.alive !== false && e.x != null){ const x = e.px != null ? e.px + (e.x - e.px)*al : e.x, y = e.py != null ? e.py + (e.y - e.py)*al : e.y; if (look(x, y) && openAt(d, x, y)) longShadow(g, HP.S, L, x, y); } }];
      hv.overlay = (g, S, now, w, h) => mistOver(g, S, L, y => laneMid(d, y), d.raid.entry[1], door, now, w, h); } }
  if (Q && W.on && R.t - W.on < FLOCK.t && !R.result){ const o = hv.overlay; hv.overlay = (g, S, now, w, h) => { if (o) o(g, S, now, w, h); flock(g, S, R, W, R.t + (R.part || 0)*.05); }; }
  return hv; }
/* out under the sky, not in a room */
const openAt = (d, x, y) => { const c = Math.floor(x), r = Math.floor(y); if (!d._in){ d._in = new Uint8Array(d.W*d.H); for (const b of d.rooms || []) if (b.w && b.h && b.id !== 'gate') for (let j = b.y; j < b.y + b.h; j++) for (let i = b.x; i < b.x + b.w; i++) d._in[j*d.W + i] = 1; } return !d._in[r*d.W + c]; };
