/* Rides seen, drawn (15 Dec, the owner: "what cannot be seen... doesnt exist"; view/rides.js reads who rides where).

   On the realm map a party the guild's social work puts on the road rides as one file of horses with its riders in their
   own looks (each hero's calling and the guild's colours, as the Company's own walkers), the guild's standard at its head
   (an ally's in its own colours), dust kicked up behind on a dry road, the horses' tails and the cloth always moving;
   halted for the night by the road, the horses picketed beside the fire; at the place they rode to, they stand by their
   horses, the horses shifting their weight and cropping, the banner stirring. Coming home they show what came of it: a
   white bandage on the hurt, a sack of the takings behind the saddle, the Tourney's champion with a gold streamer.

   In the Guild Quarter the same marks are worn on the figure itself as the heroes walk in through the gate and back to
   their seats (view/ridehall.js hangs markOver on them as e.carryDraw, drawn by view/world.js unitOver): a linen bandage
   round the head and an arm in a sling for the hurt, a sack over the shoulder for the takings, a purse at the belt for
   a bout's winnings, and the champion's sash with the gilt cup held up. Drawn by hand pixel by pixel, lit from the upper
   left in ramps, never a cut-out; every piece kept small and its own. View only. */
import * as A from './realmart.js';
import { along } from '../sim/realm.js';
import { rideTag } from './rides.js';

const OUT = '#1a1210';
const hsh = s => { let h = 7; for (const ch of String(s)) h = (h*31 + ch.charCodeAt(0)) >>> 0; return h; };
const px = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
/* ramps: linen, blood, sackcloth, leather, gilt, the sash's crimson */
const LINEN = ['#fbf5e6', '#e4dac4', '#b9ac92'], BLOOD = ['#c8403a', '#8c2228'], SACK = ['#a0794a', '#7a5228', '#563619', '#3a2410'];
const LEATHER = ['#9a6a3a', '#6e4624', '#472a14'], GILT = ['#fff2b0', '#f2c55e', '#c9962e', '#7a5418'], CRIMSON = ['#e2685a', '#b8302c', '#7c1c20'];
const DUST = ['rgba(196,172,128,', 'rgba(160,138,100,'];

/* ------------------------------------------------------------------ the realm map */
/* the party's riders: {look, name, v, flag, marks} in their marching order (the standard first) */
function riders(g, P, o){ const out = [];
  P.names.forEach((n, i) => { const h = g.heroes && g.heroes[n], ah = P.ally ? (P.heroes || [])[i] : null, cls = (h && h.cls) || (ah && ah.cls) || 'knight';
    const look = P.ally ? `${cls}|${P.cols[0]}|${P.cols[1] || P.cols[0]}|${hsh(n) % 6}` : o.heroLook(cls, n);
    const flag = !i ? (P.ally ? [P.cols[0], P.cols[1] || P.cols[0]] : o.flag) : null;
    const marks = !P.ally && P.phase === 'back' && o.marks ? o.marks(n, P) : null;
    out.push({look, name: n, v: hsh(n + 'horse') % 6, flag, marks}); });
  if (!P.ally && P.phase === 'back' && out.some(r => r.marks && r.marks.champion) && out.length > 1) out[1].flag = [GILT[1], CRIMSON[1]];      // the champion's streamer behind the standard
  return out; }

/* dust kicked from the hooves on a dry road: a few motes that rise and thin behind, each on its own phase */
function dust(c, x, y, dx, t, ph){ for (let i = 0; i < 3; i++){ const k = ((t*1.6 + ph*.37 + i*.33) % 1), a = (1 - k)*.42;
    px(c, x - Math.sign(dx || 1)*(3 + k*6 + i), y - 1 - k*3 - (i & 1), 2 - (k > .5 ? 1 : 0), 1, DUST[i & 1] + a.toFixed(2) + ')'); } }

