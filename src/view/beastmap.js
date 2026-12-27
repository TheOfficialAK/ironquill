/* The great beasts on the realm map (iq-m5-277, M6.2; the M6 design's addition 28: "its shadow crosses the realm map, a
   scorched trail follows it, travellers flee and roads show as shut"). Drawn by view/realmmap.js in its living layer, from
   sim/beasts.js beastsOnMap: the beast itself in its own art at the map's scale with its soft shadow on the ground (a winged
   one's wide shadow sweeping ahead of it when it flies), the ash and burned ground of its trail, the farmsteads it burned
   with their smoke, the roads round its haunt barred and the travellers on them turning and running. Tapped, its card
   (view/groupsheet.js 'beast'). View only: nothing here touches the sim. */
import { META } from '../gfx/atlas-meta.js';
import { atlas, pageImg } from '../gfx/draw.js';
import { roadSegs, routeLine } from '../sim/roadline.js';
import { placePt } from '../sim/company.js';
import { KINDS } from '../sim/beastdata.js';
import { siteById, routeNodes, along, HALL } from '../sim/realm.js';
import { raidersAll, raidersAt } from '../sim/vault.js';
import { bossSpec, epicRoster, layersFor } from '../sim/monsters.js';
import { famsOf } from '../sim/settings.js';
import { LOOKS_LEFT } from './rigdata.js';
import { beastsOnMap, nestsOnMap } from '../sim/beasts.js';
import { HOUR } from '../sim/realm.js';
import { waterAt } from '../world/crossings.js';
import { rigDraw } from './rig.js';
import { LIFE, FLIES, lifeAt, carcasses } from './beastlife.js';

export const BEAST_MAP = {scale: .62, ash: '#2a2420', ember: '#d86a2a', smoke: 'rgba(60,54,52,.42)', bar: ['#e8e2d2', '#a82a24'], flee: 4};
const hash = (a, b) => { let h = (a*374761393 + b*668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h & 1023)/1023; };
/* the roads it shuts: a barrier on each road leaving its haunt, a little way out (cached per haunt) */
const BARS = new Map();
function barsNear(near){ if (BARS.has(near)) return BARS.get(near); const [px, py] = placePt(near), out = [], SG = roadSegs();
  for (let i = 0; i < SG.length; i++){ const [x1, y1, x2, y2] = SG[i]; for (const [ax, ay, bx, by, st] of [[x1, y1, x2, y2, 1], [x2, y2, x1, y1, -1]]){ const d = Math.hypot(ax - px, ay - py); if (d < 38 || d > 52) continue;
      if (out.some(q => Math.hypot(q[0] - ax, q[1] - ay) < 30)) continue; out.push([ax, ay, bx - ax, by - ay, roadOn(SG, i, st, px, py)]); } if (out.length >= 4) break; }
  BARS.set(near, out); return out; }
/* the road on past a barrier, away from the village, for as long as it runs on (up to LONG map units) */
const LONG = 110;
function roadOn(SG, i, st, px, py){ const e = st > 0 ? [0, 1, 2, 3] : [2, 3, 0, 1], P = [[SG[i][e[0]], SG[i][e[1]]]]; let l = 0;
  for (let j = i; SG[j] && l < LONG; j += st){ const q = P[P.length - 1], a = [SG[j][e[0]], SG[j][e[1]]], b = [SG[j][e[2]], SG[j][e[3]]]; if (Math.hypot(a[0] - q[0], a[1] - q[1]) > 1) break; l += Math.hypot(b[0] - a[0], b[1] - a[1]); P.push(b); }
  return {P, l, out: Math.hypot(P[P.length - 1][0] - px, P[P.length - 1][1] - py) > 60}; }
