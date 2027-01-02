/* A deck on the water, drawn (iq-m5-256, the water's own scenes; sim/deckmap.js lays the map and nothing here changes
   where anybody stands). The deck's planks are the scene's floor (view/ground.js paints them); round them one hull
   (view/boats.js deckHull), reworked 29 Dec (the user: "relook into how vessels behave and its shading fits"):
     - she stands out of the water: deck, people and all that is on it are lifted by her freeboard (DECKS.F), and ride the
       swell together (iq-m5-264: a slow heave, pitch and roll, HEAVE; much less at the quay; still under reduce motion),
       so nothing on board slides against the planks; the water and its wet line stay where the water is;
     - the hull's far side, stern and floors behind everyone, the near side in front of them, painted in the water mode of
       view/propart.js: a wet band, a broken reflection, a still shade on the water;
     - under way her sails draw (reefed in a storm), the canvas working in the wind, with a bow wave, a wake and, in rough
       weather, spray over the bow; at the quay they are stowed on their booms, she lies to her lines, a boat tied by her;
     - at the quay the gangway slopes from the stone up to the deck, and whoever crosses walks up it.
   Cosmetic only: reads the scene, never changes what happens. */
import { art } from './propart.js';
import { faced } from '../world/catalogue.js';
import { stillWater } from './waterlap.js';
import { DECKS, deckPlan, rigSteps, boatSteps } from './boats.js';
import { SAIL_FRAMES } from './sails.js';

/* how the deck rides the water, in screen pixels: the heave (the whole hull up and down) and the tilt (how far the ends rise
   and fall against the middle, pitch and roll seen together), a slow swell of two waves; a riverboat barely, a ship more,
   the wind and a storm adding to it, moored at the quay much less; never more than max */
export const HEAVE = {river: {heave: .6, tilt: .7, period: 6.4}, sea: {heave: 1.4, tilt: 1.7, period: 8.2}, wind: .7, storm: .9, moored: .4, max: 3};
const PREV = new WeakMap();
export function swell(V, sea, sky){ const T = HEAVE[sea ? 'sea' : 'river'], wx = sky || {}, k = (1 + HEAVE.wind*(wx.wind || 0) + HEAVE.storm*(wx.storm || 0))*(V.quay != null ? HEAVE.moored : 1), w = 2*Math.PI/T.period;
  return t => ({h: k*T.heave*(Math.sin(t*w + .4)*.7 + Math.sin(t*w*1.63 + 2.1)*.3), a: k*T.tilt*(Math.sin(t*w*.83 + 1.3)*.65 + Math.sin(t*w*1.37 + .2)*.35)}); }
/* the deck's lift in whole pixels at a point of the hull: rel -1 at the stern, 1 at the stem (along the hull, as it falls on the screen) */
const liftOf = (M, rel) => Math.max(-HEAVE.max, Math.min(HEAVE.max, Math.round(M.h + M.a*Math.max(-1, Math.min(1, rel)))));      /* (the freeboard is laid on top of it: M.f) */
/* one point's place along the hull (world cells): the hull runs along x, so on the screen along x - y */
const relOf = (V, x, y) => ((x - y) - (V.x + V.w/2 - (V.y + V.h/2)))/(V.w/2);
export const onDeck = (V, x, y) => x >= V.deck[0] && x < V.deck[2] && y >= V.deck[1] - .15 && y < V.deck[3] + .15;
/* an image drawn at (X, Y) on the screen in upright strips, each lifted by the deck under it (runs of the same lift drawn at once) */
function sliced(g, cv, X, Y, sx0, sw, Sc, Shalf, M, sy0 = 0, sh){ const h = sh == null ? cv.height : sh; let a = 0, la = null;
  for (let i = 0; i <= sw; i++){ const L = i < sw ? liftOf(M, (X + i - Sc)/Shalf) + (M.f || 0) : null;
    if (L !== la){ if (la != null && i > a) g.drawImage(cv, sx0 + a, sy0, i - a, h, X + a, Y - la, i - a, h); a = i; la = L; } } }
