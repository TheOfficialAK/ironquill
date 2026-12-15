/* The Guild Tourney's ground at Highmoor, as the eye sees it (the owner, 15 Dec: "no 2D like some previews ive seen
   before, if there is a jousting it should be all in the same instance design as a map or camp would"). The ground itself
   (the ring, the lists, the stands, the King's stand, the herald's box, the pavilions, the butts, the stalls, the horse
   lines, the walks and the trees) is laid by the sim's builder (sim/arenamap.js) through the World Builder's placer, in the
   same 3D props as every town and camp; this file draws what lives on it, every frame, through the world view's own stage
   (view/world.js run.stage, depth-sorted with everyone else):
   - the ring's barrier: painted boards between timber posts along the true oval, baked once a segment and kept;
   - every guild's banner on a tall pole round the ring's far arc and pennants on the pavilions, stirring in the wind;
   - the crowd standing round the ring, along the lists and the archery range, each in their own time: shifting, turning,
     waving, talking, and on their feet cheering when a blow lands or a lance breaks; folk standing up on the grandstands;
   - vendors with their trays walking the row of stalls, squires between the pavilions and the ring, grooms leading horses
     to the lists, guards at the ring's gates, children running (real walking figures, the rig's own);
   - the joust: two barded destriers in their guilds' colours (view/propart.js destrierArt) charging down the tilt, the
     riders in their own gear with their lances couched, lances breaking, and the rider the sim beat thrown from the saddle;
   - the archery: the field's best at the line loosing at the butts; the melee: the field's best in the ring, yielding in
     the order the sim ranked them;
   - the crowning: the champions before the King's stand with their sashes, the cup raised, confetti over them and the
     whole ground on its feet.
   The pavilions and the banner poles are hung in each guild's own colours and arms (view/bannerart.js). The lanterns on
   the stalls and the King's stand light at dusk. View only: what happens was settled by the sim before (sim/tourney.js,
   sim/tourneyevents.js) and is only shown here; nothing here touches the guild. */
import { destrierArt } from './propart.js';
import { liveryCloth, guildPole } from './bannerart.js';
import { figureStill } from './rig.js';
import { heroLayers } from './world.js';
import { guildCols, heraldryOf } from '../sim/livery.js';
import { HERALDRY_EMS } from '../sim/heraldry.js';
import { hashSeed } from '../sim/rng.js';
import { ovalXY, GROUND } from '../sim/arenamap.js';

export const TGROUND = {on: true, rail: .9, rows: 3, rowGap: .85, step: .78, gates: 2.6, nearFill: .55, wind: .5, cheer: 1.6, crowdMax: 320,
  joust: {lead: 2.6, pass: 7, couch: .8, run: 3.2, reach: 3.1, fall: .7, lie: 3, rise: 1.6}, archery: {lead: 2.2, ends: 3, shot: 2.4, flight: .62}, melee: {lead: 2.5, bout: 5},
  confetti: 90, cupAt: 2.4};
const TW = 16, TH = 8;
const LOOKS = ['tf_man_a', 'tf_man_b', 'tf_man_c', 'tf_man_d', 'tf_woman_a', 'tf_woman_b', 'tf_woman_c', 'tf_woman_d', 'tf_merchant', 'tf_noble_m', 'tf_noble_f', 'tf_farmer', 'tf_elder', 'tf_child_a', 'tf_child_b', 'tf_scholar', 'tf_wench'];
const mk = (w, h) => { const c = (typeof document !== 'undefined' && document.createElement) ? document.createElement('canvas') : new OffscreenCanvas(w, h); c.width = w; c.height = h; return c; };      // (drawlint: called only by the bakes below, each kept in its cache)
const h01 = (...a) => (hashSeed('tground', ...a) % 10000)/10000;
const scr = (x, y) => [(x - y)*TW, (x + y)*TH];

/* ---------------------------------------------------------------- the guilds on the ground: whose pavilion is whose */
/* the field's guilds by pavilion: slot 0 the «G»'s, then the field of the tourney now or last (else the realm's guilds),
   each {name, cols: [field, charge], em} */
export function groundGuilds(G){ const out = [{name: 'the «G»', cols: guildCols(G).slice(0, 2), design: heraldryOf(G), us: true}];
  const R = (G && G.realm) || {}, C = (R.tourney && R.tourney.cur) || null, rv = (R.rivals && R.rivals.list) || [];
  const src = C && C.field && C.field.length ? C.field.map(e => ({e, q: rv.find(q => q.id === e.id)})) : rv.filter(q => q.alive && !q.cult).map(q => ({e: {name: q.name, cols: (q.banner || {}).cols}, q}));
  for (const {e, q} of src){ if (out.length >= GROUND.tents.length) break; const cols = (e.cols || []).slice(0, 2); if (!cols[0]) cols[0] = '#8a8a8a'; if (!cols[1]) cols[1] = '#e8dcb8';
    const ch = q && q.banner && q.banner.charge, em = HERALDRY_EMS.includes(ch) ? ch : 'none'; out.push({name: e.name, cols, design: {div: 'plain', em}}); }
  return out; }
/* the ground's pavilions and banner poles hung in their guilds' colours (buildings as main.js sceneFrame makes them, with
   their type and the placed thing as ref); done once a guild's colours change, the pictures kept by bannerart's memo */
export function groundDress(buildings, d, G){ const gd = d && d.ground; if (!gd) return buildings; const GG = groundGuilds(G);
  const slotAt = (x, y) => { const t = gd.tents.find(q => (q.x === x && q.y === y) || (q.pole && Math.floor(q.pole[0]) === x && Math.floor(q.pole[1]) === y)); return t ? t.slot : -1; };
  for (const b of buildings){ if (b.type !== 'pavilion' && b.type !== 'bannerpole') continue; const s = slotAt(b.x, b.y), q = GG[s]; if (!q) continue;
    b.B = b.type === 'pavilion' ? liveryCloth(b.B, q.cols) : guildPole(b.B, q.design, q.cols); }
  return buildings; }