/* those getting away from it: down its own shut roads, by day only, a few at a time with a gap between (pure: tools/police/beastlife450.mjs) */
export function fleeing(near, hour, t, id){ if (hour < 6 || hour >= 20) return []; const R = barsNear(near).map(b => b[4]).filter(r => r.out && r.l > 30), out = [];
  for (let k = 0; k < Math.min(BEAST_MAP.flee, R.length*2); k++){ const r = R[k % R.length], q = (t*4.5/r.l + k*.37 + hash(id, k)) % 1.35; if (q >= 1) continue; const [x, y, dx, dy] = along(r.P, q); out.push({k, x, y, dx, dy, q}); } return out; }
/* draw them all (M: the map, c: its context, S: world to screen, t: seconds, vw, vh: the screen; o: {hit, walker, label}) */
export function drawBeastsOnMap(M, c, S, g, t, vw, vh, o){
  const NS = nestsOnMap(g); for (const N of NS) drawNest(c, S, N, t, vw, vh, o);      // the phoenix's ash nest (iq-m5-337e)
  const hour = (g.clock || 0)/HOUR % 24; BEAST_AT.length = 0; for (const C of carcasses(g)) drawFallen(c, S, C, t, hour, vw, vh, o);
  const L = beastsOnMap(g); if (!L.length){ if (BODIES.size) BODIES.clear(); return 0; } let n = 0; const seen = new Set();
  for (const B of L){ const K = KINDS[B.kind]; if (!K) continue;
    // the trail: ash and burned ground between its haunts, older stretches fainter
    for (let i = 0; i + 1 < B.trail.length; i++){ const [ax, ay] = B.trail[i], [bx, by] = B.trail[i + 1], len = Math.hypot(bx - ax, by - ay), steps = Math.min(60, Math.ceil(len/7)), age = (B.trail.length - 1 - i)/B.trail.length;
      for (let s = 0; s <= steps; s++){ if (hash(i*97 + s, B.id) < .35 + age*.4) continue; const k = s/steps, wx = ax + (bx - ax)*k + (hash(s, i) - .5)*6, wy = ay + (by - ay)*k + (hash(i, s) - .5)*4, [x, y] = S(wx, wy);
        if (x < -4 || y < -4 || x > vw + 4 || y > vh + 4) continue; c.fillStyle = BEAST_MAP.ash; c.globalAlpha = .72 - age*.4; c.fillRect(x - 1, y, 3, 2); if (hash(s, B.id) < .18){ c.fillStyle = BEAST_MAP.ember; c.fillRect(x, y, 1, 1); } }
      c.globalAlpha = 1; }
    // the farmsteads it burned: a charred patch, embers, a column of smoke
    for (const f of B.burned){ const [x, y] = S(f.pt[0], f.pt[1]); if (x < -20 || y < -40 || x > vw + 20 || y > vh + 10) continue;
      c.fillStyle = 'rgba(30,24,22,.6)'; c.beginPath(); c.ellipse(x, y, 7, 3.5, 0, 0, Math.PI*2); c.fill(); c.fillStyle = '#4a3a30'; c.fillRect(x - 3, y - 4, 2, 4); c.fillRect(x + 2, y - 3, 2, 3); c.fillStyle = BEAST_MAP.ember; c.fillRect(x - 1, y - 1, 1, 1); c.fillRect(x + 3, y - 1, 1, 1);
      for (let k = 0; k < 5; k++){ const q = (t*.35 + k/5 + hash(f.day, k)) % 1; c.fillStyle = BEAST_MAP.smoke; c.globalAlpha = 1 - q; c.fillRect(Math.round(x + Math.sin(q*5 + k)*2 + q*4), Math.round(y - 5 - q*22), 2 + Math.round(q*2), 2); } c.globalAlpha = 1; }
    // the roads it shuts: a barrier across each, red and white, with a guard's lantern
    if (B.shut.length && !B.moving) for (const near of B.shut) for (const [bx, by, dx, dy] of barsNear(near)){ const [x, y] = S(bx, by); if (x < -10 || y < -10 || x > vw + 10 || y > vh + 10) continue;
      c.fillStyle = '#3a2a1e'; c.fillRect(x - 4, y - 3, 1, 4); c.fillRect(x + 4, y - 3, 1, 4); for (let k = -4; k <= 4; k++){ c.fillStyle = BEAST_MAP.bar[(k + 8) % 2]; c.fillRect(x + k, y - 3, 1, 1); } c.fillStyle = '#f2c55e'; c.fillRect(x + 5, y - 5, 1, 1); void dx; void dy; }
    // the beast: what it is at by its kind and the hour (view/beastlife.js), its shadow on the ground, then itself in its own art, moving
    const [hx, hy] = S(B.pt[0], B.pt[1]); if (hx < -90 || hy < -90 || hx > vw + 90 || hy > vh + 90) continue; n++; seen.add(B.id);
    let E = BODIES.get(B.id); if (!E) BODIES.set(B.id, E = {id: 'map_wb' + B.id, anim: {}, st: {}, L: [K.art], face: 1});
    BEAST_AT.push(B.pt); const m = META[K.art], sc = mapScale(K, m), A = B.moving ? null : lifeAt(E.st, B.kind, B.id, hour, t), wx = B.pt[0] + (A ? A.dx : 0), wy = B.pt[1] + (A ? A.dy : 0), [x, y] = S(wx, wy), up = B.moving ? (FLIES.has(B.kind) ? .7 : 0) : A.up;
    if (!B.moving){ c.fillStyle = 'rgba(44,32,24,.4)'; c.beginPath(); c.ellipse(hx, hy + 1, 22, 9, 0, 0, Math.PI*2); c.fill(); for (const own of [true, false]){ c.fillStyle = own ? BEAST_MAP.ash : '#5a4232'; c.beginPath(); for (let k = 0; k < 9; k++) if (!!(k % 3) === own){ const a = hash(B.id, k + 40)*6.283, rr = 8 + hash(k, B.id + 3)*12; c.rect(Math.round(hx + Math.cos(a)*rr), Math.round(hy + 1 + Math.sin(a)*rr*.45), 2, 1); } c.fill(); } }      // the ground it has trampled round its haunt
    const T = B.trail, vx = B.moving && T.length > 1 ? T[T.length - 1][0] - T[T.length - 2][0] : A ? A.vx : 0, vy = B.moving && T.length > 1 ? T[T.length - 1][1] - T[T.length - 2][1] : A ? A.vy : 0; if (Math.abs(vx - vy) > .5) E.face = Math.sign(vx - vy);
    const beat = up > 0 ? Math.sin(t*(K.tier === 'lesser' ? 7 : 5) + B.id) : 0, lift = up*LIFE.lift + up*beat*1.6, wet = !up && !B.moving && waterAt(wx, wy);
    const sw = m ? m[2]*sc : 24, sh0 = m ? m[3]*sc : 12; c.fillStyle = `rgba(16,12,20,${(.34 - up*.12).toFixed(3)})`; c.beginPath(); c.ellipse(x + 2 + up*9, y + 1 + up*5, sw*(.45 + up*.17), sh0*(.14 + up*.07), 0, 0, Math.PI*2); c.fill();
    drawOne(c, E, m, K.art, x, y - lift, sc, t, {work: A && A.work !== 'circle' ? A.work : null, moving: B.moving || !!(vx || vy), up, beat});
    if (wet) waterRound(c, x, y, Math.min(sw*.42, 7 + wet.in*2.2), t, B.id);
    // those getting away down its shut roads by day; by night the hunters' watch-fire at the first of them
    if (!B.moving && o.walker) for (const w of fleeing(B.near, hour, t, B.id)){ const [px, py] = S(w.x, w.y); if (px < -10 || py < -20 || px > vw + 10 || py > vh + 10) continue; o.walker(['merchant', 'pilgrim'][w.k % 2] + '|||' + w.k, px, py, w.dx - w.dy < 0, Math.floor(t*7 + w.k)); }
    if (!B.moving && o.camp && (hour >= 20 || hour < 6)) for (const near of B.shut){ const b = barsNear(near)[0]; if (b) o.camp(b[0], b[1], b[2], b[3], B.id); }
    if (o.label) o.label(x, y - (m ? m[3]*sc : 16) - lift - 4, B.name.toUpperCase());
    if (o.hit) o.hit(x, y - lift, {k: 'beast', id: B.id}); }
  if (BODIES.size > seen.size + 6) for (const id of BODIES.keys()) if (!seen.has(id)) BODIES.delete(id);
  return n; }
