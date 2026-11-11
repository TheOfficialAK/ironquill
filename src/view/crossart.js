/* A road scene's crossings, drawn (iq-m5-146, the user, 7 Nov: "check for any map irregularities, like you see the bridge
   is just some plank... the World Builder is not doing its job"). The landing stages and a washed-out bridge's stubs are
   3D models placed by the scene (view/propart.js landing, bridgestub); what moves is drawn here, in the scene's depth
   order (view/world.js run.stage) and on the water under it (run.stageGround):
     - the ferry boat (propart ferryboat) where the 'ferry' beat has it (sim/run.js S.boat), moored at the west landing
       before, at the east one after; it rides a pixel up and down on the water, its pole stowed while it waits;
     - its wet line on the water: a broken ring of light where the hull meets the water, ripples running off it, and a
       wake behind its stern while it crosses; its cast shadow on the water from the model's own;
     - the ferry rope from the post on one landing through the iron ring on the boat's post to the post on the other,
       sagging between, with its faint shadow on the water;
     - the ferryman's pole while he poles: from his hands down into the water astern, set, pushed and swung forward again,
       a ring spreading where it goes in;
     - the people aboard and on the landings' decks stand at the deck's height (e.lift), never sunk into it.
   Cosmetic only: reads the scene, never changes what happens. */
import { art } from './propart.js';
import { faced } from '../world/catalogue.js';

const DECK = {boat: 3, landing: 5};
const ROPE = '#8c7350', ROPE_D = '#5a4630', FOAM = 'rgba(214,236,246,', SHADOW = 'rgba(20,16,34,';
/* where the boat is and how it sits: moored at the start or wherever the beat has it */
function boatOf(sr){ const F = sr.d.ferry, S = sr.scene || {}, B = S.boat; return B ? B : {x: F.a[0], y: F.a[1], ph: 'moored', f: 0}; }
/* the deck under a person: the boat's when aboard, a landing's when on one */
function deckUnder(sr, e, B){ const F = sr.d.ferry, L = F.len/2 + .05;
  if (Math.abs(e.x - B.x) < L && Math.abs(e.y - B.y) < .8) return DECK.boat;
  for (const o of sr.d.objs || []) if (o.type === 'landing' && e.x >= o.x && e.x < o.x + o.w && e.y >= o.y && e.y < o.y + o.h){ const out = (o.v >> 10 & 3) === 2 ? o.x + o.w - e.x : e.x - o.x; return out > .38 ? DECK.landing : 0; }
  return 0; }