/* ---------------------------------------------------------------- the ring's barrier, baked a segment at a time */
const RAIL = new WeakMap();
const PANEL = [['#9a6ab8', '#7a4a98', '#5a3274', '#3a1e50'], ['#f0e2b8', '#d8c494', '#b09c70', '#7a6a48'], ['#f2d266', '#d8a83a', '#a87a24', '#6e4c14']];      // (purple, cream and gold: the King's colours on his barrier)
const WOOD = ['#a87c50', '#86603a', '#664628', '#3e2a18'];
function railOf(d){ let R = RAIL.get(d); if (R) return R; const o = d.ring, N = 84, segs = [], Ar = o.A + TGROUND.rail, Br = o.B + TGROUND.rail;
  for (let k = 0; k < N; k++){ const a0 = k/N*Math.PI*2, a1 = (k + 1)/N*Math.PI*2, am = (a0 + a1)/2, um = Ar*Math.cos(am), vm = Br*Math.sin(am);
    if (Math.abs(vm) < TGROUND.gates && Math.abs(um) > o.A*.7) continue;      // the two gates
    const p0 = ovalXY(o, Ar*Math.cos(a0), Br*Math.sin(a0)), p1 = ovalXY(o, Ar*Math.cos(a1), Br*Math.sin(a1)), pm = ovalXY(o, um, vm);
    const gate0 = Math.abs(Br*Math.sin(a0 - (a1 - a0))) < TGROUND.gates && Math.abs(Ar*Math.cos(a0)) > o.A*.7, gate1 = Math.abs(Br*Math.sin(a1 + (a1 - a0)/2)) < TGROUND.gates && Math.abs(Ar*Math.cos(a1)) > o.A*.7;
    segs.push({x: pm[0], y: pm[1], p0, p1, k, post1: gate1, post0: true || gate0, cv: null}); }
  R = {segs}; RAIL.set(d, R); return R; }
/* one segment's picture: the painted board between two rails, its posts, a soft shadow at its foot; lit by which way its
   face turns to the light (upper left) */
function bakeSeg(s){ if (s.cv) return s; const [ax, ay] = scr(s.x, s.y), q0 = scr(s.p0[0], s.p0[1]).map((v, i) => v - [ax, ay][i]), q1 = scr(s.p1[0], s.p1[1]).map((v, i) => v - [ax, ay][i]);
  const H = 15, X0 = Math.floor(Math.min(q0[0], q1[0])) - 4, X1 = Math.ceil(Math.max(q0[0], q1[0])) + 6, Y0 = Math.floor(Math.min(q0[1], q1[1])) - H - 3, Y1 = Math.ceil(Math.max(q0[1], q1[1])) + 4;
  const c = s.cv = mk(X1 - X0, Y1 - Y0), g = c.getContext('2d'), P = (p, z) => [p[0] - X0, p[1] - Y0 - z];      // (drawlint: kept on the segment, made once)
  const nx = q1[1] - q0[1], ny = -(q1[0] - q0[0]), nl = Math.hypot(nx, ny) || 1, toCentre = scr(s.x, s.y);      // the face's normal on the screen
  const lit = (-nx/nl*.6 - ny/nl*.8), rp = PANEL[s.k % 3], li = lit > .35 ? 0 : lit > -.1 ? 1 : 2;
  const quad = (a, b, z0, z1, col) => { g.fillStyle = col; g.beginPath(); const A = P(a, z0), B = P(b, z0), C2 = P(b, z1), D = P(a, z1); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.lineTo(C2[0], C2[1]); g.lineTo(D[0], D[1]); g.closePath(); g.fill(); };
  g.globalAlpha = .28; quad([q0[0] + 3, q0[1] + 2], [q1[0] + 3, q1[1] + 2], 0, -1.5, '#141022'); g.globalAlpha = 1;      // its shadow away from the light
  quad(q0, q1, 1, 11, rp[li]); quad(q0, q1, 1, 2.2, rp[3]); quad(q0, q1, 9.8, 11, rp[Math.min(3, li + 1)]);      // the painted board, its foot and its top edge darker
  quad(q0, q1, 11, 13.4, WOOD[li]); quad(q0, q1, 13.4, 14.2, WOOD[Math.max(0, li - 1)]); quad(q0, q1, 2.6, 4, WOOD[li + 1]);      // the top rail and its lit top, the bottom rail
  for (const [p, on] of [[q0, s.post0], [q1, s.post1]]){ if (!on) continue; const [x, y] = P(p, 0); g.fillStyle = WOOD[3]; g.fillRect(Math.round(x) - 2, Math.round(y) - 16, 4, 17); g.fillStyle = WOOD[li]; g.fillRect(Math.round(x) - 1, Math.round(y) - 15, 2, 15); g.fillStyle = WOOD[0]; g.fillRect(Math.round(x) - 1, Math.round(y) - 16, 2, 1); }
  s.ox = X0; s.oy = Y0; return s; }

