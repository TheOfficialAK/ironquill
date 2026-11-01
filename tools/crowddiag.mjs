// Bodies in a town's crowd, watched up close (iq-m5-067c): which walkers stand inside each other, and in what state
// (on a path, at a task, in a happening, a cart, slipping through), so a slip in view/crowd.js can be found.
// Usage: node tools/crowddiag.mjs [place] [seconds] [shown]
import { CityMap } from '../src/view/citymap.js';
import { newGuild } from '../src/sim/guild.js';
import { bodyR, BODY } from '../src/sim/bodies.js';
import { fixedOf, crowdStats } from '../src/view/crowd.js';
const id = process.argv[2] || 'greywater', secs = +(process.argv[3] || 60), show = +(process.argv[4] || 12);
const g = newGuild(), c = new CityMap(id); let k = 0; while (c.step && !c.ready && k++ < 800) c.step(50); c.sync(g, false); c.ready = true;
const sq = c.L.square || [c.L.d.W/2, c.L.d.H/2]; c.cam = [sq[0], sq[1]]; c.setWin();
const held = new Map(), dt = 1/30, kinds = {}; let shown = 0, pairs = 0, worst = 0;
const st = w => `${w.id}${w.cart ? ' CART' : ''}${w.task ? ' task' : ''}${w.cast ? ' cast' : ''}${w.hold ? ' hold' : ''} path${w.path ? w.path.length : 0} thru${(w._thru || 0).toFixed(1)} bk${(w._bkT || 0).toFixed(1)} fx${w._fx ? 1 : 0} wait${(w.wait || 0).toFixed(1)}`;
const t0 = Date.now();
for (let i = 0; i < secs/dt; i++){ c.sync(g, false); c.tick(g, dt);
  const L = [...c.walkers.values()].filter(w => !w.away && !w.downed && !w.outOfTown && !w.dead && !w.ghost && c.inWin(w.x, w.y, 0)), now = new Set();
  for (let a = 0; a < L.length; a++) for (let b = a + 1; b < L.length; b++){ const p = L[a], q = L[b]; if (p._thru > 0 || q._thru > 0) continue;
    if ((fixedOf(p) || p.cart) && (fixedOf(q) || q.cart)) continue;
    const sq = (p._sqT > 0 && p._sq === q) || (q._sqT > 0 && q._sq === p), deep = (bodyR(p) + bodyR(q))*(sq ? BODY.squeeze : 1) - Math.hypot(p.x - q.x, p.y - q.y); if (deep <= .12) continue;
    const key = p.id + ':' + q.id; now.add(key); const t = (held.get(key) || 0) + dt; held.set(key, t); worst = Math.max(worst, t);
    if (t > .6 && t - dt <= .6){ pairs++; const kk = (p.cart || q.cart ? 'cart ' : '') + (p.task || q.task ? 'task ' : '') + (p.cast || q.cast ? 'cast ' : '') + ((p.path && p.path.length) || (q.path && q.path.length) ? 'path' : 'still'); kinds[kk] = (kinds[kk] || 0) + 1;
      if (shown++ < show) console.log(deep.toFixed(2), '|', st(p), '|', st(q), '| at', p.x.toFixed(2), p.y.toFixed(2), '/', q.x.toFixed(2), q.y.toFixed(2)); } }
  for (const kk of [...held.keys()]) if (!now.has(kk)) held.delete(kk); }
console.log(id, 'overlaps past .6 s:', pairs, 'longest', worst.toFixed(2), 's', kinds, 'stepped aside', crowdStats.gave, 'slipped through', crowdStats.thru, 'squeezed', crowdStats.sq || 0, 'kept right', crowdStats.dodged || 0, `(${((Date.now() - t0)/1000).toFixed(0)} s)`);