/* the scene's moving crossing: {stage, stageGround}, or null where it has none */
export function crossStage(sr){
  const d = sr.d, F = d.ferry; if (!F) return null;
  const B = boatOf(sr), man = sr.npcs && sr.npcs[0] && sr.npcs[0].alive ? sr.npcs[0] : null, poling = !!(man && man.pole), crossing = B.ph === 'cross';
  for (const e of [...sr.heroes, ...(sr.npcs || [])]) e.lift = deckUnder(sr, e, B);
  // a boat under sail (Gull Rock's smack, iq-m5-189, sim/gullmap.js): its sail set while it crosses, furled on the boom
  // moored; no rope across open sea and no pole: the skipper sits at the tiller
  // (B.back: the crossing home, the boat turned bow to the near landing, its wake behind it to the east; iq-m5-216)
  const sail = !!F.sail, rot = B.back ? 2 : 0, A = sail ? art(F.boat || 'gullsmack', faced(crossing ? 0 : 1, rot)) : art(F.boat || 'ferryboat', faced(poling ? 0 : 1, rot)), ox = B.x - F.len/2, oy = B.y - 1;
  const bob = now => Math.round(Math.sin(now*1.6 + 1.1)*.9);
  const ringPt = now => [B.x, B.y - .7, 20 + bob(now)];
  const stage = [], stageGround = [];
  // the boat, just behind whoever stands in it
  stage.push({x: ox, y: oy, dk: F.len/2 + 1 - 1.2, draw: (g, x, y, now) => { g.drawImage(A.cv, Math.round(x + A.ox), Math.round(y + A.oy) + bob(now)); }});
  // the rope: post to ring to post, sagging, upstream of the boat (drawn before anyone on the water)
  const [pa, pb] = F.posts, top = F.rope + 5;
  if (!sail) stage.push({x: pa[0], y: pa[1], dk: -.4, draw: (g, x, y, now, H) => { const S = H.S, r = ringPt(now);
    const seg = (p, q, za, zb, sag) => { const P = []; for (let k = 0; k <= 16; k++){ const t = k/16, [sx, sy] = S(p[0] + (q[0] - p[0])*t, p[1] + (q[1] - p[1])*t); P.push([sx, sy - (za + (zb - za)*t) + sag*4*t*(1 - t)]); } return P; };
    const line = (P, c, dy) => { g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); P.forEach(([px, py], i) => i ? g.lineTo(Math.round(px) + .5, Math.round(py + dy) + .5) : g.moveTo(Math.round(px) + .5, Math.round(py + dy) + .5)); g.stroke(); };
    for (const P of [seg(pa, r, top, r[2], 6), seg(r, pb, r[2], top, 6)]){ line(P, ROPE_D, 1); line(P, ROPE, 0); } }});
  // the pole, while he poles: set astern, pushed, swung forward and set again
  if (man && poling && !sail) stage.push({x: man.x, y: man.y, dk: .02, draw: (g, x, y, now, H) => { const S = H.S, ph = (now*.55) % 1, push = ph < .7 ? ph/.7 : 1 - (ph - .7)/.3;
    const [hx, hy] = [x + 4, y - 22 - (man.lift || 0)], wx = man.x - .35 - push*.75, [tx, ty] = S(wx, man.y + .55);
    const inW = ph < .7, ex = inW ? tx : hx + (tx - hx)*.55, ey = inW ? ty + 2 : hy + (ty - hy)*.5;
    g.strokeStyle = '#6c4c2c'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(hx - 6, hy - 8); g.lineTo(ex, ey); g.stroke();
    g.strokeStyle = '#c49a6a'; g.lineWidth = .7; g.beginPath(); g.moveTo(hx - 6, hy - 9); g.lineTo(ex - .5, ey - 1); g.stroke(); }});
  // on the water: the boat's shadow, the wet line at the hull, the ripples off it, the wake, the rope's shadow
  stageGround.push((g, now, H) => { const S = H.S;
    if (A.sh){ const [x, y] = S(ox, oy); g.drawImage(A.sh.cv, Math.round(x + A.sh.ox), Math.round(y + A.sh.oy)); }
    const hx0 = B.x - F.len/2 + .42, hx1 = B.x + F.len/2 - .42, hy0 = B.y - .8, hy1 = B.y + .8;
    const ring = (e, a, dash) => { const P = [[hx0 - e - .38, B.y], [hx0 - e, hy0 - e], [hx1 + e, hy0 - e], [hx1 + e + .38, B.y], [hx1 + e, hy1 + e], [hx0 - e, hy1 + e]].map(([u, v]) => S(u, v));
      g.strokeStyle = FOAM + a + ')'; g.lineWidth = 1; g.setLineDash(dash); g.lineDashOffset = -now*6; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(Math.round(x) + .5, Math.round(y) + .5) : g.moveTo(Math.round(x) + .5, Math.round(y) + .5)); g.closePath(); g.stroke(); g.setLineDash([]); };
    ring(.06, .55, [5, 2, 2, 3]);
    for (let k = 0; k < 2; k++){ const t = ((now*.35 + k*.5) % 1); ring(.12 + t*.55, (.32*(1 - t)).toFixed(3), [3, 4]); }
    if (crossing){ for (let k = 0; k < 6; k++){ const t = ((now*.8 + k/6) % 1), u = B.back ? B.x + F.len/2 + .2 + t*2.2 : B.x - F.len/2 - .2 - t*2.2, w = .35 + t*.9, a = (.38*(1 - t)).toFixed(3);
        for (const sg of [-1, 1]){ const [x, y] = S(u, B.y + sg*w); g.fillStyle = FOAM + a + ')'; g.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); } } }
    if (man && poling && !sail){ const ph = (now*.55) % 1; if (ph < .7){ const push = ph/.7, [x, y] = S(man.x - .35 - push*.75, man.y + .55), r = 2 + push*5; g.strokeStyle = FOAM + (.5*(1 - push)).toFixed(3) + ')'; g.beginPath(); g.ellipse(x, y + 2, r, r/2, 0, 0, 7); g.stroke(); } }
    // the rope's shadow on the water, faint, cast along the sun
    if (sail) return;
    const r = ringPt(now); g.strokeStyle = SHADOW + '.22)'; g.lineWidth = 1; g.beginPath();
    for (let k = 0; k <= 24; k++){ const t = k/24, p = t < .5 ? [pa[0] + (r[0] - pa[0])*t*2, pa[1] + (r[1] - pa[1])*t*2] : [r[0] + (pb[0] - r[0])*(t - .5)*2, r[1] + (pb[1] - r[1])*(t - .5)*2], [x, y] = S(p[0] + .9, p[1] + .35); k ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); });
  return {stage, stageGround};
}
