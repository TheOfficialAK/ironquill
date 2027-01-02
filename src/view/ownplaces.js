/* A reason for where each hero stands (the user, 30 Dec: "heroes tend to bunch up a lot like they don't know where to
   stand"), drawn only (view/ownground.js walks them there). Once a room is theirs and they stop in it: one goes to watch a
   doorway from beside it, one sees to the finds (a chest, a shelf, a tomb near by, else the pack opened on the floor), one
   leans on something or stands with their back to a wall, and the rest gather at talking distance, turned to each other.
   Nobody is left standing in a doorway or behind its frame while there is a floor to stand on. Of a night, before they lie
   down and as they rise, each sits by their own bed about the hearth, a seat's width from the next. Nothing here is random
   or kept on the run: the same stand gives the same places. */
import { lineClear, passable } from '../sim/path.js';
import { hashSeed } from '../sim/rng.js';
import { bedDrawn } from './bedlay.js';

export const PLACE = {reach: 3.9, apart: 40, name: 44, least: 24, talk: 62, watch: 1.9, step: .5};
/* how far apart two people look on the screen (px at zoom 1): across it counts in full; up it a figure is taller than the
   ground between them, so less */
export const seenApart = (dx, dy) => Math.hypot((dx - dy)*16, (dx + dy)*8*1.25);
/* room enough between two: side by side they want a name's width */
export const gapOf = (a, x, y, wide = PLACE.name) => { const dx = a[0] - x, dy = a[1] - y, s = seenApart(dx, dy) - (a[2] || 0); return Math.abs(dx - dy)*16 < wide && Math.abs(dx + dy)*8 < 10 ? Math.min(s, Math.abs(dx - dy)*16 - (wide - PLACE.apart)) : s; };
export const openAt = (run, x, y) => passable(run.d, Math.floor(x), Math.floor(y), run.gateOpen);
/* a straight way over open floor: no wall, and nothing standing in it */
export function clearWay(run, x0, y0, x1, y1){ if (!lineClear(run.d, x0, y0, x1, y1, run.gateOpen)) return false;
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)/.1); for (let i = 1; i <= n; i++) if (!openAt(run, x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n)) return false; return true; }

/* a floor's doorways: where a passage opens on a room [x, y, out x, out y, room], and how near one each cell lies (0 in the
   mouth or the passage's last cell, 1 and 2 about it: under its frame, or hidden by it from the eye) */
const WAYS = new WeakMap(), SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function waysOf(d){ let L = WAYS.get(d); if (L) return L; const W = d.W, at = [], near = new Map();
  if (d.roomOf) for (let y = 1; y < d.H - 1; y++) for (let x = 1; x < W - 1; x++){ const i = y*W + x; if (d.tiles[i] !== 1 || d.roomOf[i] >= 0) continue;
    for (const [a, b] of SIDES){ const j = (y + b)*W + x + a; if (d.tiles[j] !== 1 || d.roomOf[j] < 0) continue; at.push([x + .5, y + .5, -a, -b, d.roomOf[j]]); break; } }
  for (const [mx, my] of at) for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++){ const k = (Math.floor(my) + b)*W + Math.floor(mx) + a, n = Math.max(Math.abs(a), Math.abs(b)); if (!(near.get(k) <= n)) near.set(k, n); }
  WAYS.set(d, L = {at, near}); return L; }
export const inDoorway = (d, x, y) => { const n = waysOf(d).near.get(Math.floor(y)*d.W + Math.floor(x)); return n != null && n < 2; };

