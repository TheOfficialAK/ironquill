/* Striking the camp before the Company sets out (iq-m5-285, the user, 13 Nov: "when camping they should also visually keep
   the camp and pack up not just walk off"). When a camp being watched breaks (view/campwatch.js strike, as the sim has
   them set out), they strike it on screen first: each wakes and gets up from the bedroll (out of the tent), the bedrolls
   are rolled and tied and carried to the packs, the fire is doused (its light out, smoke and dying embers), the pot and
   kit packed, the banner lowered, the lean-tos and tents struck and their canvas carried, the litters folded, the mule or
   cart loaded; the seats and stumps are left where they stand (they belong to the place). Only then do they gather and
   leave together in marching order (view/leave.js). What is left on the ground: the cold fire ring and the flattened grass
   where they lay. A short span (STRIKE.cap at most, tens of seconds at the scene's pace), behind the sim by no more:
   anything not done by then is packed at once. View only: the run is the view's own copy (newScene from its options),
   nothing here reaches the sim. Pure (no drawing), so the policing plays it headless (tools/police/camp285.mjs). */
import { findPath, WALK } from '../sim/path.js';
export const STRIKE = {wake: [.3, 1.8], bed: 2.6, tent: 3.6, leanto: 3, fire: 2.8, pot: 1.4, banner: 1.8, litter: 1.6, kit: 1.8, load: 2.4, drop: .7, speed: 1.7, cap: 45, reach: .32};      // seconds each job takes (bed: rolled and tied; fire: doused), the walk (tiles a second), the cap
/* the poses of each job (view/rigdata.js CYCLES): rolling and tying a bedroll knelt, pulling pegs and canvas by hauling, the
   fire doused knelt, the pot lifted, the banner hoisted down, the load heaved onto the cart or the mule; carried on the
   shoulder as a sack */
/* each hero's own place round the pack to set their load down and wait (iq-m5-290): a body's width and more apart, never on
   the pack's own spot (the loader's) */