/* the map keeps its size as the art grew (iq-m5-333b): the old canvases' heights */
const mapScale = (K, m) => { const h0 = K.art.startsWith('mgc_') ? 34 : K.tier === 'lesser' ? 50 : K.great ? 72 : 60; return BEAST_MAP.scale*(K.great ? 1.25 : 1)*(m ? h0/m[3] : 1); };
/* where the beasts on the screen are (the last frame drawn): no deer or hare grazes in sight of one (view/realmmap.js) */
export const BEAST_AT = [];
export const shyOf = (x, y) => { for (const p of BEAST_AT) if (Math.hypot(p[0] - x, p[1] - y) < 60) return true; return false; };
/* one body of the map's beasts: kept by its id so its breath and stride run on; let go when it is off the screen */
const BODIES = new Map();
function drawOne(c, E, m, art, x, y, sc, t, o){ if (!m || !atlas){ c.fillStyle = '#3a2020'; c.fillRect(x - 8, y - 10, 16, 10); return; }
  c.save(); c.imageSmoothingEnabled = false; if (o.up){ c.translate(x, y - m[3]*sc*.4); c.scale(1 + o.beat*.03*o.up, 1 - o.beat*.06*o.up); c.translate(-x, -(y - m[3]*sc*.4)); }      // (on the wing its body rises and spreads with each beat)
  else if (o.work === 'doze'){ c.translate(x, y); c.scale(1.04, .74 + Math.sin(t*1.1 + E.face)*.018); c.translate(-x, -y); }      // (asleep: down on its belly, its sides rising and falling)
  if (!rigDraw(c, E, E.L, Math.round(x), Math.round(y), E.face, sc, t, {work: o.work, moving: o.moving && !o.up})){ const [sx, sy, sw, sh, ax, ay] = m; if (E.face < 0 !== LOOKS_LEFT.has(art)){ c.translate(x*2, 0); c.scale(-1, 1); } c.drawImage(pageImg(m), sx, sy, sw, sh, Math.round(x - ax*sc), Math.round(y - ay*sc), Math.round(sw*sc), Math.round(sh*sc)); }
  c.restore(); }
