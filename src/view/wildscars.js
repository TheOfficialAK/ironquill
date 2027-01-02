/* Trees a hard fight out of doors burnt or brought down, drawn (the user, 29 Dec: "pillars fall, walls crack and trees
   burn, and it's still broken when you come back"; which ones, how seldom and for how long is sim/treescars.js's). View
   only. A tree carries what became of it (p.wild), so it is drawn in its own place among the others and never twice:
   as it happens (wildFrame: the fire climbs it, burns and dies down to a black stem that smokes; or it tips over the way
   the blow drove it and lies there beside its stump), and in the weeks after on the same ground (wildDress: the trunk is
   sawn up and stacked, the stack carted off, and green shoots come from every stump until the wood has closed again). */
import { TREE, WILD, wildAt } from '../sim/treescars.js';
import { hashSeed } from '../sim/rng.js';
import { faced } from '../world/catalogue.js';
import { seasonOf } from '../world/rules.js';
import { groundSnowLv } from './ground.js';
import { art, artReady, artSteps } from './propart.js';
import { spr } from '../gfx/draw.js';
import { lit } from '../gfx/depth.js';
import { META } from '../gfx/atlas-meta.js';
import { glow } from './spells.js';
import { dressSprite } from './scarmarks.js';

export const WILDSCARS = {climb: 1.6, burn: 11, fall: 1.05, budget: 3};
const trunkOf = t => /birch/.test(t) ? 'fx_fallenbirch' : /pine|spruce/.test(t) ? 'fx_fallenpine' : 'fx_fallenoak';
const rotOf = (dx, dy) => dx > 0 ? 0 : dy < 0 ? 1 : dx < 0 ? 2 : 3, PAINTING = new Map();
/* a pine brought down where snow lies has it along its back, whatever the month (the peaks) */
export const trunkSe = (type, d, se) => type === 'fx_fallenpine' && d && groundSnowLv(d) > .15 ? 'winter' : se;
/* a trunk's picture painted a slice a frame, null until it is done */
function pic(type, v, d){ const se = trunkSe(type, d, seasonOf()); if (artReady(type, v, null, se)) return art(type, v, null, se); const k = type + v + (se || ''); let it = PAINTING.get(k); if (!it) PAINTING.set(k, it = artSteps(type, v, null, se)); const t0 = performance.now();
  while (performance.now() - t0 < WILDSCARS.budget) if (it.next().done){ PAINTING.delete(k); break; } return artReady(type, v, null, se) ? art(type, v, null, se) : null; }
/* the trunk on the ground beside its stump, as a thing on the map; an oak torn out by its roots and a birch snapped off carry
   their own foot, and lie from where they stood */
const OWN = new Set(['fx_fallenoak', 'fx_fallenbirch']);
function trunkAt(type, x, y, dx, dy, h){ const n = type === 'fx_fallenpine' ? 4 : 3, own = OWN.has(type) ? 1 : 0, a = dx < 0 || dy < 0 ? own - n : 1 - own; return {type, v: faced(h % 3, rotOf(dx, dy)), x: x + (dx ? a : 0), y: y + (dy ? a : 0)}; }
/* the scene's broken trees as they are this moment: marks each and gives back the trunks that lie there now */
export function wildFrame(run){ const L = run.wild; if (!L) return []; const out = [];
  for (const s of L){ const age = Math.max(0, run.t - s.t), p = s.p, W = p.wild || (p.wild = {k: s.k, m: s.m, h: hashSeed('wild', s.x, s.y), ang: s.k === 'fell' ? Math.atan2(2*(s.dx - s.dy), -(s.dx + s.dy)) : 0}); W.age = age;
    if (s.k !== 'fell') continue; const q = trunkAt(trunkOf(p.type), s.x, s.y, s.dx, s.dy, W.h), B = pic(q.type, q.v, run.d); if (B && age >= WILDSCARS.fall && (W.own = OWN.has(q.type)) !== null) out.push({type: q.type, x: q.x, y: q.y, B, a: 1, birds: 0}); }
  return out; }