/* ---------------------------------------------------------------- the crowd's places, worked out once a ground */
const PLACES = new WeakMap();
function placesOf(d){ let Pl = PLACES.get(d); if (Pl) return Pl; const o = d.ring, gd = d.ground, W = d.W, foot = new Uint8Array(d.W*d.H), out = [], stands = [];
  for (const q of d.objs) for (let y = q.y - (q.type === 'pavilion' ? 0 : 0); y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (x >= 0 && y >= 0 && x < W && y < d.H) foot[y*W + x] = 1;
  const free = (x, y) => x > 0 && y > 0 && x < W && y < d.H && !foot[Math.floor(y)*W + Math.floor(x)];
  const add = (x, y, area, k) => { if (!free(x, y) || out.length >= TGROUND.crowdMax) return; const h = hashSeed('tgc', k);
    out.push({x, y, area, look: LOOKS[h % LOOKS.length], ph: (h >>> 8) % 997/997*40, flip: !!((h >>> 4) & 1), facing: 0, k}); };
  // round the ring, in rows behind the barrier (thinner on the near side, where they would stand between the eye and the sand)
  for (let r = 0; r < TGROUND.rows; r++){ const Ar = o.A + TGROUND.rail + .85 + r*TGROUND.rowGap, Br = o.B + TGROUND.rail + .85 + r*TGROUND.rowGap, per = Math.PI*(3*(Ar + Br) - Math.sqrt((3*Ar + Br)*(Ar + 3*Br))), n = Math.floor(per/TGROUND.step);
    for (let k = 0; k < n; k++){ const a = (k + (r % 2)*.5 + h01('rj', r, k)*.4)/n*Math.PI*2, u = Ar*Math.cos(a), v = Br*Math.sin(a); if (Math.abs(v) < TGROUND.gates + .6 && Math.abs(u) > o.A*.7) continue;
      if (v > 0 && h01('near', r, k) > (r ? TGROUND.nearFill*.6 : TGROUND.nearFill)) continue; if (v < 0 && h01('far', r, k) > .86) continue;
      const [x, y] = ovalXY(o, u, v); add(x, y, 'ring', 'r' + r + ':' + k); } }
  // along the lists' palings, outside them, and before the far stands
  { const L = gd.lists; for (let x = L.x0 - 1; x <= L.x1 + 1; x += .7){ if (Math.abs(x - L.lx) > 1.8) { if (h01('ln', x) < .8) add(x + .2, L.ly + 6.2 + h01('lny', x)*.5, 'lists', 'ln' + x); if (h01('ln2', x) < .4) add(x + .5, L.ly + 7.1, 'lists', 'ln2' + x); }
      if (h01('lf', x) < .7) add(x + .3, L.ly - 6.1, 'lists', 'lf' + x); } }
  // along the archery range's near paling, and a few by its line
  { const A = gd.range; for (let x = A.x0; x <= A.x1; x += .8) if (h01('ra', x) < .55) add(x + .3, A.ay + 6.1 + h01('ray', x)*.6, 'range', 'ra' + x); }
  // the folk up on the grandstands who rise to their feet (the seats as the grandstand's model has them, view/propart.js)
  const T = [[2.11, 7], [1.51, 13], [.91, 19], [.36, 25]];
  for (const S of gd.stands){ const rot = S.rot & 3, area = S.k; T.forEach(([yc, z], t) => { for (let k = 0; k < 8; k++){ const x = .42 + k*.59 + (t % 2)*.12; if (x > 4.7) continue; if (h01('st', S.x, S.y, t, k) < .45) continue;
      const [px, py] = rot === 1 ? [yc, 5 - x] : [x, yc]; stands.push({x: S.x + px, y: S.y + py, z: z + 1, area, look: LOOKS[hashSeed('tgs', S.x, t, k) % LOOKS.length], ph: h01('sp', S.x, t, k)*30, flip: !!(k & 1), k: 's' + S.x + t + k}); } }); }
  // the guilds' banners round the ring's far arc, between the crowd's rows
  const banners = []; for (let i = 0; i < GROUND.tents.length; i++){ const a = Math.PI*(1.12 + i*.108), [x, y] = ovalXY(o, (o.A + TGROUND.rail + 3.6)*Math.cos(a), (o.B + TGROUND.rail + 3.6)*Math.sin(a)); banners.push({x, y, slot: i}); }
  Pl = {crowd: out, stands, banners}; PLACES.set(d, Pl); return Pl; }

/* ---------------------------------------------------------------- small drawing helpers (all constant colours) */
const SKIN = '#e0b08a', SLEEVE = '#5a4a6a';
const hand = (g, x, y) => { g.fillStyle = SLEEVE; g.fillRect(x, y + 2, 2, 3); g.fillStyle = SKIN; g.fillRect(x, y, 2, 2); };
/* a figure of the crowd at (x, y) on the screen: its idle life by its own clock, on its feet cheering when the moment
   calls (hype 0..1) */
function drawFolk(g, q, x, y, now, hype, spr){ const t = now + q.ph, beat = Math.floor(t/5.3), act = hashSeed('tga', q.k, beat) % 7, f = (t % 5.3)/5.3;
  const cheer = hype > 0 && h01('ch', q.k, Math.floor(now*.5)) < .35 + hype*.6;
  let dy = 0, flip = q.flip !== (act === 2 && f > .3 && f < .8);      // (turning to look the other way a while)
  if (cheer) dy = -Math.round(Math.abs(Math.sin(t*6.5))*3); else if (act === 4) dy = -Math.round(Math.abs(Math.sin(t*3))*1); else if (act === 5 && f < .4) dy = Math.round(Math.sin(f*40));
  const X = Math.round(x), Y = Math.round(y + dy); spr(g, q.look, X, Y + 6, flip);
  if (cheer){ const up = Math.round(Math.abs(Math.sin(t*6))*2); hand(g, X - 7, Y - 24 - up); hand(g, X + 5, Y - 24 - up); }
  else if (act === 1 && f < .5){ const sw = Math.round(Math.sin(t*9)*2); hand(g, X + (flip ? -8 : 6) + sw, Y - 24); }      // a wave
  else if (act === 3 && f < .6) hand(g, X + (flip ? -8 : 6), Y - 17); }      // pointing at something
/* a pennant flying from a pole's head at (x, y): a tapering cloth stirring in the wind */
function pennant(g, x, y, now, cols, wind, ph, len){ const L = len || 9, w = .5 + wind; g.fillStyle = cols[0]; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 4);
  for (let i = 1; i <= 4; i++) g.lineTo(x + L*i/4*w, y + 4 - i*.8 + Math.sin(now*(4 + wind*5) + ph + i)*1.4*i/4); g.lineTo(x + L*w, y + 1.5 + Math.sin(now*(4 + wind*5) + ph + 4)*1.4);
  for (let i = 3; i >= 1; i--) g.lineTo(x + L*i/4*w, y + i*.2 + Math.sin(now*(4 + wind*5) + ph + i)*1.4*i/4); g.closePath(); g.fill();
  g.fillStyle = cols[1]; g.fillRect(Math.round(x), Math.round(y + 1), 2, 2); }