/* a rider's homecoming on the map, at the horse's anchor (x, y): a bandage, a sack behind the saddle, a gilt glint */
function mapMarks(c, m, x, y, fl, t){ if (!m) return; const s = fl ? -1 : 1;
  if (m.hurt){ px(c, x - 1, y - 14, 3, 1, LINEN[0]); px(c, x + s, y - 14, 1, 1, BLOOD[0]); }
  if (m.spoils){ px(c, x - s*4 - 1, y - 9, 3, 3, SACK[1]); px(c, x - s*4 - 1, y - 9, 3, 1, SACK[0]); px(c, x - s*4, y - 10, 1, 1, SACK[3]); }
  if (m.champion){ px(c, x + s*2, y - 11, 1, 1, Math.sin(t*5) > 0 ? GILT[0] : GILT[1]); }
  if (m.purse) px(c, x + s, y - 8, 1, 2, LEATHER[1]); }

/* the file along its road: the leader at f, each next a horse's length behind (map pixels), a little to either side */
/* the point a rider i places behind the leader keeps: back along the road until that far from the leader in a straight line
   (a road that doubles back on itself, a ford's or a bridge's approach, never heaps the file on one spot); past the
   road's start, straight back along the leader's heading */
function behind(at, d){ const L = Math.max(1, at.L), [x0, y0, hx, hy] = along(at.pts, at.f); if (!d) return [x0, y0, hx, hy];
  for (let s = 2; s <= d*4; s += 2){ const f = at.f - s/L; if (f <= 0) break; const q = along(at.pts, f); if (Math.hypot(q[0] - x0, q[1] - y0) >= d) return q; }
  const u = Math.hypot(hx, hy) || 1; return [x0 - hx/u*d, y0 - hy/u*d, hx, hy]; }
function rideFile(c, S, g, P, at, list, t, o){ const gap = 12, out = [];      /* (map units between riders: a horse is about twenty screen pixels long, so a file, not a heap) */
  let ahead = null; list.forEach((r, i) => { const q = behind(at, i*gap), [wx, wy] = q;      // (each faces the rider ahead of it, the leader the road)
    const dx = ahead ? ahead[0] - wx : q[2], dy = ahead ? ahead[1] - wy : q[3], ul = Math.hypot(dx, dy) || 1, lat = i ? (i & 1 ? 3.5 : -3.5) : 0; ahead = [wx, wy];
    const [x, y] = S(wx - dy/ul*lat, wy + dx/ul*lat); out.push({r, i, x, y, dx, dy}); });
  out.sort((a, b) => a.y - b.y);
  const dry = !o.rainy, shown = [];
  for (const q of out){ const fl = q.dx - q.dy < 0, fr = o.stepFr('rd' + P.key + '|' + q.r.name, q.x, q.y, t, o.STEP_C.h);
    if (dry && (fr & 1) === 0) dust(c, q.x, q.y, fl ? -1 : 1, t, q.i*1.7 + hsh(q.r.name) % 9);
    o.putSprite(c, A.horse(q.r.v, fr, q.r.look, null, q.r.flag), q.x, q.y, fl, 11);
    mapMarks(c, q.r.marks, q.x, q.y, fl, t);
    if (o.lamps && !q.i && o.lit) o.lamps.push([q.x + (fl ? -3 : 3), q.y - 10, 0]);      // a lantern at the head of the file after dark
    shown.push(q); }
  return shown; }

/* stood at the place they rode to: each beside their horse, the horses shifting and cropping, the standard planted and
   stirring; or picketed by the road for the night round a fire (the map's own roadCamp) */