/* (a redrawn tree is lit from the left as it was painted, never turned over: gfx/leafart.js, gfx/firart.js) */
const turned = (n, f) => /^f_(fir|lf_)/.test(n) ? false : !!f;
/* a charred tree with its embers gone out: its own picture, the red specks black */
const COLD = new Map();
function drawCold(g, n, x, y){ const L = lit(n, false); if (!L) return spr(g, n, x, y); let c = COLD.get(n);
  if (!c){ c = document.createElement('canvas'); c.width = L.c.width; c.height = L.c.height; const q = c.getContext('2d'); q.drawImage(L.c, 0, 0); const I = q.getImageData(0, 0, c.width, c.height), a = I.data; for (let i = 0; i < a.length; i += 4) if (a[i + 3] && a[i] - a[i + 2] > 45){ a[i] = 27; a[i + 1] = 21; a[i + 2] = 18; } q.putImageData(I, 0, 0); COLD.set(n, c); }
  const X = Math.round(x - L.ax), Y = Math.round(y - L.ay); if (L.sh) g.drawImage(L.sh, X - L.sp, Y - L.sp); g.drawImage(c, X, Y); }
/* the fire in a burning tree: many thin tongues, each round at its foot and torn at its tip, small ones out along the boughs and
   tall ones up the stem, so they run together into one blaze (a brazier's flame is cut flat where its bowl stands); painted once,
   four of each of three sizes */
const TSIZE = [7, 12, 18], TONGUE = [];
const flameRows = (k, H) => { const out = []; for (let b = 0; b < H; b++){ const f = b/(H - 1), mid = 6 + Math.sin(f*3.6 + k*1.7)*f*(1.2 + H*.08), w = H*.155*Math.sqrt(Math.min(1, f*5 + .15))*(1 - f**1.6)*1.3 + .3 + (hashSeed('tongue', k, b) % 9)/12; for (const [m, col] of [[1, '#c9521c'], [.74, '#f28a2c'], [.45, '#fbc552'], [.2, '#ffe9a4']]){ if (m < .5 && f > .66 || m < .3 && (f > .42 || H < 9)) continue; out.push([Math.round(mid - w*m), Math.round(mid + w*m), b, col]); } } return out; };      /* rows */
const flameAt = (now, left, c, u, h) => { const out = [], n = Math.ceil(20*left); for (let i = 0; i < n; i++){ const f = (i*.382 + u(i % 9)*.1) % 1, up = f*f*40 + f*4; if (up > 4 + c*46) continue; const out1 = ((i*7 + h) % 11)/5 - 1, sz = up > 24 ? 0 : i % 4 === 0 ? (f < .55 ? 2 : 1) : i % 4 === 1 ? 1 : 0; out.push([i, Math.floor(now*(7 + i % 4) + i*1.3), sz, out1*(1.5 + 13*f*(1.35 - f)), up]); } return out.sort((a, b) => b[4] - a[4]); };      /* at */
function tongue(g, i, sz, x, y){ if (!TONGUE.length) for (let k = 0; k < 12; k++){ const H = TSIZE[k >> 2], c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 13; c.height = H; for (const [l, r, b, col] of flameRows(k % 4, H)){ q.fillStyle = col; q.fillRect(l, H - 1 - b, Math.max(1, r - l), 1); } TONGUE.push(c); }
  const c = TONGUE[i % 4 + sz*4]; g.drawImage(c, Math.round(x) - 6, Math.round(y) - c.height + 1); }