export const DROP_RING = [[.95, 0], [0, .95], [-.95, 0], [.8, .8], [-.8, .8], [1.6, .4], [.4, 1.6], [-1.6, .4], [-.4, 1.6], [1.4, 1.2], [-1.4, 1.2], [1.8, -.5], [-1.8, -.5], [0, 1.9], [2, .9], [-2, .9]];
export const STRIKE_POSE = {bed: 'kneel', tent: 'haul', leanto: 'haul', fire: 'kneel', pot: 'lift', banner: 'hoist', litter: 'lift', kit: 'lift', load: 'haul', carry: 'sack'};
const CARRIED = new Set(['bed', 'tent', 'leanto', 'pot', 'banner', 'litter', 'kit']);
const KIT = new Set(['anvil', 'grindstone', 'barrelstack', 'strongbox', 'cratestack', 'campdesk', 'spit', 'fieldforge', 'weaponrack']);      /* (the forward camp's own kit too, iq-m5-323) */
const by = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/* the plan: what there is to strike and who does it. run: the camp scene (its heroes, its area d), objs struck so far none */
export function planStrike(run, o){ o = o || {}; const d = run.d, S = d.spots || {}, H = run.heroes.filter(h => !h.gone), items = [], fire = S.fire || [d.W/2, d.H/2];
  const objAt = (type, x, y) => (d.objs || []).find(q => q.type === type && Math.abs(q.x - x) < .01 && Math.abs(q.y - y) < .01);
  for (const h of H) if (!h.sleep){ h.rest = null; h.seated = null; h.seatView = null; }      // (up from the logs and stumps to work)
  const beds = S.beds || [];
  // the bedrolls, each its sleeper's own; a tent struck by whoever slept in it
  const tents = new Map();
  beds.forEach((b, i) => {
    if (b.type === 'tent'){ const key = b.tent.join(','); if (!tents.has(key)){ const ob = objAt('tent', b.tent[0] - 1, b.tent[1] - 1) || (d.objs || []).find(q => q.type === 'tent' && by([q.x + 1, q.y + 1], b.tent) < .6); tents.set(key, {k: 'tent', at: (b.door || b.tent).slice(), obj: ob || null, beds: [i]}); } else tents.get(key).beds.push(i); return; }
    if (b.shelter === 'leanto') return;      // (rolled under its lean-to: struck with it, below)
    const cell = b.cell, prop = cell ? (d.props || []).find(p => p.type === 'f_bedroll' && Math.floor(p.x) === cell[0] && Math.floor(p.y) === cell[1]) : null, bed = prop && prop.bed || (b.cx != null ? b : null);
    const at = bed ? [bed.cx - bed.dy*.9, bed.cy + bed.dx*.9] : [cell[0] + .5, cell[1] + 1.4];
    items.push({k: 'bed', at, prop, bed, beds: [i]}); });
  // a camp without its own list of beds (the forward camp, view/campmap.js): its bedrolls in 3D wherever they lie
  if (!beds.length) for (const p of d.props || []) if (p.type === 'f_bedroll' && p.bed){ const bd = p.bed; items.push({k: 'bed', at: [bd.cx - bd.dy*.9, bd.cy + bd.dx*.9], prop: p, bed: bd, beds: []}); }
  for (const q of d.objs || []) if ((q.type === 'tent' || q.type === 'pavilion' || q.type === 'bigtent') && ![...tents.values()].some(t => t.obj === q)) tents.set('o' + q.x + ',' + q.y, {k: 'tent', at: q.type === 'pavilion' ? [q.x + 2.5, q.y + 5.4] : q.type === 'bigtent' ? [q.x + 1, q.y + 3.4] : [q.x + 1, q.y + 2.4], obj: q, beds: []});      /* (the forward camp's pavilion and wall tents, iq-m5-323/323b) */      /* (the forward camp's pavilion struck as a tent is, iq-m5-323) */
  for (const t of tents.values()) items.push(t);
  // the forward camp's kit, loaded too when it packs up for good (o.all): the anvil, the grindstone, the barrels, the strongbox
  if (o.all) for (const q of d.objs || []) if (KIT.has(q.type)) items.push({k: 'kit', at: [q.x + .5, q.y + 1.5], obj: q});
  for (const q of d.objs || []) if (q.type === 'leanto') items.push({k: 'leanto', at: [q.x + 1, q.y + 2.3], obj: q, beds: beds.map((b, i) => b.shelter === 'leanto' && by([b.cx, b.cy], [q.x + 1, q.y + 1]) < 1.6 ? i : -1).filter(i => i >= 0)});
  // the fire, the pot, the banner, the litters
  const cf = (d.props || []).find(p => p.type === 'campfire' && by([p.x, p.y], fire) < 1.2), fp = (d.objs || []).find(q => q.type === 'firepit');
  items.push({k: 'fire', at: [fire[0] + .9, fire[1] + .4], prop: cf || null, obj: fp || null});
  for (const q of d.objs || []) if (q.type === 'cookpot') items.push({k: 'pot', at: [q.x + .5, q.y + 1.4], obj: q});
  for (const q of d.objs || []) if (q.type === 'bannerpole') items.push({k: 'banner', at: [q.x + .5, q.y + 1.4], obj: q});
  for (const q of d.objs || []) if (q.type === 'litter') items.push({k: 'litter', at: [q.x + 1, q.y + 1.5], obj: q});
  // where the packs go: the cart or wagon, else the mules, else the sacks, else by the trodden way to the road
  const cart = (d.objs || []).find(q => q.type === 'wagon' || q.type === 'handcart'), mule = (d.objs || []).find(q => q.type === 'packmule'), sacks = (d.props || []).find(p => p.type === 'f_sacks');
  const packAt = cart ? [cart.x + .5, cart.y + 2.2] : mule ? [mule.x + 1.6, mule.y + .6] : sacks ? [Math.floor(sacks.x) + 1.4, Math.floor(sacks.y) + .6] : [fire[0] + .5, fire[1] - 2.6];
  items.push({k: 'load', at: packAt.slice(), last: true});
  // (iq-m5-290, the visual sweep: everyone dropped their load on the very same spot and stood inside one another by the cart)
  // each sets theirs down at a place of their own round the pack, on open ground, and waits there
  const open = (x, y) => { const c = Math.floor(x), r = Math.floor(y); return c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === 1 && !(d.block && d.block[r*d.W + c]); };
  const drops = DROP_RING.map(([a, b]) => [packAt[0] + a, packAt[1] + b]).filter(q => open(q[0], q[1]));
  items.forEach((it, i) => { it.id = i; it.state = 'open'; it.who = null; });
  // who does what: each their own bed or tent first, the rest shared to whoever has least to do, the carried wounded
  // nothing (they are helped up); the load last, by whoever is free at the pack
  const able = H.filter(h => !h.carried), Q = new Map(able.map(h => [h, []]));
  // (each their own bed or tent; the rest taken as hands come free, the nearest first: plan.pool)
  for (const it of items){ if (it.k === 'load') continue; const own = it.beds ? able.find(h => it.beds.includes(h.bedI) && !Q.get(h).length) : null; if (own){ Q.get(own).push(it); it.who = own.id; } }
  const loadIt = items.find(it => it.k === 'load');
  const st = new Map(H.map((h, i) => [h, {q: Q.get(h) || [], cur: null, phase: 'asleep', t: 0, wakeAt: h.sleep ? STRIKE.wake[0] + ((i*.37 + .11) % 1)*(STRIKE.wake[1] - STRIKE.wake[0]) : 0, carry: null, drop: drops.length ? drops[i % drops.length] : packAt}]));
  return {t: 0, items, st, packAt, loadIt, done: false, struck: new Set(), flat: [], doused: null, log: [], cap: o.cap || STRIKE.cap}; }