/* a guild's banner hanging from a crossbar on a tall pole, its cloth in strips that stir one after another */
const BAN = {pole: 46, w: 10, h: 18};
function banner(g, x, y, now, cols, wind, ph){ const X = Math.round(x), Y = Math.round(y), P = BAN.pole;
  g.fillStyle = WOOD[3]; g.fillRect(X - 1, Y - P - 2, 3, P + 2); g.fillStyle = WOOD[1]; g.fillRect(X, Y - P - 1, 1, P); g.fillStyle = PANEL[2][1]; g.fillRect(X - 1, Y - P - 4, 3, 3);
  g.fillStyle = WOOD[2]; g.fillRect(X - 6, Y - P + 1, 13, 2);
  for (let i = 0; i < 5; i++){ const sw = Math.round(Math.sin(now*(2 + wind*4) + ph + i*.9)*(.6 + wind*1.6)), dark = (i + Math.floor(now*(2 + wind*4) + ph)) % 2;
    g.fillStyle = dark ? shade(cols[0]) : cols[0]; g.fillRect(X - 5 + i*2 + sw*0, Y - P + 3, 2, BAN.h + (i % 2) + sw);
    g.fillStyle = cols[1]; if (i === 2) g.fillRect(X - 5 + i*2, Y - P + 7, 2, 7); if (i === 1 || i === 3) g.fillRect(X - 5 + i*2, Y - P + 9, 2, 3); }
  g.fillStyle = cols[1]; g.fillRect(X - 5, Y - P + 3, 10, 1); }
const SH = new Map(); const shade = c => { let s = SH.get(c); if (s) return s; const v = parseInt(String(c).slice(1), 16) || 0, r = (v >> 16) & 255, gg = (v >> 8) & 255, b = v & 255;
  s = '#' + [r*.78, gg*.74, b*.86].map(q => Math.round(q).toString(16).padStart(2, '0')).join(''); SH.set(c, s); return s; };

/* ---------------------------------------------------------------- the people who walk the ground (the rig draws them) */
const unitOf = (id, name, layers, extra) => Object.assign({id, name, layers, extra: true, follower: true, alive: true, downed: false, hp: 1, maxHp: 1, anim: {walk: 0, work: null, atk: 0, hit: 0, cast: 0}, facing: 1, x: 0, y: 0, px: 0, py: 0}, extra || {});
/* a loop of waypoints walked at speed, stopping wait seconds at each: where along it at time t */
function alongLoop(P, t, speed, wait){ const seg = []; let T = 0; for (let i = 0; i < P.length; i++){ const a = P[i], b = P[(i + 1) % P.length], d = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push({a, b, d, t0: T, w: wait}); T += d/speed + wait; }
  let r = ((t % T) + T) % T; for (const s of seg){ if (r < s.w) return {x: s.a[0], y: s.a[1], still: true, i: seg.indexOf(s)}; r -= s.w; const L = s.d/speed; if (r < L){ const k = r/L; return {x: s.a[0] + (s.b[0] - s.a[0])*k, y: s.a[1] + (s.b[1] - s.a[1])*k, still: false, dx: s.b[0] - s.a[0]}; } r -= L; }
  return {x: P[0][0], y: P[0][1], still: true}; }
const WALKERS = new WeakMap();
function walkersOf(d){ let Wk = WALKERS.get(d); if (Wk) return Wk; const o = d.ring, gd = d.ground, P = (u, v) => ovalXY(o, u, v), wv = GROUND.walkV, L = gd.lists, list = [];
  // vendors with their trays along the row of stalls
  for (let i = 0; i < 3; i++){ const u0 = -24 + i*18; list.push({u: unitOf('tg_v' + i, 'Vendor', [['tf_merchant', 'tf_wench', 'tf_farmer'][i]]), path: [P(u0, wv - .2), P(u0 + 14, wv + .2)], speed: .9, wait: 4, work: 'talk', tray: true}); }
  // squires between the pavilions and the ring's west gate
  for (let i = 0; i < 2; i++){ const t = gd.tents[1 + i*2] || gd.tents[0]; list.push({u: unitOf('tg_s' + i, 'Squire', ['tf_child_b']), path: [[t.door[0], t.door[1] + 1], P(-(o.A + 3.4), 1.2), P(-(o.A + 4.4), 3)], speed: 1.4, wait: 3, work: 'look'}); }
  // a groom leading a horse from the horse line to the lists and back
  { const h = gd.horses[1] || gd.horses[0]; list.push({u: unitOf('tg_g0', 'Groom', ['tf_farmer']), path: [[h[0], h[1] + 1.4], [L.lx + .5, L.ly + 7.6], [L.x0 - 1, L.ly + 7.2]], speed: .8, wait: 5, work: 'look', horse: 8}); }
  // children chasing between the stalls and the ring
  for (let i = 0; i < 2; i++) list.push({u: unitOf('tg_c' + i, 'Child', [i ? 'tf_child_a' : 'tf_child_b']), path: [P(-8 + i*14, wv), P(-4 + i*14, o.B + 4.2), P(-1 + i*14, wv + .6)], speed: 2.1, wait: .6, work: null});
  // guards at the ring's gates, outside them; a guard at the King's stand
  const posts = [[P(-(o.A + 2.6), -2.6), 1], [P(-(o.A + 2.6), 3.2), 1], [P(o.A + 2.6, -2.6), -1], [P(o.A + 2.6, 3.2), -1], [P(-2.6, -(o.B + 4.8)), 1], [P(2.8, -(o.B + 4.8)), -1]];
  posts.forEach(([p, f], i) => list.push({u: unitOf('tg_w' + i, 'Guard', [i % 2 ? 'tf_guard_b' : 'tf_guard'], {facing: f}), path: [p], speed: 1, wait: 99, work: 'look', post: true}));
  Wk = {list}; WALKERS.set(d, Wk); return Wk; }
function moveWalkers(d, now){ const Wk = walkersOf(d), out = [];
  for (const w of Wk.list){ const u = w.u, p = w.post ? {x: w.path[0][0], y: w.path[0][1], still: true} : alongLoop(w.path, now + h01('wph', u.id)*30, w.speed, w.wait);
    u.px = u.x || p.x; u.py = u.y || p.y; const d0 = Math.hypot(p.x - u.px, p.y - u.py); u.x = p.x; u.y = p.y; if (d0 > .001){ u.anim.walk += d0; u.facing = (p.x - u.px) - (p.y - u.py) >= 0 ? 1 : -1; }
    u.anim.work = p.still ? w.work : null; out.push(u); w.at = p; }
  return {units: out, list: Wk.list}; }