/* what stands on the floor of the view's own (dressing, a chest, a bed): [cells nobody stands in, pieces to go to] */
const FLAT = 5, FINDS = /chest|shel|book|sarco|tomb|coffin|altar|desk|urn|lectern|scroll|strongbox|armou?r|rack|casket|reliqu/i;
function pieces(run){ const W = run.d.W, cells = new Set(), out = [];
  for (const b of run.buildings || []){ const B = b.B; if (!B || !B.obj || !(B.hz > FLAT) || B.w*B.h > 12 || /^(door|gate|trap)/.test(B.type || b.type || '')) continue;
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) cells.add((Math.floor(b.y) + y)*W + Math.floor(b.x) + x); out.push({x: b.x + B.w/2, y: b.y + B.h/2, hz: B.hz, t: String(B.type || b.type || ''), r: Math.max(B.w, B.h)/2}); }
  for (const p of run.d.props || []) if (p.chest || p.solid || FINDS.test(p.type || p.k || '')) out.push({x: Math.floor(p.x) + .5, y: Math.floor(p.y) + .5, hz: 12, t: p.chest ? 'chest' : String(p.type || p.k || ''), r: .5});
  return [cells, out]; }

/* what is tall enough to hide whoever stands behind it from the eye */
const TALL = /brazier|pillar|column|statue|candel|torch|lamp|crystal|stand/i;
const veils = (run, things) => things.filter(q => q.hz > 13).concat((run.d.props || []).filter(p => p.solid || TALL.test(p.type || p.k || '')).map(p => ({x: Math.floor(p.x) + .5, y: Math.floor(p.y) + .5, deep: /candel/i.test(p.type || p.k || '') ? 2.1 : 0})), waysOf(run.d).at.map(([x, y]) => ({x, y, deep: 2.3, wide: 1.3})));      /* (a doorway's frame is taller still) */
const veiled = (L, x, y) => { let n = 0; for (const q of L){ const a = q.x - x, b = q.y - y; const k = q.deep || 1.5; if (a > -.4 && b > -.4 && a < k && b < k && Math.abs(a - b) < (q.wide || .8)) n += 45; } return n; };
const KEEN = {watch: {ranger: 3, rogue: 2, knight: 1.5, berserker: 1}, finds: {mage: 2.5, rogue: 2, bard: 1.5, warlock: 1.5}, rest: {berserker: 1.5, warlock: 1, knight: 1}};
const DOES = {watch: ['look', 0, 'shift', 'look', 0], finds: ['rummage', 'rummage', 0, 'read', 'rummage'], rest: ['leanon', 'leanon', 0], wall: ['fold', 'fold', 0], talk: [0, 'sip', 0, 0, 'mend', 0, 0, 'brush', 0]};
/* what they are at just now: a few seconds of it, then a few of nothing (null: only a breath and a shift of weight) */
export const doing = (P, h, t) => { const L = DOES[P.wall ? 'wall' : P.role]; if (!L) return null; const s = hashSeed('does', h.id, P.key) % 97, k = Math.floor(t/3.6 + s*.31); return L[(k + s) % L.length] || null; };

/* the floor one may walk straight to from their mark, as [x, y, walk] */
function within(run, h, cells, reach){ const d = run.d, W = d.W, out = [], S = PLACE.step, x0 = Math.floor((h.x - reach)/S)*S + S/2, y0 = Math.floor((h.y - reach)/S)*S + S/2;
  for (let y = y0; y <= h.y + reach; y += S) for (let x = x0; x <= h.x + reach; x += S){ const r = Math.hypot(x - h.x, y - h.y), i = Math.floor(y)*W + Math.floor(x); if (r > reach || cells.has(i) || run.explored && !run.explored[i] || !openAt(run, x, y)) continue;
    if ((d.traps || []).some(t => !t.sprung && Math.abs(t.x - x) < .9 && Math.abs(t.y - y) < .9) || !clearWay(run, h.x, h.y, x, y)) continue; out.push([x, y, r]); }
  return out; }
const turn = (x, y, to) => (to[0] - x) - (to[1] - y) >= 0 ? 1 : -1;

/* everyone's place for this stand: a Map of hero to {at, face, role, wall, key}. ease: those free to go; lead: who leads;
   others: everybody else about, as [x, y, room wanted] */