function standBy(c, S, g, P, at, list, t, o){ const [cx, cy] = S(at.pt[0] + 10, at.pt[1] + 7), spots = [[0, 0], [9, 3], [-8, 4], [3, 8], [-12, -2], [13, 8]];
  const items = list.slice(0, 6).map((r, i) => ({r, i, x: cx + spots[i][0], y: cy + spots[i][1]})).sort((a, b) => a.y - b.y);
  // the standard planted in the ground beside the first, its cloth stirring
  { const fx = cx - 5, fy = cy - 2, wv = Math.floor(t*3 + hsh(P.key)) & 1, cols = P.ally ? P.cols : o.flag; px(c, fx, fy - 16, 1, 16, '#5a3a20'); px(c, fx, fy - 17, 1, 1, GILT[1]);
    for (let i = 1; i <= 5; i++){ const dy = i > 2 && ((i + wv) & 1) ? 1 : 0; px(c, fx + i, fy - 15 + dy, 1, 4, cols[0]); px(c, fx + i, fy - 13 + dy, 1, 1, cols[1] || cols[0]); }
    px(c, fx + 1, fy - 11 + wv, 5, 1, 'rgba(20,16,34,.35)'); }
  for (const it of items){ const ph = hsh(it.r.name) % 97, fl = (ph & 1) === 1, idle = Math.sin(t*.7 + ph) > .3 ? 3 : 1;      // the tail swishing now and then, the weight shifted
    o.putSprite(c, A.horse(it.r.v, idle, null, null, null), it.x + (fl ? 5 : -5), it.y - 1 + (Math.sin(t*.5 + ph) > .85 ? 1 : 0), fl, 11);
    o.putPerson(c, it.r.look, it.x, it.y, fl ? -1 : 1, 0, t, ph, null, o.lit ? o.lamps : null, true); }
  return items; }

/* every ride on the map: returns the loan ids drawn here (the map's own per-hero drawing skips them) */
export function drawRides(M, c, S, g, t, rides, o){ const done = new Set();
  for (const P of rides){ if (!P.names.length || P.src === 'squad') continue;
    const at = o.rideAt(g, P); if (!at.pt || at.mode === 'gone' || at.aboard) continue;      // (aboard a coach or a boat: drawn as the map draws a lent hero, on its own)
    const [sx, sy] = S(at.pt[0], at.pt[1]); if (sx < -60 || sx > o.vw + 60 || sy < -40 || sy > o.vh + 40){ for (const id of P.ids) done.add(id); continue; }
    const list = riders(g, P, o); let x = sx, y = sy;
    if (at.mode === 'camp'){ const [dx, dy] = at.dir || [1, 0]; o.roadCamp(c, S, at.pt[0], at.pt[1], dx || 1, dy || 0, list.map(r => r.look), t, hsh(P.key) % 50, o.lit ? o.lamps : null, 0, o.sleepy);
      const L = Math.hypot(dx, dy) || 1, [hx, hy] = S(at.pt[0] + dy/L*6, at.pt[1] - dx/L*6);      // the horses picketed on the far side of the way, heads down
      list.slice(0, 4).forEach((r, i) => o.putSprite(c, A.horse(r.v, Math.sin(t*.6 + i*2) > .4 ? 3 : 1, null, null, null), hx - 6 + i*5, hy + (i & 1), (i & 1) === 1, 11)); }
    else if (at.mode === 'site'){ const items = standBy(c, S, g, P, at, list, t, o); if (items.length){ x = items[0].x; y = items[0].y; } }
    else { const shown = rideFile(c, S, g, P, at, list, t, o); if (shown.length){ const lead = shown.find(q => !q.i) || shown[0]; x = lead.x; y = lead.y; } }
    if (P.ids.length) o.unitHit(M, x, y, {k: 'loan', id: P.ids[0]}); else o.unitHit(M, x, y, {k: 'ride', key: P.key});
    M.labels.push({unit: true, own: !P.ally, x, y: y - 26, text: rideTag(P), col: P.ally ? (P.cols[1] || '#e8dcc0') : A.GUILD[1]});
    for (const id of P.ids) done.add(id); }
  return done; }

/* ------------------------------------------------------------------ the Quarter: worn on the figure */
/* a painter at the body's anchor, mirrored by the facing, scaled by the view's scale */
function painter(g, x0, y0, fc, k){ const f = fc < 0 ? -1 : 1;
  return {px: (x, y, col, w = 1, h = 1) => { g.fillStyle = col; const X = f > 0 ? x0 + x*k : x0 - (x + w)*k; g.fillRect(Math.round(X), Math.round(y0 + y*k), w*k, h*k); }}; }