/* one broken tree, in its own place in the depth order: sn the picture it had, x, y its foot on the screen; smoke the view's own thin smoke */
export function drawWild(g, p, sn, x, y, now, smoke, look = n => n){ const W = p.wild, flip = turned(sn, p.flip), h = W.h || 0, u = i => ((h >>> i*3) % 97)/97;
  if (W.days != null) W.sn = sn; if (W.days != null) return drawAfter(g, p, x, y, now, smoke, look);
  if (W.k === 'fell'){ const a = Math.min(1, W.age/WILDSCARS.fall); if (!W.own) spr(g, 'f_stump', x, y); if (a >= 1) return; const m = META[sn]; if (!m) return;      /* (the crown swings over faster as it goes, about the break a hand above the ground) */
    g.save(); g.translate(Math.round(x), Math.round(y) - 6); g.rotate(W.ang*a*a*a); g.globalAlpha = a > .94 ? .5 : 1; spr(g, sn, 0, 6, flip); g.restore(); return; }
  if (W.m === 3 && W.age > .14) return drawSplit(g, p, sn, x, y, now, Math.min(1, (W.age - .14)/.5), Math.max(0, 1 - W.age/5), W.age < 90 ? smoke : null, u, look);
  const c = Math.min(1, W.age/WILDSCARS.climb), left = Math.max(0, 1 - Math.max(0, W.age - WILDSCARS.climb)/(WILDSCARS.burn - WILDSCARS.climb)), black = W.age > WILDSCARS.climb*1.4;
  spr(g, black ? look('f_charred') : sn, x, y, black ? false : flip); if (left <= 0){ smoke(x, y - 34, u(1), W.age < 60 ? 1 : 5); return; }
  glow(g, x, y - 26, 34, '255,138,58', .22*c*(.35 + .65*left)*(.85 + .15*Math.sin(now*9 + h % 7)));      /* (its light on what is round it) */
  glow(g, x, y - 2, 20, '255,138,58', .2*c*left); for (const [, fr, sz, fx, up] of flameAt(now, left, c, u, h % 11)) tongue(g, fr, sz, x + fx, y - up + 1);
  for (let i = 0; i < 7; i++){ const t = (now*(.5 + u(i)*.4) + u(i + 2)) % 1; g.globalAlpha = (1 - t)*left; g.fillStyle = t < .4 ? '#ffd27a' : '#e0702a'; g.fillRect(Math.round(x + (u(i)*2 - 1)*14 + Math.sin(now*3 + i)*4*t), Math.round(y - 28 - t*46), 1, 1); } g.globalAlpha = 1;
  smoke(x + 3, y - 50, u(2), 0); }
/* one lightning struck: the trunk split from the crown to the foot and the halves fallen a little apart, charred along the split, a few flames licking there and soon out */
function drawSplit(g, p, sn, x, y, now, open, hot, smoke, u, look){ const D = dressSprite(sn, turned(sn, p.flip), 3, p.wild.days >= 1, p.wild.h), L = D && D.sh; if (!D){ spr(g, look('f_charred'), x, y); return; } const e = 1 - (1 - open)**3, W2 = Math.round(D.ax);
  if (L && L.sh) g.drawImage(L.sh, Math.round(x - L.ax) - L.sp, Math.round(y - L.ay) - L.sp);
  for (const q of [-1, 1]){ g.save(); g.translate(Math.round(x), Math.round(y) - 3); g.rotate(q*.075*e); const a = q < 0 ? 0 : W2, w = q < 0 ? W2 : D.cv.width - W2; g.drawImage(D.cv, a, 0, w, D.cv.height, a - W2, 3 - D.ay, w, D.cv.height); g.restore(); }
  if (hot > 0){ glow(g, x, y - 22, 26, '255,150,70', .2*hot*(.85 + .15*Math.sin(now*9))); for (let i = 0; i < Math.ceil(4*hot); i++) tongue(g, Math.floor(now*(8 + i % 3) + u(i)*9), i % 2, x + (u(i + 1)*2 - 1)*3, y - 8 - i*8); }
  if (smoke) smoke(x, y - 34, u(1), 1); }
/* the weeks after: black and still smoking for a day or two, then cut back; every stump puts out shoots, small, then a young tree */
function drawAfter(g, p, x, y, now, smoke, look){ const W = p.wild, d = W.days, u = (W.h % 97)/97;
  if (W.k === 'blaze' && W.m === 3 && d < WILD.shoots && W.sn) return drawSplit(g, p, W.sn, x, y, now, 1, 0, d < 1 ? smoke : null, u, look);
  if (W.k === 'blaze' && d < WILD.shoots){ const n = look('f_charred'); if (d < 2){ spr(g, n, x, y); smoke(x, y - 34, u, 4 + d*10); } else drawCold(g, n, x, y); return; }      /* (cold by the third day: its embers out) */
  const a = Math.min(1, Math.max(0, d - WILD.shoots)/(WILD.days - WILD.shoots)); if (a < .55 && !W.own) spr(g, 'f_stump', x, y, p.flip); if (d >= WILD.shoots) spr(g, look('f_sapling'), x + (a < .55 ? 5 : 0), y + (a < .55 ? 2 : 0), false, .4 + a*.75); }

/* The ground a hard fight was fought on, met again: which of the trees on a piece of road (or round a camp) carry it. w the
   place's note as it stands today (wildAt), at: how far a cell is from the road or the fire, or null where no tree of it may be
   touched. Marks the trees; gives back what lies on the ground {type, v, x, y} and where somebody is at work on it */