export function placesFor(run, ease, lead, others){ const d = run.d, out = new Map(); if (!d.roomOf || !ease.length) return out;
  const W = d.W, [cells, things] = pieces(run), {at: MOUTHS, near} = waysOf(d), key = hashSeed(run.seed || 0, run.floorIdx, Math.round(lead.x), Math.round(lead.y)), taken = others.slice(), can = new Map(ease.map(h => [h, within(run, h, cells, PLACE.reach)]));
  const VL = veils(run, things), roomAt = (x, y) => d.roomOf[Math.floor(y)*W + Math.floor(x)], tally = new Map(); for (const h of ease) for (const [x, y] of can.get(h)){ const r = roomAt(x, y); if (r >= 0) tally.set(r, (tally.get(r) || 0) + (roomAt(h.x, h.y) === r ? 1 : .25)); }
  let room = -1, most = 30; const lr = roomAt(lead.x, lead.y); for (const [r, n] of tally) if (n*(r === lr ? 2 : 1) > most){ most = n*(r === lr ? 2 : 1); room = r; }      /* (the room they are in, or at the door of) */
  const gap = (x, y) => { let m = 99; for (const o of taken) m = Math.min(m, gapOf(o, x, y)); return m; };
  const base = ([x, y, r]) => { const g = gap(x, y), n = near.get(Math.floor(y)*W + Math.floor(x)); return -r*2 - veiled(VL, x, y) - (g < PLACE.apart ? (PLACE.apart - g)*3 : 0) - (g < PLACE.least ? 60 : 0) - (room >= 0 && roomAt(x, y) !== room ? 60 : 0) - (n == null ? 0 : n < 2 ? 70 : room >= 0 ? 14 : 0); };
  const best = (h, f) => { let b = null, bs = -1e9; for (const c of can.get(h)){ const s = base(c) + f(c[0], c[1]); if (s > bs){ bs = s; b = c; } } return b && [b, bs]; };
  const left = new Set(ease), give = (role, f, o = {}) => { let win = null; for (const h of left){ if (o.not && o.not(h)) continue; const q = best(h, f); if (!q) continue; const s = q[1] + ((KEEN[role] || {})[h.cls] || 0)*9 + (role === 'rest' && h.maxHp ? (1 - h.hp/h.maxHp)*40 : 0); if (!win || s > win.s) win = {h, c: q[0], s}; }
    if (!win || win.s < (o.min == null ? -60 : o.min)) return null; const [x, y] = win.c; left.delete(win.h); taken.push([x, y]); const P = {at: [x, y], role, key, wall: !!o.wall, face: o.to ? turn(x, y, o.to) : 0}; out.set(win.h, P); return P; };
  const busyLead = h => h === lead && ease.length > 3;      /* (the one who leads stays among the rest while there are hands enough) */
  if (ease.length > 2){
    const mine = MOUTHS.filter(m => room >= 0 && m[4] === room), L = mine.map(m => [m, Math.hypot(m[0] - lead.x, m[1] - lead.y)]).sort((a, b) => a[1] - b[1]);
    if (L.length){ const far = L.find(q => q[1] > 2.5 && q[1] < 6.5) || L[0], m = far[0]; give('watch', (x, y) => { const a = (x - m[0])*m[2] + (y - m[1])*m[3], b = Math.abs((x - m[0])*m[3]) + Math.abs((y - m[1])*m[2]); return 26 - Math.abs(Math.hypot(x - m[0], y - m[1]) - PLACE.watch)*10 - (b < 1.1 ? 24 : 0) + (a > 0 ? -40 : 0); }, {to: m, not: busyLead}); } }
  if (ease.length > 3){ const T = things.filter(q => FINDS.test(q.t) && (room < 0 || roomAt(q.x, q.y) === room)); let to = null, pick = T.length ? T.slice().sort((a, b) => Math.hypot(a.x - lead.x, a.y - lead.y) - Math.hypot(b.x - lead.x, b.y - lead.y))[0] : null;
    if (pick && Math.hypot(pick.x - lead.x, pick.y - lead.y) < 5.5) to = [pick.x, pick.y]; else pick = null;
    give('finds', pick ? (x, y) => 24 - Math.abs(Math.hypot(x - pick.x, y - pick.y) - pick.r - .55)*18 + ((x + y) > pick.x + pick.y ? 5 : 0) : () => 0, {to, not: busyLead}); }
  if (ease.length > 4){ const T = things.filter(q => q.hz >= 7 && q.hz <= 20 && !/chest/.test(q.t) && (room < 0 || roomAt(q.x, q.y) === room)), lean = (x, y) => { let b = -99; for (const q of T) b = Math.max(b, 26 - Math.abs(Math.hypot(x - q.x, y - q.y) - q.r - .5)*22); return b; };
    let P = T.length ? give('rest', lean, {not: busyLead, min: -20}) : null; if (P){ const q = T.slice().sort((a, b) => Math.hypot(a.x - P.at[0], a.y - P.at[1]) - Math.hypot(b.x - P.at[0], b.y - P.at[1]))[0]; P.face = turn(P.at[0], P.at[1], [q.x, q.y]); }
    else { const back = (x, y) => { const n = !openAt(run, x - .8, y), w = !openAt(run, x, y - .8); return n || w ? 22 : -30; }; P = give('rest', back, {not: busyLead, wall: true, to: [lead.x, lead.y], min: -40}); } }
  const mid = () => { const T = [...out.values()].filter(P => P.role === 'talk').map(P => P.at); return T.length ? [T.reduce((a, q) => a + q[0], 0)/T.length, T.reduce((a, q) => a + q[1], 0)/T.length] : null; };
  const first = left.has(lead) ? lead : null; if (first) give('talk', () => 0, {not: h => h !== first, min: -999});
  while (left.size){ const c = mid(), n = left.size; give('talk', c ? (x, y) => { const a = seenApart(c[0] - x, c[1] - y); return -Math.max(0, a - PLACE.talk)*.8; } : () => 0, {min: -999}); if (left.size === n) break; }
  const T = [...out].filter(([, P]) => !P.face); for (const [h, P] of T){ let n = null, nd = 1e9; for (const [o, Q] of out){ if (o === h) continue; const a = seenApart(Q.at[0] - P.at[0], Q.at[1] - P.at[1]) + (Q.role === 'talk' ? 0 : 40); if (a < nd){ nd = a; n = Q.at; } } P.face = n ? turn(P.at[0], P.at[1], n) : h.facing || 1; }
  return out; }