const FOAM = 'rgba(214,236,246,', WATER = 'rgba(70,118,142,', SHADOW = 'rgba(20,16,34,', ROPE = '#8c7350';
/* her outline at the water, and its near half, stern to stem (cells): her plan drawn in a little by her flare */
const WET = .14, sideOf = (V, sg) => deckPlan(V.kind).map(([u, w]) => [V.x + u, V.y + V.h/2 + sg*Math.max(0, w - WET)]);
const outline = V => [...sideOf(V, -1), ...sideOf(V, 1).reverse()], nearLine = V => sideOf(V, 1);
/* pictures painted a slice at a time while the scene opens (her rigging and sails, the boat by the quay) */
const RIG = new WeakMap();
/* how her canvas hangs: stowed at the quay, reefed in a storm, slack in a still fog, else drawing; the weather turning, it
   is changed once the new pictures are painted */
const setOf = (V, sky = {}) => V.quay != null ? 3 : (sky.storm > .35 || sky.k === 'storm') ? 2 : sky.fog > .3 && (sky.wind || 0) < .25 ? 4 : 1;
function rigOf(V, sky){ let R = RIG.get(V); const st = setOf(V, sky);
  if (!R) RIG.set(V, R = {sails: [], jobs: [['ropes', rigSteps(V.kind, 0)]].concat(V.quay != null ? [['boat', boatSteps('row', 1, 0, 8)]] : [])});
  if (st !== R.want){ R.want = st; R.jobs = R.jobs.filter(j => typeof j[0] === 'string'); for (let f = 0; f < (st === 3 ? 1 : SAIL_FRAMES); f++) R.jobs.push([f, rigSteps(V.kind, st, f)]); }
  const end = performance.now() + 3; while (R.jobs.length && performance.now() < end){ const [k, j] = R.jobs[0], q = j.next(); if (!q.done) continue;
    if (typeof k === 'string') R[k] = q.value; else { if (!k){ R.sails = []; R.st = R.want; } R.sails.push(q.value); } R.jobs.shift(); }
  return R; }
const line = (g, a, b, sag, col) => { const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])))); g.fillStyle = col; for (let i = 0; i <= n; i++){ const t = i/n; g.fillRect(Math.round(a[0] + (b[0] - a[0])*t), Math.round(a[1] + (b[1] - a[1])*t + sag*4*t*(1 - t)), 1, 1); } };