/* ---------------------------------------------------------------- a horse and its rider, drawn where they are */
const FIG = new Map();
function riderFig(layers){ const k = layers.join('|'); let f = FIG.get(k); if (f !== undefined) return f; f = null; try { f = figureStill(layers); } catch (e) { f = null; } if (f) FIG.set(k, f); return f; }
/* the destrier at world (x, y) facing dir (0 +x, 2 -x), its stride frame (or standing), coat, livery; its rider (a
   figure, or none), a lance couched or raised, or the rider half out of the saddle (fall 0..1) */
function horseRider(g, S, x, y, o){ const look = (o.still ? 4 : o.frame & 3) | ((o.coat & 3) << 3), A0 = destrierArt(look, o.dir), A = o.cols ? liveryCloth(A0, o.cols) : A0, [X, Y] = S(x, y);
  if (A.sh) g.drawImage(A.sh.cv, Math.round(X - A.shx), Math.round(Y - A.shy)); g.drawImage(A.cv, Math.round(X - A.ax), Math.round(Y - A.ay));
  if (!o.fig) return; const back = o.dir === 2 ? 1 : -1, sx = Math.round(X + back*2), sy = Math.round(Y - 31 - (o.still ? 0 : [1, 2, 1, 0][o.frame & 3]) + 1);
  if (o.fall){ return; }
  g.save(); if (o.dir === 2){ g.translate(sx, 0); g.scale(-1, 1); g.translate(-sx, 0); } g.drawImage(o.fig, 0, 0, 26, 25, sx - 13, sy - 24, 26, 25); g.restore();
  g.fillStyle = '#6e7482'; g.fillRect(sx + (o.dir === 2 ? -3 : 1), sy, 2, 6); g.fillStyle = '#3a2a1a'; g.fillRect(sx + (o.dir === 2 ? -3 : 1), sy + 6, 3, 1); }      // the near leg in the stirrup
/* a lance from the rider's hand (hx, hy on the screen) to its tip, striped in the rider's colours, a vamplate at the grip;
   broken: only its butt left in hand */