/* of an evening and a morning inside (sim/dungeoncamp.js): each on the near side of their own bed, turned to the hearth, a
   seat's width from the next; those whose beds lie behind another's come in between */
export function campPlaces(run, N, ease, others){ const out = new Map(), fire = [N.x, N.y], [cells, things] = pieces(run), VL = veils(run, things), W = run.d.W, taken = others.concat([[N.x, N.y, -14]]), lies = new Map();
  for (const b0 of N.beds){ const b = bedDrawn(b0); for (const k of [-.45, 0, .45]) lies.set(Math.floor(b.cy + b.dy*k*2)*W + Math.floor(b.cx + b.dx*k*2), b0); }
  const mine = h => N.beds[N.bedOf[h.id]], L = ease.filter(h => mine(h)).sort((a, b) => Math.hypot(mine(a).cx - N.x, mine(a).cy - N.y) - Math.hypot(mine(b).cx - N.x, mine(b).cy - N.y));
  for (const h of L){ const bed = bedDrawn(mine(h)); let b = null, bs = -1e9;
    for (const [x, y, r] of within(run, h, cells, 4.6)){ const o = lies.get(Math.floor(y)*W + Math.floor(x)), f = Math.hypot(x - N.x, y - N.y); if (f < 1.15) continue; let g = 99; for (const q of taken) g = Math.min(g, gapOf(q, x, y));
      const s = -(g < PLACE.apart ? (PLACE.apart - g)*3 : 0) - Math.abs(f - 2)*9 - Math.hypot(x - bed.cx, y - bed.cy)*6 - (o ? o === mine(h) ? 0 : 50 : 0) - r - veiled(VL, x, y) - (inDoorway(run.d, x, y) ? 50 : 0); if (s > bs){ bs = s; b = [x, y]; } }
    if (b){ taken.push(b); out.set(h, {at: b, role: 'camp', key: N.n, face: turn(b[0], b[1], fire)}); } }
  return out; }
