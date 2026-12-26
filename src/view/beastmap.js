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

export const BEAST_MAP = {scale: .62, ash: '#2a2420', ember: '#d86a2a', smoke: 'rgba(60,54,52,.42)', bar: ['#e8e2d2', '#a82a24'], flee: 4};
const WINGED = new Set(['gryphon', 'dragon', 'phoenix', 'flame']);
const hash = (a, b) => { let h = (a*374761393 + b*668265263) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h & 1023)/1023; };
/* the roads it shuts: a barrier on each road leaving its haunt, a little way out (cached per haunt) */
const BARS = new Map();
function barsNear(near){ if (BARS.has(near)) return BARS.get(near); const [px, py] = placePt(near), out = [];
  for (const [x1, y1, x2, y2] of roadSegs()){ for (const [ax, ay, bx, by] of [[x1, y1, x2, y2], [x2, y2, x1, y1]]){ const d = Math.hypot(ax - px, ay - py); if (d < 38 || d > 52) continue;
      if (out.some(q => Math.hypot(q[0] - ax, q[1] - ay) < 30)) continue; out.push([ax, ay, bx - ax, by - ay]); } if (out.length >= 4) break; }
  BARS.set(near, out); return out; }
/* draw them all (M: the map, c: its context, S: world to screen, t: seconds, vw, vh: the screen; o: {hit, walker, label}) */
export function drawBeastsOnMap(M, c, S, g, t, vw, vh, o){
  const NS = nestsOnMap(g); for (const N of NS) drawNest(c, S, N, t, vw, vh, o);      // the phoenix's ash nest (iq-m5-337e)
  const L = beastsOnMap(g); if (!L.length) return 0; let n = 0;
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
    // the beast: its shadow on the ground (a winged one's wide and ahead of it in flight), then the beast in its own art
    const [x, y] = S(B.pt[0], B.pt[1]); if (x < -60 || y < -60 || x > vw + 60 || y > vh + 60) continue; n++;
    const m = META[K.art], h0 = K.art.startsWith('mgc_') ? 34 : K.tier === 'lesser' ? 50 : K.great ? 72 : 60, sc = BEAST_MAP.scale*(K.great ? 1.25 : 1)*(m ? h0/m[3] : 1),      /* (the map keeps its size as the art grew, iq-m5-333b: the old canvases' heights) */ flying = WINGED.has(B.kind) && B.moving, lift = flying ? 14 + Math.sin(t*1.3 + B.id)*2 : 0;
    if (!B.moving){ c.fillStyle = 'rgba(44,32,24,.4)'; c.beginPath(); c.ellipse(x, y + 1, 22, 9, 0, 0, Math.PI*2); c.fill(); for (let k = 0; k < 9; k++){ const a = hash(B.id, k + 40)*6.283, rr = 8 + hash(k, B.id + 3)*12; c.fillStyle = k % 3 ? BEAST_MAP.ash : '#5a4a3a'; c.fillRect(Math.round(x + Math.cos(a)*rr), Math.round(y + 1 + Math.sin(a)*rr*.4), 2, 1); } }      // the ground it lies on, trampled and scorched
    c.fillStyle = 'rgba(16,12,20,.34)'; c.beginPath(); c.ellipse(x + (flying ? 10 : 2), y + (flying ? 6 : 1), m ? m[2]*sc*(flying ? .62 : .45) : 12, m ? m[3]*sc*(flying ? .22 : .14) : 4, 0, 0, Math.PI*2); c.fill();
    if (m && atlas){ const [sx, sy, sw, sh, ax, ay] = m, face = B.trail.length > 1 ? Math.sign((B.trail[B.trail.length - 1][0] - B.trail[B.trail.length - 2][0]) - (B.trail[B.trail.length - 1][1] - B.trail[B.trail.length - 2][1])) || 1 : 1;
      const bob = B.moving && !flying ? Math.round(Math.sin(t*6 + B.id)*.6) : 0, dw = Math.round(sw*sc), dh = Math.round(sh*sc), dx0 = Math.round(x - ax*sc), dy0 = Math.round(y - ay*sc - lift + bob);
      c.save(); c.imageSmoothingEnabled = false; if (face < 0 !== LOOKS_LEFT.has(K.art)){ c.translate(x*2, 0); c.scale(-1, 1); } c.drawImage(pageImg(m), sx, sy, sw, sh, dx0, dy0, dw, dh); c.restore(); }
    else { c.fillStyle = '#3a2020'; c.fillRect(x - 8, y - 10, 16, 10); }
    // travellers on the roads near it turn and run
    if (!B.moving && o.walker) for (let k = 0; k < BEAST_MAP.flee; k++){ const a = hash(B.id, k)*Math.PI*2, q = (t*.12 + k/BEAST_MAP.flee) % 1, r = 18 + q*46, wx = B.pt[0] + Math.cos(a)*r, wy = B.pt[1] + Math.sin(a)*r*.7, [px, py] = S(wx, wy);
      if (px < -10 || py < -20 || px > vw + 10 || py > vh + 10 || q > .85) continue; o.walker(['merchant', 'pilgrim'][k % 2] + '|||' + k, px, py, Math.cos(a) - Math.sin(a) < 0, Math.floor(t*8 + k)); }
    if (o.label) o.label(x, y - (m ? m[3]*sc : 16) - lift - 4, B.name.toUpperCase());
    if (o.hit) o.hit(x, y - lift, {k: 'beast', id: B.id}); }
  return n; }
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
