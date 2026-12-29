/* Squires drawn following their masters (round 6, 31 Oct, the user: "squires drawn following their masters"; Treasury
   II's squires, sim/squires.js). In the Guild Quarter and in every town a squire walks a step behind and a little to
   the side of the hero it serves: a youth a head shorter than a grown hero, in the guild's navy tabard with the gold
   quill, the master's kite shield on its arm and a spare lance or a bundle of the master's kit (tools/art/household.py
   hs_squire, hs_squire_b). It keeps up when the master walks, waits at its shoulder when the master stops, and is gone
   whenever the master is (inside a building, out of the town). Never in a raid or a fight: squires keep to the baggage.
   Since iq-m5-297 (the user: "squires should be seen following the company") at the forward camp and the camp by the
   road too (view/campmap.js, view/campwatch.js), never in a dungeon or a fight, where they wait with the baggage.
   Purely the view's: it reads who has a squire (h.squire) and where the master's walker is, and moves on its own each
   frame; nothing here touches the guild or the sim. */
import { hashSeed } from '../sim/rng.js';
import { keepClear } from './crowd.js';

export const SQUIRE_LOOK = {scale: .84, lag: 1.1, side: .3, ease: 4.5, ahead: 1.1};
export const SQUIRE_SPRITES = ['hs_squire', 'hs_squire_b'];
/* the squires of the masters shown (the walkers drawn this frame), placed and moved for this frame */
export function squiresFor(map, shown, g, now, any){      /* any: a camp's heroes by name, not the towns' h_ walkers (iq-m5-297) */
  const F = map._squires || (map._squires = new Map()), t = (now != null ? now : map.vnow != null ? map.vnow : performance.now())/1000, dt = Math.min(.25, Math.max(0, t - (map._squireT == null ? t : map._squireT)));
  map._squireT = t; const out = [], seen = new Set();
  for (const w of shown){
    if (!w || !(any ? w.name : typeof w.id === 'string' && w.id.startsWith('h_')) || w.outOfTown || w.downed || w.lying || w.sleep || w.inTent || w.carried) continue;      /* (a sleeping master's squire is asleep too, iq-m5-297) */
    const h = g && g.heroes && g.heroes[w.name], s0 = h && h.squire; if (!s0) continue;
    const id = 'sq_' + w.name; seen.add(id); let s = F.get(id);
    if (!s){ s = {id, name: s0.name, squire: true, extra: true, small: true, big: SQUIRE_LOOK.scale, layers: [SQUIRE_SPRITES[hashSeed('squire', s0.name) % SQUIRE_SPRITES.length]],
      x: w.x, y: w.y + .9, px: w.x, py: w.y + .9, facing: w.facing || 1, alive: true, downed: false, hp: 1, maxHp: 1, anim: {walk: 0, work: null, atk: 0, hit: 0, cast: 0}, hx: 0, hy: 1}; F.set(id, s); }
    // the way the master is heading while it walks (kept while it stands), the squire a step behind and to its side
    const mx = w.x - (w.px != null ? w.px : w.x), my = w.y - (w.py != null ? w.py : w.y), L = Math.hypot(mx, my);
    const away = L < .02 && map.sqTrail && map.sqRun;      /* stood at bay, the squire is kept on the far side of its master */
    const flee = map.sqTrail && map.sqFlee; s.master = w.name;      /* running for it (view/filmchase.js): each on their own side of the way and well ahead of the master, so nobody runs in a knot; the last of them goes down now and then and is hauled up and along */
    if (away){ const ax = w.x - away.x, ay = w.y - away.y, l = Math.hypot(ax, ay) || 1; s.hx = ax/l; s.hy = ay/l; }
    else if (L > .002){ s.hx = mx/L; s.hy = my/L; }
    let tx = w.x - s.hx*SQUIRE_LOOK.lag - s.hy*SQUIRE_LOOK.side, ty = w.y - s.hy*SQUIRE_LOOK.lag + s.hx*SQUIRE_LOOK.side;
    /* in a dungeon (iq-m5-298, the user: "yes" to squires inside): a step behind along the master's own footsteps, so
       never through a wall's corner; in a fight it hangs back where it is, out of the way, until the fight is done */
    if (map.sqTrail){ const T = s.tr || (s.tr = [[w.x, w.y]]), L0 = T[T.length - 1]; if (Math.hypot(w.x - L0[0], w.y - L0[1]) > .2){ T.push([w.x, w.y]); if (T.length > 24) T.shift(); }
      let need = SQUIRE_LOOK.lag + .3, px = w.x, py = w.y; tx = px; ty = py;
      for (let i = T.length - 1; i >= 0 && need > 0; i--){ const dd = Math.hypot(T[i][0] - px, T[i][1] - py); if (dd >= need){ const k = need/dd; tx = px + (T[i][0] - px)*k; ty = py + (T[i][1] - py)*k; need = 0; } else { need -= dd; px = tx = T[i][0]; py = ty = T[i][1]; } }
      if (map.sqRun){ const ok = (x, y) => { const d = map.sqD; return d && x > 0 && y > 0 && x < d.W && y < d.H && !!d.tiles[Math.floor(y)*d.W + Math.floor(x)]; }; tx = w.x; ty = w.y;      /* run for it: sent on ahead of the master, never left behind */
        const sd = flee ? (flee.side[w.name] || 1)*.75 : SQUIRE_LOOK.side*1.6, pull = flee && flee.pull === w.name && away;
        if (pull){ const x = w.x - s.hx*1.05, y = w.y - s.hy*1.05; if (ok(x, y)){ tx = x; ty = y; } } else for (const k of flee && !away ? [2.5, 1.6, .8] : [SQUIRE_LOOK.ahead, .5]){ const x = w.x + s.hx*k - s.hy*sd, y = w.y + s.hy*k + s.hx*sd; if (ok(x, y) && ok(w.x + s.hx*k, w.y + s.hy*k)){ tx = x; ty = y; break; } } }
      else if (map.sqHold){ tx = s.x; ty = s.y; } }
    if (flee && flee.last === w.name && !away){ if (s.trip == null) s.trip = t + 2.5; const a = t - s.trip, gap = (w.x - s.x)*s.hx + (w.y - s.y)*s.hy; s.fell = a > 0 && !s.towed; if (s.fell){ tx = s.x; ty = s.y; if (gap > .1 || a > 1.6){ s.towed = t; } } else if (s.towed){ tx = w.x - s.hx*.95; ty = w.y - s.hy*.95; if (t - s.towed > 1.7){ s.towed = 0; s.trip = t + 5.5; } } } else { s.fell = false; s.towed = 0; }
    s.px = s.x; s.py = s.y;
    // sat with the master (iq-m5-068, "squires where it fits"): a free seat beside the master's, taken while the master
    // sits (map.seats, view/seating.js); up again when the master stands
    const SB = map.seats;
    if (w.seated && !w.glide && SB){ if (!s.seated){ const q = SB.near(w.x, w.y, 1.8, q => !(q.back && s.noBack) && !(q.of && q.of.high));      /* (never a high table's chair: the Company's, the family's and the captains' alone, the user, 28 Nov) */ if (q && SB.claim(q, s.id)){ s.seated = q; s.x = s.px = q.sx; s.y = s.py = q.sy; s.facing = q.fc; s.seatView = q.back ? 'back' : null; s.dk = q.dk; s.anim.work = 'sit'; } }
      if (s.seated){ out.push(s); continue; } }
    else if (s.seated){ if (SB) SB.free(s.id); s.x = s.px = s.seated.ap[0]; s.y = s.py = s.seated.ap[1]; s.seated = null; s.seatView = null; s.dk = 0; s.anim.work = null; }
    if (Math.hypot(tx - s.x, ty - s.y) > 4){ s.x = tx; s.y = ty; s.px = tx; s.py = ty; }      // (the master came out of a door or round a corner: the squire is with them)
    else { const k = Math.min(1, dt*SQUIRE_LOOK.ease*(map.sqRun ? 2.4 : 1)); s.x += (tx - s.x)*k; s.y += (ty - s.y)*k; }
    keepClear(s, shown, map.sqD || (map.L && map.L.d));      // a body among bodies: it steps round its master and anyone near (iq-m5-065b)
    const dx = s.x - s.px, dy = s.y - s.py;
    if (Math.hypot(dx, dy) > .002){ s.anim.walk += Math.hypot(dx, dy)*1.6; s.facing = dx - dy >= 0 ? 1 : -1; } else s.facing = w.facing || s.facing;
    out.push(s); }
  for (const k of [...F.keys()]) if (!seen.has(k)){ const s = F.get(k); if (s.seated && map.seats) map.seats.free(s.id); F.delete(k); }
  return out; }