export function deckStage(sr, sky, vt){
  const d = sr.d, V = d.vessel; if (!V) return null;
  const Q = DECKS[V.kind], q = V.quay != null ? 2 : 0, far = art(V.kind, faced(q, 0)), near = art(V.kind, faced(1 | q, 0), null, 'afloat'), cx = V.x + V.w/2, cy = V.y + V.h/2;
  const pin = globalThis.__IQ_HEAVE, wx = (pin && pin.sky) || sky || {}, still = stillWater(), T = now => still ? 0 : now, M0 = still ? {h: 0, a: 0} : swell(V, sea(d), wx)(pin && pin.t != null ? pin.t : vt || 0);      /* (the shots tool pins a moment and a weather: tools/shots264.cjs) */
  const MD = {h: M0.h, a: M0.a, f: Q.F}, R = rigOf(V, wx), rough = Math.min(1, .6*(wx.wind || 0) + (wx.storm || 0));
  // everyone on the deck rides it: drawn lifted by the deck under their feet, body, shadow and bar (view/world.js e.heave); on the gangway, by how far up it they are
  const gy = Math.floor(cy), gangK = (x, y) => V.quay != null && x >= V.quay - .1 && x < V.deck[0] && Math.abs(y - gy) < 1.3 ? (x - V.quay + .1)/(V.deck[0] - V.quay + .1) : 0;
  const liftAt = (x, y) => { const k = onDeck(V, x, y) ? 1 : gangK(x, y); return k ? Math.round(k*(Q.F + liftOf(M0, relOf(V, x, y)))) : 0; };
  for (const e of [...sr.heroes, ...(sr.npcs || []), ...(sr.foes || [])]) e.heave = liftAt(e.x, e.y);
  const geo = H => { const [Sc] = H.S(cx, cy), [Se] = H.S(V.x + V.w, cy); return [Sc, Math.max(1, Se - Sc)]; };
  const at = (A, g, H, M = M0) => { const [x, y] = H.S(V.x, V.y), [Sc, Sh] = geo(H), X = Math.round(x + A.ox), Y = Math.round(y + A.oy); sliced(g, A.cv, X, Y, 0, A.cv.width, Sc, Sh, M); };
  const up = (H, x, y, z = 0) => { const [X, Y] = H.S(x, y); return [X, Y - z - liftOf(M0, relOf(V, x, y))]; }, nearK = V.x + V.w + V.y + V.h + .4;
  const stage = [
    {x: cx, y: cy, dk: (V.x + V.y - .6) - (cx + cy), draw: (g, x, y, now, H) => at(far, g, H)},
    {x: cx, y: cy, dk: nearK - (cx + cy), draw: (g, x, y, now, H) => { at(near, g, H);
      // the water against the near side, where the water is: she rides up and down behind it
      const S = H.S, P = nearLine(V).map(([u, v]) => S(u, v)), t = T(now), top = i => 1 + Math.round(Math.sin(t*1.9 + i*1.7)*.6 + rough*Math.sin(t*2.6 + i)*1.2);
      g.fillStyle = WATER + '.55)'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(Math.round(x), Math.round(y) - top(i)) : g.moveTo(Math.round(x), Math.round(y) - top(i)));
      for (let i = P.length - 1; i >= 0; i--){ const [x, y] = P[i]; g.lineTo(Math.round(x), Math.round(y) + 2); } g.closePath(); g.fill();
      foamSide(g, P, t, V.quay != null ? .3 : .75, top); if (V.quay == null && !still) spray(g, H, V, t, rough); }},
    /* the ropes and the canvas last: every foot of it is over people's heads; the canvas works in the wind, a few pictures over and over (view/sails.js) */
    {x: cx, y: cy, dk: nearK + .1 - (cx + cy), draw: (g, x, y, now, H) => { if (R.ropes) at(R.ropes, g, H, MD); const n = R.sails.length; if (n) at(R.sails[still ? 0 : Math.floor(T(now)*(R.st === 2 ? 11 : R.st === 4 ? 1.6 : 5)) % n], g, H, MD); }}];
  if (V.quay != null){ const gx = V.quay, ex = V.deck[0] + .25;
    // the gangway, from the stone up to the deck: two planks with their cleats, and its rail ropes on their posts
    stage.push({x: gx + .5, y: gy, dk: -1.4, draw: (g, x, y, now, H) => { const a = [H.S(gx - .3, gy - .85), H.S(gx - .3, gy + .85)], z = liftAt(ex, gy), b = [H.S(ex, gy - .85), H.S(ex, gy + .85)].map(p => [p[0], p[1] - z]), mix = (p, r, t) => [p[0] + (r[0] - p[0])*t, p[1] + (r[1] - p[1])*t];
      const quad = (p, col) => { g.fillStyle = col; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(Math.round(x), Math.round(y)) : g.moveTo(Math.round(x), Math.round(y))); g.closePath(); g.fill(); };
      quad([a[1], b[1], [b[1][0], b[1][1] + 3], [a[1][0], a[1][1] + 3]], '#3a2a1e'); quad([a[0], b[0], b[1], a[1]], '#8a6a48'); line(g, mix(a[0], a[1], .5), mix(b[0], b[1], .5), 0, '#5c4330'); line(g, a[0], b[0], 0, '#a88560');
      for (let k = 1; k < 7; k++) line(g, mix(a[0], b[0], k/7), mix(a[1], b[1], k/7), 0, '#6d5138'); }});
    stage.push({x: gx + .5, y: gy, dk: .9, draw: (g, x, y, now, H) => { const z = liftAt(ex, gy); for (const v of [gy - 1, gy + 1]){ const a = H.S(gx - .4, v), b = H.S(ex, v), A = [a[0], a[1] - 10], B = [b[0], b[1] - z - 10]; for (const [p, r] of [[a, A], [[b[0], b[1] - z], B]]) line(g, p, r, 0, '#6d5138'); line(g, A, B, 3, ROPE); } }});
    // her lines to the posts on the quay, hanging and tightening as she rides, and a rowing boat lying along the wall
    const posts = (d.objs || []).filter(o => o.type === 'mooring');
    stage.push({x: gx + .5, y: V.y + V.h, dk: 6, draw: (g, x, y, now, H) => { posts.forEach((o, i) => { const north = o.y < cy, a = H.S(o.x + .5, o.y + .5), sv = north ? V.y + .3 : V.y + V.h - .1, pull = still ? 0 : Math.sin(T(now)*.7 + i)*1.6;
      for (const u of [V.x + .9, V.x + 6]) line(g, [a[0], a[1] - 9], up(H, u, sv, Q.F + Q.side), (u > V.x + 3 ? 9 : 5) + pull, ROPE); }); }});
    const by = Math.min(d.H - 6, V.y + V.h + 5.2), bx = gx + 1.05, bob = now => still ? 0 : Math.round(Math.sin(T(now)*1.5 + 2)*.8);
    stage.push({x: bx, y: by, dk: 0, draw: (g, x, y, now, H) => { const A = R.boat; if (!A) return; const [sx, sy] = H.S(bx - A.mid, by - A.mid); g.drawImage(A.cv, Math.round(sx + A.ox), Math.round(sy + A.oy) - bob(now)); const p = H.S(gx - .2, by - 2.4), e = H.S(bx, by - 1.3); line(g, [p[0], p[1] - 1], [e[0], e[1] - 9 - bob(now)], 3, ROPE); }});
    R.at = [bx, by]; }
  const stageGround = [(g, now, H) => { const S = H.S, t = T(now), [Sc, Sh] = geo(H);
    // the deck's own planks (and the shadows baked on them) lifted with it: the painted deck taken up from the ground just
    // drawn, the water put back under where it lay, then laid down again strip by strip at its lift
    { const [x0, y0, x1, y1] = V.deck, C = [S(x0, y0), S(x1, y0), S(x1, y1), S(x0, y1)], bx = Math.floor(Math.min(...C.map(p => p[0]))) - 1, by = Math.floor(Math.min(...C.map(p => p[1]))) - 1,
        bw = Math.ceil(Math.max(...C.map(p => p[0]))) + 1 - bx, bh = Math.ceil(Math.max(...C.map(p => p[1]))) + 1 - by;
      let cv = PREV.get(V); if (!cv){ cv = document.createElement('canvas'); PREV.set(V, cv); } if (cv.width !== bw || cv.height !== bh){ cv.width = bw; cv.height = bh; }
      const c = cv.getContext('2d'); c.clearRect(0, 0, bw, bh); c.save(); c.beginPath(); C.forEach(([x, y], i) => i ? c.lineTo(x - bx, y - by) : c.moveTo(x - bx, y - by)); c.closePath(); c.clip(); c.drawImage(g.canvas, bx, by, bw, bh, 0, 0, bw, bh); c.restore();
      g.save(); g.beginPath(); C.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = sea(d) ? '#24435c' : '#2f5650'; g.fill(); g.restore();
      if (near.sh){ const [x, y] = S(V.x, V.y); g.drawImage(near.sh.cv, Math.round(x + near.sh.ox), Math.round(y + near.sh.oy)); }
      if (V.quay == null) wake(g, S, V, t, rough);
      sliced(g, cv, bx, by, 0, bw, Sc, Sh, MD); }
    if (R.boat && R.at && R.boat.sh){ const A = R.boat, [x, y] = S(R.at[0] - A.mid, R.at[1] - A.mid); g.drawImage(A.sh.cv, Math.round(x + A.sh.ox), Math.round(y + A.sh.oy)); } }];
  return {stage, stageGround, heaveAt: liftAt};
}
const sea = d => d.afloat === 'sea';
/* the broken line of foam where the water meets her side, running aft */
function foamSide(g, P, t, a, top){ let run = 0; for (let i = 1; i < P.length; i++){ const [x0, y0] = P[i - 1], [x1, y1] = P[i], n = Math.max(1, Math.round(Math.abs(x1 - x0))); for (let k = 0; k < n; k++, run++){ const f = Math.sin((run + t*22)*.23) + Math.sin((run + t*22)*.091 + 1.3); if (f < -.2) continue;
    g.fillStyle = FOAM + (f > 1 ? a : a*.55).toFixed(2) + ')'; g.fillRect(Math.round(x0 + (x1 - x0)*k/n), Math.round(y0 + (y1 - y0)*k/n - top(i)*(k/n) - top(i - 1)*(1 - k/n)), 1, f > 1.5 ? 2 : 1); } } }