/* one high over the land, passing by: its wide shadow on the ground below, then itself, wings beating (view/warmap.js, iq-m5-450) */
const HIGH = {id: 'map_high', anim: {}, L: null, face: 1};
export function flyOver(c, kind, x, y, D, t, lift, a){ const K = KINDS[kind], m = META[K.art]; if (!m) return; if (HIGH.k !== kind){ HIGH.k = kind; HIGH.L = [K.art]; } const sc = mapScale(K, m), beat = Math.sin(t*4.2), w = m[2]*sc; if (Math.abs(D.dx - D.dy) > .01) HIGH.face = Math.sign(D.dx - D.dy);
  c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(14,10,18,.3)'; c.beginPath(); c.ellipse(x + 14, y + 6, w*.3, w*.1, 0, 0, Math.PI*2); c.fill(); c.beginPath(); c.ellipse(x + 14, y + 6, w*(.52 + beat*.06), w*.055, -.18, 0, Math.PI*2); c.fill();
  drawOne(c, HIGH, m, K.art, x, y - lift - beat*3, sc, t, {up: 1, beat, moving: true}); c.restore(); }
/* standing in the water: it laps over its feet, and rings go out from it */
function waterRound(c, x, y, w, t, id){ c.save(); c.fillStyle = 'rgba(58,92,112,.62)'; c.beginPath(); c.ellipse(x, y, w, 3.2, 0, 0, Math.PI*2); c.fill(); c.strokeStyle = '#a8c8d4'; c.lineWidth = 1;
  for (let k = 0; k < 2; k++){ const q = (t*.35 + k/2 + hash(id, k)) % 1; c.globalAlpha = .55*(1 - q); c.beginPath(); c.ellipse(x, y, w*(.85 + q*.5), 3 + q*3, 0, 0, Math.PI*2); c.stroke(); } c.restore(); }