/* the marks over a hero walking home (e.carryDraw; RG the rig's frame when there is one) */
export function markOver(g, bx, by, e, now, fc, sc, RG){ const m = e && e.rideMarks; if (!m) return;
  const k = sc || 1, back = RG && RG.view === 'back', X = Math.round(RG && RG.body ? RG.x + RG.body[0] : bx), Y = Math.round(RG && RG.body ? RG.y + RG.body[1] : by), P = painter(g, X, Y, fc, k);
  const walk = Math.sin(((e.anim && e.anim.walk) || 0)*2.4), bob = Math.round(walk*.6);
  if (m.spoils){      // a sack of the takings over the shoulder, behind: lumpy, tied at the neck, a glint at its mouth
    const rows = [3, 5, 6, 6, 6, 5, 4], sx = back ? 3 : -5, sy = -21 + bob;
    rows.forEach((w, i) => { const s = sx - Math.floor(w/2); P.px(s - 1, sy + i, SACK[3], 1); P.px(s, sy + i, i < 2 ? SACK[0] : i % 3 === 1 ? SACK[2] : SACK[1], w); P.px(s + w, sy + i, SACK[3], 1); });
    P.px(sx - 1, sy - 1, SACK[3], 3); P.px(sx, sy - 2, SACK[2], 1, 1); if (Math.sin(now*3 + X) > .3) P.px(sx + 1, sy - 1, GILT[1]); }
  if (m.purse){ const sw = Math.round(walk); P.px(back ? 2 : -4 + sw, -10, LEATHER[2], 3, 3); P.px(back ? 2 : -4 + sw, -10, LEATHER[0], 2, 1); P.px(back ? 3 : -3 + sw, -11, LEATHER[1]); P.px(back ? 3 : -3 + sw, -8, GILT[2]); }
  if (m.champion){      // the champion's sash, shoulder to hip, its knot and tails; the gilt cup held up in the near hand
    const C = CRIMSON; for (let i = 0; i <= 8; i++){ const x = back ? -4 + i : 4 - i, y = -18 + i; P.px(x, y, i < 2 ? GILT[1] : C[1], 2, 1); P.px(x, y + 1, C[2]); }
    P.px(back ? 4 : -5, -10, GILT[1], 2, 2); P.px(back ? 5 : -5, -8, C[1], 1, 3); P.px(back ? 4 : -4, -8, C[2], 1, 2);
    if (!back){ const cy = -16 + bob - Math.round(Math.abs(Math.sin(now*2.2))); P.px(6, cy, GILT[3], 5, 1); P.px(6, cy + 1, GILT[2], 5, 2); P.px(6, cy + 1, GILT[0], 2, 1); P.px(7, cy + 3, GILT[2], 3, 1); P.px(8, cy + 4, GILT[3], 1, 2); P.px(7, cy + 6, GILT[2], 3, 1);
      if (Math.sin(now*4 + X*.3) > .6) P.px(7, cy - 1, '#ffffff'); } }
  if (m.hurt){      // a linen bandage round the head, a spot of blood come through, its tail stirring; an arm in a sling
    const hy = -27; P.px(-3, hy, LINEN[2], 6, 1); P.px(-3, hy - 1, LINEN[0], 6, 1); P.px(back ? 1 : -1, hy - 1, BLOOD[0], 2, 1); P.px(back ? 1 : -1, hy, BLOOD[1]);
    const tw = Math.sin(now*3 + X) > 0 ? 1 : 0; P.px(back ? 3 : -4, hy - 1 + tw, LINEN[1], 1, 2); P.px(back ? 4 : -5, hy + tw, LINEN[2], 1, 1);
    if (!back){ for (let i = 0; i < 5; i++) P.px(3 - i, -18 + i, LINEN[1], 2, 1); P.px(-2, -14, LINEN[0], 4, 2); P.px(-2, -12, LINEN[2], 4, 1); } } }