/* under way: the smooth pale road she leaves astern, the bow wave opening either side of her, foam running along both */
const hk = (k, q) => { const v = Math.sin(k*127.1 + q*311.7)*43758.5453; return v - Math.floor(v); };
function wake(g, S, V, t, rough){ const cy = V.y + V.h/2, x0 = V.x + .4, LEN = 18, dash = (u, v, w, a, h = 1) => { const [x, y] = S(u, v); g.fillStyle = FOAM + a.toFixed(3) + ')'; g.fillRect(Math.round(x - w/2), Math.round(y), w, h); };
  for (let q = 1; q <= 4; q++) for (let k = 0; k < 9; k++){ const a = k/9, b = (k + 1)/9, w = f => V.h*(.14 + f*.2)*(q*.42 + .1), P = [S(x0 - a*LEN, cy - w(a)), S(x0 - b*LEN, cy - w(b)), S(x0 - b*LEN, cy + w(b)), S(x0 - a*LEN, cy + w(a))]; g.fillStyle = FOAM + (.07*(1 - a)).toFixed(3) + ')'; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
  for (let k = 0; k < 130; k++){ const f = (t*.085 + hk(k, 1)) % 1, e = hk(k, 2)*2 - 1, v = e*Math.abs(e)**.3*V.h*(.3 + f*.34); dash(x0 - f*LEN, cy + v, 2 + Math.round(hk(k, 3)*5*(1 - f)), (.75 + rough*.2)*(1 - f)**1.3, f < .12 && k & 1 ? 2 : 1); }      // the churned water behind her
  const bx = V.x + V.w - .1, plan = deckPlan(V.kind), halfAt = u => { const a = u - V.x; if (a <= plan[0][0]) return plan[0][1]; for (let i = 1; i < plan.length; i++) if (a <= plan[i][0]) return plan[i - 1][1] + (plan[i][1] - plan[i - 1][1])*(a - plan[i - 1][0])/(plan[i][0] - plan[i - 1][0]); return 0; };
  for (const sg of [-1, 1]) for (let j = 0; j < 3; j++) for (let k = 0; k < 110; k++){ const f = (k + .5*(j & 1))/110, run = Math.sin(k*.55 + t*5 + j*2) + Math.sin(k*.23 + t*2.3 + j), u = bx - f*(V.w + 6), v = halfAt(u) + Math.min(.35, f*5) + f*(3.4 + j*2) + j*.22 - .1; if (run < (j ? .1 : -1) + f*.9) continue;
      dash(u, cy + sg*v, j ? 3 : 4, (j ? .5 : .9)*(1 - f*.92)*(run > .7 ? 1 : .65), !j && f < .3 ? 2 : 1); }      // the bow wave, its crest and two lesser ones after it
  for (let k = 0; k < 60; k++){ const f = (t*.2 + hk(k, 5)) % 1, sg = k & 1 ? 1 : -1; dash(bx - f*V.w*.8, cy + sg*(halfAt(bx - f*V.w*.8) + .1 + hk(k, 6)*(.5 + f*1.8)), 2 + (k % 3), .8*(1 - f)); }
  for (let k = 0; k < 14; k++){ const f = (t*(.1 + rough*.06) + hk(k, 7)) % 1, u = V.x + V.w + 9 - f*(V.w + 18), v = cy + (hk(k, 8) - .5)*24; if (Math.abs(v - cy) < V.h/2 + 3) continue; const a = .22*Math.sin(f*Math.PI)*(1 + rough); dash(u, v, 9, a); dash(u - .1, v + .12, 5, a); } }
/* the water she throws up at the bow: a low curl always; when it is rough a sheet of spray at each plunge, flung out and
   falling back along her side and over the rail */
function spray(g, H, V, t, rough){ const cy = V.y + V.h/2, bx = V.x + V.w - .15, put = (u, v, z, w, a) => { const [x, y] = H.S(u, v); g.fillStyle = FOAM + a.toFixed(2) + ')'; g.fillRect(Math.round(x), Math.round(y - z), w, w); };
  for (let k = 0; k < 26; k++){ const f = (t*1.3 + hk(k, 1)) % 1; put(bx - f*2.2, cy + .25 + f*2.1 + hk(k, 2)*.3, 5*4*f*(1 - f)*hk(k, 3) + 1, f < .4 ? 2 : 1, .85*(1 - f)); }
  if (rough > .3){ const per = 2.7, ph = (t % per)/per, n = Math.round(130*rough), seed = Math.floor(t/per);      // a plunge every few seconds
    if (ph < .62) for (let k = 0; k < n; k++){ const f = ph/.62*(1.25 - hk(k, 4)*.4) - hk(k, 5)*.12; if (f < 0 || f > 1) continue; const sg = hk(k, 6) < .68 ? 1 : -1, s0 = hk(k + seed, 7), u = bx - s0*1.4 - f*(.8 + 2.4*hk(k, 8)), v = cy + sg*(.15 + s0*1.2 + f*(.5 + 1.6*hk(k, 9)));
      put(u, v, (8 + (30*rough)*hk(k + seed, 10))*4*f*(1 - f), f < .35 && k % 5 === 0 ? 3 : f < .6 && k % 3 === 0 ? 2 : 1, .95*(1 - f*.75)); } } }