/* one brought down, where it lies for a few days: laid flat on trampled ground, crows over it, by day a few people come to see */
function drawFallen(c, S, C, t, hour, vw, vh, o){ const K = KINDS[C.kind], m = K && META[K.art]; if (!m || !atlas) return; const [x, y] = S(C.pt[0], C.pt[1]); if (x < -60 || y < -60 || x > vw + 60 || y > vh + 60) return;
  const sc = mapScale(K, m), id = C.id, w = m[2]*sc; c.fillStyle = 'rgba(44,32,24,.42)'; c.beginPath(); c.ellipse(x, y, w*.55, w*.2, 0, 0, Math.PI*2); c.fill();
  const day = hour >= 7 && hour < 19, P = day && o.walker ? [[-.62, .1, 0], [.64, .16, 1], [-.2, .34, 1]].slice(0, C.days < 3 ? 3 : 1) : [];
  const [sx, sy, sw, sh, ax] = m, d0 = FALLEN.get(K.art) || layDown(K.art, m); if (!d0) return; c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = 1 - Math.max(0, C.days - LIFE.body + 1)*.45; const dw = Math.round(sw*sc), dh = Math.round(sh*sc*.5); c.drawImage(d0, Math.round(x - dw/2), Math.round(y - dh + w*.09), dw, dh); c.restore();
  P.forEach(([px, py, fl], i) => o.walker(['farmer', 'pilgrim', 'merchant'][i] + '|||' + ((id + i) % 6), x + px*w + Math.sin(t*.4 + i*2)*.6, y + py*w, !!fl, 0));
  if (hour >= 5 && hour < 20){ c.fillStyle = '#1c1a20'; c.beginPath(); for (let k = 0; k < 3; k++){ const a = t*(.5 + k*.07) + k*2.1 + id, bx = Math.round(x + Math.cos(a)*(w*.4 + k*3)), by = Math.round(y - 20 - k*4 + Math.sin(a)*5), f = Math.sin(t*9 + k*2) > 0 ? 1 : 0; c.rect(bx, by, 1, 1); c.rect(bx - 1, by - f, 1, 1); c.rect(bx + 1, by - f, 1, 1); } c.fill(); } }