/* one step of the strike: dt seconds at the scene's pace. Moves the heroes (h.x, h.y, the facing, the walk), sets their
   pose (h.anim.work), takes struck things off the ground (plan.struck: the objs and props, read by the view) and says
   when it is done (everything packed and loaded). Returns true when done */
export function strikeStep(P, run, dt){ if (P.done) return true; P.t += dt; const S = run.d.spots || {};
  // a walk round what stands (src/sim/path.js, worked out once a leg), the last step straight to the spot
  const walk = (h, to, st) => { h.px = h.x; h.py = h.y; if (Math.hypot(to[0] - h.x, to[1] - h.y) <= STRIKE.reach){ st.path = null; return true; }
    if (!st.path || st.pathTo !== to){ st.pathTo = to; st.path = (findPath(run.d, h.x, h.y, to[0], to[1], WALK) || []).slice(0, -1); st.path.push(to); }
    const wp = st.path[0], dx = wp[0] - h.x, dy = wp[1] - h.y, L = Math.hypot(dx, dy), sp = STRIKE.speed*dt;
    if (L <= sp){ h.x = wp[0]; h.y = wp[1]; st.path.shift(); } else { h.x += dx/L*sp; h.y += dy/L*sp; }
    h.anim.walk = (h.anim.walk || 0) + dt; if (Math.abs(dx - dy) > .05) h.facing = dx - dy > 0 ? 1 : -1;
    const done = Math.hypot(to[0] - h.x, to[1] - h.y) <= STRIKE.reach; if (done) st.path = null; return done; };
  for (const [h, s] of P.st){
    if (s.phase === 'idle') s.phase = 'next';      // (free hands: the load when everything else is at the pack)
    if (s.phase === 'asleep'){ if (h.sleep && P.t < s.wakeAt) continue;
      // awake: up from the bedroll, beside it (out of the tent at its door), never left lying
      const b = (S.beds || [])[h.bedI]; if (h.sleep){ h.sleep = false; h.inTent = false; h.rest = null;
        if (b && b.type === 'tent' && b.door){ h.x = h.px = b.door[0]; h.y = h.py = b.door[1]; }
        else { const bd = b && (b.cx != null ? b : ((run.d.props || []).find(p => p.bed && b.cell && Math.floor(p.x) === b.cell[0] && Math.floor(p.y) === b.cell[1]) || {}).bed); if (bd){ h.x = h.px = bd.cx - bd.dy*.9; h.y = h.py = bd.cy + bd.dx*.9; } } }
      if (h.carried){ h.carried = false; h.hurt = true; aside(h, P, run); } h.seated = null; h.seatView = null; h.dk = 0; h.downed = false; h.anim.work = null; s.phase = 'next'; P.log.push({t: P.t, who: h.name, did: 'up'}); }
    if (s.phase === 'next'){ s.cur = s.q.find(it => it.state === 'open') || null;
      if (!s.cur && !h.hurt){ let best = null, bd = Infinity; for (const it of P.items) if (it.state === 'open' && !it.who && it !== P.loadIt){ const dd = by(it.at, [h.x, h.y]); if (dd < bd){ bd = dd; best = it; } } if (best){ best.who = h.id; s.cur = best; } }      // (a free hand takes the nearest job left)
      if (!s.cur){ if (P.loadIt.state === 'open' && P.items.every(it => it === P.loadIt || it.state === 'done' || it.state === 'carried') && !P.loadIt.who){ P.loadIt.who = h.id; s.cur = P.loadIt; } else { s.phase = 'idle'; h.anim.work = null; continue; } }
      s.cur.state = 'going'; s.phase = 'go'; }
    if (s.phase === 'go'){ h.anim.work = s.carry ? STRIKE_POSE.carry : null; if (!walk(h, s.cur.at, s)) continue; s.phase = 'work'; s.t = 0; }
    if (s.phase === 'work'){ const it = s.cur; h.anim.work = STRIKE_POSE[it.k] || 'lift'; h.px = h.x; h.py = h.y; s.t += dt; { const T = it.obj ? [it.obj.x + (it.obj.w || 1)/2, it.obj.y + (it.obj.h || 1)/2] : it.prop ? [it.prop.x, it.prop.y] : it.k === 'fire' && S.fire ? S.fire : null; if (T && Math.abs((T[0] - h.x) - (T[1] - h.y)) > .05) h.facing = (T[0] - h.x) - (T[1] - h.y) > 0 ? 1 : -1; }      // (turned to what they work at)
      if (s.t < (STRIKE[it.k] || 2)) continue;
      // done: off the ground (a bedroll, a tent, a lean-to, the pot, the banner, a litter), or the fire put out
      if (it.prop && it.k !== 'fire') P.struck.add(it.prop); if (it.obj && it.k !== 'fire') P.struck.add(it.obj);
      if (it.k === 'bed' || it.k === 'tent' || it.k === 'leanto') P.flat.push({x: it.bed ? it.bed.cx : it.obj ? it.obj.x + (it.obj.w || 2)/2 : it.at[0], y: it.bed ? it.bed.cy : it.obj ? it.obj.y + (it.obj.h || 2)/2 : it.at[1], dx: it.bed ? it.bed.dx : 1, dy: it.bed ? it.bed.dy : 0, k: it.k});
      if (it.k === 'fire'){ if (it.prop) it.prop.off = true; if (it.obj) it.obj.cold = true; P.doused = {at: S.fire ? S.fire.slice() : it.at.slice(), t: P.t}; }
      P.log.push({t: P.t, who: h.name, did: it.k});
      if (it.k === 'load'){ it.state = 'done'; s.phase = 'next'; h.anim.work = null; continue; }
      if (CARRIED.has(it.k)){ s.carry = it.k; it.state = 'carried'; s.phase = 'topack'; } else { it.state = 'done'; s.phase = 'next'; } }
    if (s.phase === 'topack'){ h.anim.work = STRIKE_POSE.carry; if (!walk(h, s.drop || P.packAt, s)) continue; s.phase = 'drop'; s.t = 0; }
    if (s.phase === 'drop'){ h.anim.work = 'lift'; s.t += dt; if (s.t < STRIKE.drop) continue; const it = s.cur; it.state = 'done'; P.log.push({t: P.t, who: h.name, did: 'packed ' + it.k}); s.carry = null; s.phase = 'next'; h.anim.work = null; } }
  // done when everything is packed and loaded and everyone up; past the cap, the rest packed at once (never far behind the sim)
  const all = P.items.every(it => it.state === 'done') && [...P.st.values()].every(s => s.phase !== 'asleep');
  if (all || P.t >= P.cap){ if (!all) finishNow(P, run); P.done = true; for (const h of run.heroes){ h.anim.work = null; h.px = h.x; h.py = h.y; } }
  return P.done; }