export function wildDress(props, w, seed, at, free){ const out = [], work = []; if (!w) return {out, work};
  const T = props.filter(p => TREE.test(p.type) && !p.wild).map(p => ({p, d: at(p.x, p.y), h: hashSeed('wildtree', seed, Math.floor(p.x), Math.floor(p.y))})).filter(q => q.d != null && q.d < 11).sort((a, b) => a.d + a.h % 40/10 - b.d - b.h % 40/10);
  const near = T.slice(0, 1).concat(T.length ? T.slice(1).sort((a, b) => Math.hypot(a.p.x - T[0].p.x, a.p.y - T[0].p.y) - Math.hypot(b.p.x - T[0].p.x, b.p.y - T[0].p.y)) : []);      /* (all of them where the fight was, not strewn along the road) */
  near.slice(0, w.burnt + w.down).forEach((q, i) => { const p = q.p, k = i < w.burnt ? 'blaze' : 'fell', days = Math.max(0, w.age + q.h % 5 - 2), x = Math.floor(p.x), y = Math.floor(p.y); p.wild = {k, days: w.age < 2 ? w.age : days, h: q.h, m: i < w.split ? 3 : 0}; if (k !== 'fell' || days >= WILD.carted) return;
    const cut = w.age >= WILD.cut && days >= WILD.cut, type = cut ? 'fx_logpile' : trunkOf(p.type), n = cut ? 2 : type === 'fx_fallenpine' ? 4 : 3; let best = null;
    for (let j = 0; j < 4; j++){ const [dx, dy] = [[1, 0], [0, -1], [-1, 0], [0, 1]][(j + q.h) % 4], own = OWN.has(type) ? 1 : 0, o = trunkAt(type, x, y, dx, dy, q.h), a = dx < 0 || dy < 0 ? own - n : 1 - own; o.x = x + (dx ? a : 0); o.y = y + (dy ? a : 0); let ok = 0; for (let c = 0; c < n; c++){ const X = o.x + (dx ? c : 0), Y = o.y + (dy ? c : 0); if (X === x && Y === y || free(X, Y)) ok++; } if (!best || ok > best.ok) best = {ok, o, dx, dy, n}; }
    if (best.ok < n) return; out.push(best.o); p.wild.own = OWN.has(type); if (days >= WILD.cut && days < WILD.stacked + 2) work.push([best.o.x + (best.dx ? n/2 : 0) + (best.dy ? 1.5 : 0), best.o.y + (best.dy ? n/2 : 0) + (best.dx ? 1.5 : .5)]); });
  return {out, work}; }
/* the Company's camp: the very trees a fight round this fire broke, for the rest of its nights; else what an older fight left
   on the ground it has camped on. slot the happening being played, whose own trees break as it plays */
export function wildCamp(g, rec, slot, d, today){ const f = d.spots && d.spots.fire; if (!f || !rec || !rec.pt) return []; const free = (x, y) => { const i = y*d.W + x; return x > 0 && y > 0 && x < d.W && y < d.H && d.tiles[i] === 1 && !(d.block && d.block[i]) && !(d.road && d.road[i]); };
  const mine = (rec.slots || []).filter(s => s.done && s.wild && s !== slot); if (mine.length || slot && slot.wild){ const out = []; for (const s of mine) for (const [k, x, y, dx, dy, m] of s.wild){ const p = d.props.find(q => Math.floor(q.x) === x && Math.floor(q.y) === y && TREE.test(q.type)); if (!p) continue; const h = hashSeed('wild', x, y); p.wild = {k: k ? 'fell' : 'blaze', days: .3, h, m}; if (k) out.push(trunkAt(trunkOf(p.type), x, y, dx, dy, h)); } return out; }
  return wildDress(d.props, wildAt(g, rec.pt, today, 8), hashSeed('wildcamp', rec.key || ''), (x, y) => { const r = Math.hypot(x - f[0], y - f[1]); return r < 5 ? null : r - 5; }, free).out; }
/* whether a place's note belongs to this stretch of the road and not to the one before or after it */
export function wildOn(g, today, pt, a, b){ const w = wildAt(g, pt, today); if (!w) return null; const D = q => q ? Math.hypot(q[0] - w.x, q[1] - w.y) : 1e9, m = D(pt); return m < D(a) && m <= D(b) ? w : null; }