function lance(g, hx, hy, tx, ty, cols, broken){ const n = broken ? 3 : 10; for (let i = 0; i < n; i++){ const a = i/10, b = (i + 1)/10, x0 = hx + (tx - hx)*a, y0 = hy + (ty - hy)*a, x1 = hx + (tx - hx)*b, y1 = hy + (ty - hy)*b;
    g.strokeStyle = i % 2 ? cols[0] : cols[1]; g.lineWidth = 2.2 - a*1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
  if (broken){ g.fillStyle = '#e8d8b0'; g.fillRect(Math.round(hx + (tx - hx)*.3) - 1, Math.round(hy + (ty - hy)*.3) - 1, 3, 2); }
  g.fillStyle = '#c0c6d2'; g.beginPath(); g.arc(hx + (tx - hx)*.12, hy + (ty - hy)*.12, 3, 0, Math.PI*2); g.fill(); g.fillStyle = '#6e7482'; g.fillRect(Math.round(hx + (tx - hx)*.12) - 1, Math.round(hy + (ty - hy)*.12) - 1, 2, 2); }
/* splinters of a broken lance flying from the point of the strike, for a little under a second */
function splinters(g, X, Y, age, seed, cols){ if (age < 0 || age > .9) return; for (let i = 0; i < 14; i++){ const a = h01('spl', seed, i)*Math.PI*2, sp = 18 + h01('sps', seed, i)*34, x = X + Math.cos(a)*sp*age, y = Y + Math.sin(a)*sp*age*.6 + 60*age*age - 10*age;
    g.fillStyle = i % 3 === 0 ? cols[0] : i % 3 === 1 ? '#e8d8b0' : cols[1]; g.fillRect(Math.round(x), Math.round(y), i % 2 ? 2 : 3, i % 2 ? 1 : 2); }
  if (age < .15){ g.fillStyle = '#fff8d0'; g.globalAlpha = 1 - age/.15; g.beginPath(); g.arc(X, Y, 6, 0, Math.PI*2); g.fill(); g.globalAlpha = 1; } }

/* ---------------------------------------------------------------- the joust: where everything is at scene time t */
/* J (sim's numbers, view/tourneyclips.js): {passes, won, us: {layers, cols, coat}, foe: {layers, cols, coat}, t0} */
export function joustAt(gd, J, t, mounted){ const L = gd.lists, T = TGROUND.joust, xa = L.x0 + 1.5, xb = L.x1 - 1.5, ys = L.ly + 1.35, yn = L.ly - 1.35, mid = L.lx + .5;
  const out = {us: null, foe: null, strike: null, fallen: null};
  if (!mounted){ out.us = {x: xa, y: ys, dir: 0, still: true, mounted: false}; out.foe = {x: xb, y: yn, dir: 2, still: true, mounted: true, couch: 0}; return out; }
  const r = t - J.t0 - T.lead, N = J.passes;
  if (r < 0){ out.us = {x: xa, y: ys, dir: 0, still: true, mounted: true, couch: 0}; out.foe = {x: xb, y: yn, dir: 2, still: true, mounted: true, couch: 0}; return out; }
  const k = Math.min(N - 1, Math.floor(r/T.pass)), q = r - k*T.pass, last = k === N - 1, west = k % 2 === 0;      // even passes: ours from the west end
  const from = west ? xa : xb, to = west ? xb : xa, ffrom = west ? xb : xa, fto = west ? xa : xb, dirU = west ? 0 : 2, dirF = west ? 2 : 0;
  const run = Math.max(0, Math.min(1, (q - T.couch)/T.run)), ease = run < .15 ? run*run/.3 : run > .85 ? 1 - (1 - run)*(1 - run)/.3 : (run - .075)/.85;
  const ux = from + (to - from)*Math.min(1, ease), fx = ffrom + (fto - ffrom)*Math.min(1, ease), galloping = q > T.couch && run < 1, frame = Math.floor(q*9) & 3;
  const hitT = T.couch + T.run*.5, hit = q >= hitT, broke = h01('brk', J.seed, k), loser = J.won ? 'foe' : 'us';
  out.us = {x: ux, y: ys, dir: dirU, still: !galloping, frame, mounted: true, couch: q > T.couch*.5 ? 1 : 0, broken: hit && (last ? J.won : broke < .6)};
  out.foe = {x: fx, y: yn, dir: dirF, still: !galloping, frame: (frame + 2) & 3, mounted: true, couch: q > T.couch*.5 ? 1 : 0, broken: hit && (last ? !J.won : broke > .4)};
  if (q >= hitT - .02) out.strike = {x: mid, y: L.ly, age: q - hitT, k, last};
  if (r >= N*T.pass){ const e = r - N*T.pass; out.us.still = out.foe.still = true; out.us.x = to; out.foe.x = fto; out.after = e; }
  if (last && hit){ const who = out[loser], a = q - hitT, side = loser === 'us' ? ys + 1.6 : yn - 1.6, fx0 = mid + (loser === 'us' ? -1 : 1)*(west ? -1 : 1)*.4;
    who.mounted = false; who.rider = {fall: Math.min(1, a/T.fall), x: fx0, y: side, age: a}; out.fallen = loser; }
  return out; }

/* for the checks (tools/police/oval404.mjs): what the ground keeps for its life, by kind */
export function groundReport(d){ if (!d || !d.ground || !d.ring) return null; const Pl = placesOf(d), R = railOf(d), area = {};
  for (const q of Pl.crowd) area[q.area] = (area[q.area] || 0) + 1;
  return {crowd: Pl.crowd.length, stands: Pl.stands.length, banners: Pl.banners.length, segs: R.segs.length, area, places: Pl.crowd.map(q => [q.x, q.y]), walkers: walkersOf(d).list.length}; }

/* ---------------------------------------------------------------- this frame's life on the ground */
/* sr: the scene's run; G: the guild; now: the view's clock (s); sky: the frame's sky. Returns {stage, extras, hide, cam,
   lights}; null when the scene is not on the tourney ground */
export function groundLife(sr, G, now, sky){ const d = sr && sr.d; if (!TGROUND.on || !d || !d.ground || !d.ring) return null;
  const gd = d.ground, Pl = placesOf(d), R = railOf(d), GG = groundGuilds(G), wind = Math.max(.15, Math.min(1, (sky && sky.wind != null ? sky.wind : TGROUND.wind))), stage = [], lights = [];
  const sid = sr.scene && sr.scene.id, V = (sr.scene && sr.scene.vars) || {}, t = sr.t || 0;
  // the moment's pitch: a blow landing in the ring, a lance breaking, an arrow in the gold, the crowning
  const st = sr._tg || (sr._tg = {hype: {ring: 0, lists: 0, range: 0}, last: now});
  const dt = Math.max(0, Math.min(.25, now - st.last)); st.last = now; for (const k in st.hype) st.hype[k] = Math.max(0, st.hype[k] - dt/TGROUND.cheer);
  if (sr.inFight && [...sr.heroes, ...sr.foes].some(u => u.anim && u.anim.hit > 0)) st.hype.ring = 1;
  if (sr.inFight) st.hype.ring = Math.max(st.hype.ring, .12);
  // the barrier
  for (const s of R.segs){ bakeSeg(s); stage.push({x: s.x, y: s.y, dk: .05, draw: (g, x, y) => g.drawImage(s.cv, Math.round(x + s.ox), Math.round(y + s.oy))}); }
  // the guilds' banners round the far arc; pennants on the pavilions and the poles
  for (const b of Pl.banners){ const q = GG[b.slot]; if (!q) continue; stage.push({x: b.x, y: b.y, dk: 0, draw: (g, x, y, nw) => banner(g, x, y, nw, q.cols, wind, b.slot*1.7)}); }
  for (const tn of gd.tents){ const q = GG[tn.slot] || GG[0]; stage.push({x: tn.x + 2.5, y: tn.y + 2.5, dk: .1, draw: (g, x, y, nw) => pennant(g, x + 1, y - 88, nw, q.cols, wind, tn.slot, 8)}); }
  // the crowd
  const crown = sid === 'tourneycrown', joust = sid === 'tourneyjoust' && V.joust, arch = sid === 'tourneyarchery' && V.arch, melee = sid === 'tourneymelee' && V.melee;
  if (crown) st.hype.ring = 1;
  for (const q of Pl.crowd){ stage.push({x: q.x, y: q.y, dk: 0, draw: (g, x, y, nw, H) => drawFolk(g, q, x, y, nw, st.hype[q.area] || 0, H.spr)}); }
  for (const q of Pl.stands){ stage.push({x: q.x, y: q.y, dk: 1.2, draw: (g, x, y, nw, H) => { const hy = q.area === 'lists' ? st.hype.lists : st.hype.ring; if (hy < .3 || h01('su', q.k, Math.floor(nw*.4)) > hy*.7) return; drawFolk(g, q, x, y - q.z, nw, hy, H.spr); }}); }
  // the walkers: vendors, squires, a groom and his horse, children, the guards
  const WK = moveWalkers(d, now), extras = WK.units.slice();
  for (const w of WK.list){ if (w.tray){ const u = w.u; stage.push({x: u.x, y: u.y, dk: .2, draw: (g, x, y) => { g.fillStyle = '#86603a'; g.fillRect(Math.round(x) - 5, Math.round(y) - 16, 10, 2); g.fillStyle = '#e8b04a'; g.fillRect(Math.round(x) - 4, Math.round(y) - 18, 3, 2); g.fillStyle = '#c84a3a'; g.fillRect(Math.round(x) + 1, Math.round(y) - 18, 3, 2); }}); }
    if (w.horse != null){ const u = w.u, hx = u.x - (u.facing > 0 ? 1.1 : -1.1)*.7, hy = u.y - (u.facing > 0 ? -1.1 : 1.1)*.7*0 + .3, moving = !w.at.still;
      stage.push({x: hx, y: hy, dk: 0, draw: (g, x, y, nw, H) => horseRider(g, H.S, hx, hy, {dir: u.facing > 0 ? 0 : 2, still: !moving, frame: 0, coat: (w.horse >> 3) & 3, cols: null})}); } }
  // the horses waiting at the lines, at their ease
  gd.horses.forEach((p, i) => { if (i === 1) return; stage.push({x: p[0], y: p[1] + .3, dk: 0, draw: (g, x, y, nw, H) => horseRider(g, H.S, p[0], p[1] + .3, {dir: i % 2 ? 2 : 0, still: true, coat: i + 1, cols: GG[(i*3) % GG.length].cols})}); });
  const hide = new Set(); let cam = null;
  // ---- the joust
  if (joust){ const J = V.joust, me = sr.heroes[0], mounted = t >= J.tm + .6; if (me && mounted) hide.add(me.id);
    const P = joustAt(gd, J, t, mounted), L = gd.lists, usFig = riderFig(J.us.layers), foeFig = riderFig(J.foe.layers);
    for (const [k, R0, side] of [['us', P.us, 1], ['foe', P.foe, -1]]){ const S0 = J[k], fig = k === 'us' ? usFig : foeFig; if (!R0) continue;
      stage.push({x: R0.x, y: R0.y, dk: 0, draw: (g, x, y, nw, H) => { horseRider(g, H.S, R0.x, R0.y, {dir: R0.dir, still: R0.still, frame: R0.frame, coat: S0.coat, cols: S0.cols, fig: R0.mounted ? fig : null});
        if (!R0.mounted) return; const [X, Y] = H.S(R0.x, R0.y), f = R0.dir === 0 ? 1 : -1, hx = X + f*4, hy = Y - 22;
        const across = side*.95, len = TGROUND.joust.reach, tipW = [R0.x + f*len, R0.y - across], [TX, TY] = H.S(tipW[0], tipW[1]), tz = R0.couch ? 26 : 50, raise = R0.couch ? 0 : 1;
        lance(g, hx, hy, raise ? hx + f*6 : TX, raise ? hy - 30 : TY - tz, S0.cols, R0.broken); }});
      if (R0.rider){ const rd = R0.rider; stage.push({x: rd.x, y: rd.y, dk: .3, draw: (g, x, y, nw, H) => { if (!fig) return; const [X, Y] = H.S(rd.x, rd.y), a = rd.fall, z = Math.sin(a*Math.PI)*14 + (1 - a)*22;
          g.save(); g.translate(Math.round(X), Math.round(Y - z)); const lying = rd.age > TGROUND.joust.fall && rd.age < TGROUND.joust.fall + TGROUND.joust.lie, rising = rd.age >= TGROUND.joust.fall + TGROUND.joust.lie;
          if (!rising) g.rotate((R0.dir === 0 ? -1 : 1)*Math.PI/2*Math.min(1, a*1.2)); const k2 = rising ? Math.min(1, (rd.age - TGROUND.joust.fall - TGROUND.joust.lie)/TGROUND.joust.rise) : 1;
          if (rising) g.scale(1, .6 + .4*k2); g.drawImage(fig, -13, -34); g.restore(); if (lying && h01('dust', Math.floor(rd.age*6)) < .5){ g.fillStyle = '#c8b48a'; g.globalAlpha = .5; g.fillRect(Math.round(X) - 8, Math.round(Y) - 3, 16, 3); g.globalAlpha = 1; } }}); } }
    if (P.strike){ const [sx, sy] = [P.strike.x, P.strike.y]; stage.push({x: sx, y: sy, dk: 2, draw: (g, x, y) => splinters(g, x, y - 30, P.strike.age, P.strike.k + (J.seed || 0), J.us.cols)});
      if (P.strike.age >= 0 && P.strike.age < .1) st.hype.lists = 1; }
    st.hype.lists = Math.max(st.hype.lists, P.after != null && P.after < 6 ? .8 : .15);
    cam = mounted ? [(P.us.x + P.foe.x)/2, L.ly + 1] : null; }
  // ---- the archery: the field's best at the line, loosing at the butts
  if (arch){ const A = arch, gr = gd.range, T = TGROUND.archery, t0 = A.t0, me = sr.heroes[0];
    A.lanes.forEach((ln, i) => { const lx = gr.line + .2, ly = gr.ay - 2.5 + i*2, butt = gd.butts[i] || gd.butts[0];
      if (!ln.us){ const u = ln.u || (ln.u = unitOf('tg_a' + i, ln.name, ln.layers)); u.px = u.x || lx; u.py = u.y || ly; u.x = lx; u.y = ly; u.facing = 1; u.anim.work = null; extras.push(u); } else if (me && t >= t0) { ln.u = me; me.facing = 1; }
      if (t < t0) return; for (let s = 0; s < T.ends*3; s++){ const ts = t0 + T.lead + s*T.shot + i*.37, a = t - ts; if (a < 0) continue; const sc = ln.shots[s] || 0, [bx, by] = [butt[0] + .2, butt[1]];
        if (a < .25 && ln.u) ln.u.anim.atk = .25 - a; const jx = (h01('ax', i, s) - .5)*(1 - sc)*.5, jy = (h01('ay', i, s) - .5)*(1 - sc)*12;
        if (a < T.flight){ const k = a/T.flight; stage.push({x: lx + (bx - lx)*k, y: ly + (by - ly)*k, dk: 2, draw: (g, x, y) => { const z = 20 + Math.sin(k*Math.PI)*16 - k*4; if (ln.bolt){ g.fillStyle = ln.bolt; g.beginPath(); g.arc(x, y - z, 2.5, 0, Math.PI*2); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y - z), 1, 1); return; } g.strokeStyle = '#5a4630'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 4, y - z + 1); g.lineTo(x + 3, y - z - 1); g.stroke(); g.fillStyle = '#f0f0f0'; g.fillRect(Math.round(x - 5), Math.round(y - z), 2, 2); }}); }
        else if (!ln.bolt) stage.push({x: bx - .05, y: by + .02, dk: 1.4, draw: (g, x, y) => { g.strokeStyle = '#5a4630'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(x + jx*16) - 4, Math.round(y - 16 + jy) + 1); g.lineTo(Math.round(x + jx*16), Math.round(y - 16 + jy)); g.stroke(); g.fillStyle = '#f0f0f0'; g.fillRect(Math.round(x + jx*16) - 5, Math.round(y - 16 + jy), 2, 2); }});
        if (a >= T.flight && a < T.flight + .2 && sc > .9) st.hype.range = 1; } });
    st.hype.range = Math.max(st.hype.range, .1); cam = [gr.ax - 1, gr.ay + 2]; }
  // ---- the melee: the field's best in the ring, yielding in the order the sim ranked them
  if (melee){ const M = melee, t0 = M.t0, o = d.ring, me = sr.heroes[0];
    if (me && t >= t0 + TGROUND.melee.lead && me.anim.work !== 'kneel'){ if (Math.sin((t - t0)*3.3) > .9) me.anim.atk = .2; me.facing = Math.sin((t - t0)*.7) > 0 ? 1 : -1; }      // (ours trading blows in the middle until they yield, the beat's kneel)
    M.others.forEach((m, i) => { const u = m.u || (m.u = unitOf('tg_m' + i, m.name, m.layers)), a = (i + .5)/M.others.length*Math.PI*2, ring = 3.2, [hx, hy] = ovalXY(o, ring*Math.cos(a)*1.5, ring*Math.sin(a));
      const r = t - t0 - TGROUND.melee.lead, out = m.outAt != null && r >= m.outAt, sp = r >= 0 && !out ? Math.sin(r*2.2 + i*1.3) : 0;
      u.px = u.x || hx; u.py = u.y || hy; u.x = hx + sp*.6*Math.cos(a + 1.6); u.y = hy + sp*.6*Math.sin(a + 1.6); u.facing = Math.cos(a) > 0 ? -1 : 1; u.anim.work = out ? 'kneel' : null;
      if (r >= 0 && !out && Math.sin(r*3.1 + i) > .93) u.anim.atk = .2; if (r >= 0 && !out && Math.sin(r*2.7 + i*2) > .95){ u.anim.hit = .15; st.hype.ring = 1; } extras.push(u); });
    st.hype.ring = Math.max(st.hype.ring, .3); }
  // ---- the crowning: sashes on the champions, the cup raised, confetti over them, the ground on its feet
  if (crown){ const C0 = V.crown || {}, here = sr.heroes.filter(h => !h.downed), at = t >= (C0.t0 || 0) ? C0.t0 || 0 : null, cols = C0.cols || GG[0].cols;
    for (const h of here){ stage.push({x: h.x, y: h.y, dk: .45, draw: (g, x, y) => { if (at == null) return; g.strokeStyle = cols[1]; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.round(x) - 5, Math.round(y) - 23); g.lineTo(Math.round(x) + 4, Math.round(y) - 12); g.stroke();
      g.strokeStyle = cols[0]; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(x) - 5, Math.round(y) - 22); g.lineTo(Math.round(x) + 4, Math.round(y) - 11); g.stroke(); }}); }
    const lead = here[0]; if (lead && C0.cup && t >= C0.cup) stage.push({x: lead.x, y: lead.y, dk: .5, draw: (g, x, y, nw) => { const X = Math.round(x), Y = Math.round(y - 40 - Math.abs(Math.sin(nw*3))*2);
      g.fillStyle = '#6e4c14'; g.fillRect(X - 4, Y - 1, 9, 8); g.fillStyle = '#f2d266'; g.fillRect(X - 3, Y, 7, 5); g.fillStyle = '#fff2a8'; g.fillRect(X - 2, Y + 1, 2, 3); g.fillStyle = '#d8a83a'; g.fillRect(X, Y + 5, 1, 3); g.fillRect(X - 2, Y + 8, 5, 1);
      g.fillStyle = '#a87a24'; g.fillRect(X - 6, Y + 1, 2, 3); g.fillRect(X + 5, Y + 1, 2, 3); }});
    if (at != null && lead){ const cx = lead.x, cy = lead.y, age = t - at; stage.push({x: cx + 2, y: cy + 2, dk: 6, draw: (g, x, y, nw) => { const CC = [cols[0], cols[1], '#f2d266', '#ffffff', '#c84a3a', '#5a8ad8'];
      for (let i = 0; i < TGROUND.confetti; i++){ const fx = (h01('cf', i) - .5)*260, sp = 18 + h01('cfs', i)*22, fall = ((age*sp + h01('cfo', i)*180) % 190) - 150, sw = Math.sin(nw*3 + i)*5;
        g.fillStyle = CC[i % CC.length]; g.fillRect(Math.round(x - 32 + fx + sw), Math.round(y - 30 + fall), (i + Math.floor(nw*6)) % 3 ? 2 : 1, 2); } }}); } }
  // the lanterns on the stalls and the King's stand, the torches at the herald's box (lit at dusk: the world view lights
  // them only when the light is low)
  for (const s of gd.stalls) lights.push({x: s.x + 1, y: s.y + .5, z: 22, r: 46, c: '#ffcf7a', a: .55, flick: 1});
  if (gd.king) lights.push({x: gd.king.x + 3, y: gd.king.y + 3.4, z: 30, r: 70, c: '#ffd890', a: .6, flick: 1});
  if (gd.herald) lights.push({x: gd.herald.x + 1.5, y: gd.herald.y + 2, z: 30, r: 40, c: '#ffcf7a', a: .5, flick: 1});
  return {stage, extras, hide, cam, lights}; }

/* ---------------------------------------------------------------- the tourney sheet's picture of the ground */
/* the ground as the sheet shows it (view/tourneysheet.js, main.js groundPic): the world view's own frame of this ground, kept
   once its ground is baked (a bout of ours live plays as fought) */
export const THUMB = {cam: [4, 6]};      // the sheet's picture framed on the King's stand and the ring's north rail (cells from the stand's corner)
/* a scene's frame on the ground (main.js sceneFrame): the pavilions and poles in their guilds' colours, the life added to
   the stage and the lights, the walkers and the field's entrants added to the people, our rider hidden while mounted (the
   horse and rider are drawn whole by the stage), and the camera on the riders or the butts while they ride or shoot */
export function groundFrame(F, sr, G, now){ const L = groundLife(sr, G, now, F.sky); if (!L) return F;
  groundDress(F.buildings, sr.d, G);
  F.stage = (F.stage || []).concat(L.stage); F.stageLights = (F.stageLights || []).concat(L.lights);
  F.heroes = (L.hide.size ? F.heroes.filter(h => !L.hide.has(h.id)) : F.heroes).concat(L.extras);
  if (L.cam) F.cam = L.cam; return F; }