/* the wounded helped up off the litter or the bedroll where they were carried (iq-m5-290, the sweep: they stood on it while
   another struck it): a step aside onto open ground clear of every job's place and of the others */
function aside(h, P, run){ const d = run.d, open = (x, y) => { const c = Math.floor(x), r = Math.floor(y); return c >= 0 && r >= 0 && c < d.W && r < d.H && d.tiles[r*d.W + c] === 1 && !(d.block && d.block[r*d.W + c]); };
  for (const [a, b] of DROP_RING){ const x = h.x + a*1.2, y = h.y + b*1.2; if (!open(x, y)) continue;
    if (P.items.some(it => by(it.at, [x, y]) < .8) || run.heroes.some(o => o !== h && by([o.x, o.y], [x, y]) < .7)) continue; h.x = h.px = x; h.y = h.py = y; return; } }
/* everything left packed at once (the cap passed): nobody left lying, nothing left standing that was the camp's */
export function finishNow(P, run){ for (const it of P.items){ if (it.prop && it.k !== 'fire') P.struck.add(it.prop); if (it.obj && it.k !== 'fire') P.struck.add(it.obj); if (it.k === 'fire'){ if (it.prop) it.prop.off = true; if (it.obj) it.obj.cold = true; if (!P.doused) P.doused = {at: it.at.slice(), t: P.t}; } it.state = 'done'; }
  for (const h of run.heroes){ if (h.sleep){ h.sleep = false; h.inTent = false; } if (h.carried){ h.carried = false; h.hurt = true; } h.seated = null; h.seatView = null; } }
/* what a check reads: anyone who left their bedroll unpacked, anything of the camp still standing or the fire still lit */
export function strikeFaults(P){ const out = [];
  for (const it of P.items) if (it.state !== 'done') out.push(`${it.k} at ${it.at.map(v => v.toFixed(1)).join(',')} not packed`);
  for (const it of P.items) if (CARRIED.has(it.k) && !P.struck.has(it.prop || it.obj) && (it.prop || it.obj)) out.push(`${it.k} still standing`);
  const fire = P.items.find(it => it.k === 'fire'); if (fire && fire.prop && !fire.prop.off) out.push('the fire still lit');
  for (const [h, s] of P.st) if (s.phase === 'asleep') out.push(`${h.name} never got up`);
  return out; }