const FALLEN = new Map();
/* its body with the life gone out of it: its own art darkened and greyed, made once a kind */
function layDown(art, m){ const cv = document.createElement('canvas'); cv.width = m[2]; cv.height = m[3]; const q = cv.getContext('2d'); if (!q) return null; q.drawImage(pageImg(m), m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(38,32,38,.42)'; q.fillRect(0, 0, m[2], m[3]);      /* (drawlint: made once a kind, kept in FALLEN) */
  if (FALLEN.size > 6) FALLEN.clear(); FALLEN.set(art, cv); return cv; }
/* the phoenix's ash nest (iq-m5-337e, P5 A; its art 'rm_ashnest' from tools/art/phoenix337.py, iq-m5-350): a ring of
   charred trunks on scorched ground, warm ash with embers breathing in it and a thin thread of smoke; tapped, its card */
function drawNest(c, S, N, t, vw, vh, o){ const [x, y] = S(N.pt[0], N.pt[1]); if (x < -30 || y < -40 || x > vw + 30 || y > vh + 20) return;
  c.fillStyle = 'rgba(30,22,18,.45)'; c.beginPath(); c.ellipse(x + 2, y + 1, 15, 6, 0, 0, Math.PI*2); c.fill();      // the scorched ground and its shadow
  const m = META.rm_ashnest;
  if (m && atlas){ const [sx, sy, sw, sh, ax, ay] = m; c.save(); c.imageSmoothingEnabled = false; c.drawImage(pageImg(m), sx, sy, sw, sh, Math.round(x - ax), Math.round(y - ay + 3), sw, sh); c.restore(); }
  else { c.fillStyle = '#8a8078'; c.beginPath(); c.ellipse(x, y, 7, 3, 0, 0, Math.PI*2); c.fill(); }
  for (let k = 0; k < 5; k++){ const q = .5 + .5*Math.sin(t*2.2 + k*1.7 + N.day), px = Math.round(x - 4 + k*2), py = Math.round(y - (k % 2)); c.globalAlpha = .45 + .55*q; c.fillStyle = q > .7 ? '#ffd070' : '#e0702a'; c.fillRect(px, py, 1, 1); } c.globalAlpha = 1;
  for (let k = 0; k < 4; k++){ const q = (t*.3 + k/4) % 1; c.fillStyle = 'rgba(80,72,70,.38)'; c.globalAlpha = 1 - q; c.fillRect(Math.round(x + Math.sin(q*6 + k)*1.5 + q*3), Math.round(y - 3 - q*18), 2, 2); } c.globalAlpha = 1;
  if (o.label) o.label(x, y - 12, 'ASH NEST'); if (o.hit) o.hit(x, y, {k: 'ashnest'}); }
/* ---------------------------------------------------------------- a dungeon's monsters out of doors (sim/monraid.js): each in
   its own art, made small once and kept; the horde a loose mob down the road with its master behind, never a marching file */
const MINI = new Map();
function mini(layers, k){ const id = layers.join('+') + k; let S = MINI.get(id); if (S) return S; if (!atlas) return null;
  const L = layers.map(n => META[n]).filter(Boolean); if (!L.length) return null; const W = Math.max(...L.map(m => Math.max(m[4], m[2] - m[4])))*2, H = Math.max(...L.map(m => m[5])) + Math.max(0, ...L.map(m => m[3] - m[5]));
  const top = Math.max(...L.map(m => m[5])), c = document.createElement('canvas'); c.width = Math.ceil(W*k) + 2; c.height = Math.ceil(H*k) + 2; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; /* (drawlint: made once a look and size, kept in MINI) */
  for (const m of L) q.drawImage(pageImg(m), m[0], m[1], m[2], m[3], (W/2 - m[4])*k + 1, (top - m[5])*k + 1, m[2]*k, m[3]*k);
  S = {c, ax: W/2*k + 1, ay: top*k + 1, left: LOOKS_LEFT.has(layers[0])}; if (MINI.size > 60) MINI.clear(); MINI.set(id, S); return S; }
function putMini(c, S, x, y, fl, bob){ if (!S) return; const w = S.c.width; c.fillStyle = 'rgba(16,12,20,.34)'; c.beginPath(); c.ellipse(x + 1, y, w*.3, w*.12, 0, 0, Math.PI*2); c.fill();
  const flip = fl !== S.left; c.save(); if (flip){ c.translate(Math.round(x)*2, 0); c.scale(-1, 1); } c.drawImage(S.c, Math.round(Math.round(x) - S.ax), Math.round(y - S.ay - bob)); c.restore(); }
const ROST = new Map();
function rosterOf(id){ let R = ROST.get(id); if (!R){ const s = siteById(id); if (!s) return null; const sp = bossSpec(s); R = {list: epicRoster(famsOf(s), s.grade, 5).list.map(m => layersFor(m)), master: sp ? sp.layers : null}; ROST.set(id, R); } return R; }
/* the road a horde comes down (kept with its plan, never saved), and where it is on the map this moment: at its dungeon's
   mouth before the first of them are out, on the road or gone to ground beside it, at the hall once they are at the gate
   (437, the user: "Yes, show the horde"; the horde's card, view/groupsheet.js) */
export function roadPath(D){ if (!D._path || D._pk !== D.leave){ const set = (k, v) => Object.defineProperty(D, k, {value: v, writable: true, enumerable: false, configurable: true}); set('_path', routeLine(routeNodes(D.from, 'hall')).concat([[HALL.x, HALL.y]])); set('_pk', D.leave); } return D._path; }
export const hordePath = P => roadPath(P.road);
export function hordePt(g){ const P = ((g.realm || {}).raids || {}).plan, A = P && P.mon && !P.beast && raidersAt(g); return A ? along(hordePath(P), A.f).slice(0, 2) : null; }
/* a guild's warband bound for the hall: how far down its road it is drawn. Until it sets out it musters by the road just
   outside its own home (seen there, the user, 26 Dec: "Yes, add it"), and it rides on from that very spot */
const MUSTER = {town: 46, home: 20};
export function bandF(D, A){ const p = roadPath(D); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return Math.max(A.f, Math.min(.45, (D.from === 'town' ? MUSTER.town : MUSTER.home)/Math.max(1, l))); }
/* where everyone marching on the hall is on the map this moment, the lead first: [{name, pt}] (SHOW ON MAP on the raiders'
   card and in the treasure room); the Cult on its ridge above the hall, which has no road */
export const RIDGE = [HALL.x - 20, HALL.y - 60];
export function raidPts(g){ const P = ((g.realm || {}).raids || {}).plan; if (!P || P.mon) return []; if (P.cult) return [{name: P.name, pt: RIDGE}];
  return raidersAll(g).filter(b => b.road && b.at).map(b => ({name: b.name, pt: along(roadPath(b.road), bandF(b.road, b.at)).slice(0, 2)})); }
export function drawHorde(c, S, at, f, len, P, t, still){ const R = rosterOf(P.site); if (!R) return 0; const n = 11, more = (P.horde || {}).more || 0, out = [];
  for (let i = 0; i <= n; i++){ const boss = i === n, back = (boss ? 58 : i*4.6 + hash(i, 3)*4)*(still ? .5 : 1), [wx, wy, dx, dy] = at(Math.max(0, f - back/Math.max(1, len))), l = Math.hypot(dx, dy) || 1, side = boss ? 0 : (hash(i, 7) - .5)*(still ? 26 : 11) + Math.sin(t*.7 + i)*1.2, [x, y] = S(wx - dy/l*side, wy + dx/l*side);
    out.push({x, y, boss, i, fl: still ? hash(i, 11) < .5 : dx - dy < 0}); }
  out.sort((a, b) => a.y - b.y); for (const o of out) putMini(c, o.boss ? mini(R.master || R.list[0], .62) : mini(R.list[o.i % R.list.length], o.i < more*2 ? .54 : .42), o.x, o.y, o.fl, still ? (Math.sin(t*1.4 + o.i*2) > .3 ? 1 : 0) : Math.abs(Math.sin(t*6 + o.i*1.7))*1.6);
  return out.length; }
/* a stirring dungeon: a few of them shifting about at its mouth, more of them the longer it has been left (more: sim/monraid.js hordeOf) */
export function drawStir(c, x, y, s, t, more = 0){ const R = rosterOf(s.id), n = 4 + more*2; if (!R) return; for (let i = 0; i < n; i++){ const px = x - (n - 1)*6 + i*12 + Math.sin(t*.5 + i*2.1)*4, py = y + (i % 2)*5 + Math.cos(t*.4 + i)*1.5; putMini(c, mini(R.list[i % R.list.length], i % 3 === 1 && more ? .5 : .38), px, py, Math.cos(t*.5 + i*2.1) < 0, Math.sin(t*2 + i) > .4 ? 1 : 0); } }
