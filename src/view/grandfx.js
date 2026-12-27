/* The great casts (the user, 11 Dec: "high level skills should be visually awe-ing and you feel it", "especially for
   mages that use the elements", then "you decide what looks the flashiest and coolest without causing screen freezing or
   massive frame drops"). A Mastery, Legendary or Ascended cast (stature 2, 3, 4, view/stature.js) becomes an event in its
   element, on top of its own layers (view/spells.js), in place of the thin rune circle and the echo ring:
     2 Mastery    a wind-up at the hand, one strike in the element, a local flash, a soft mark on the floor for 2.5 s;
     3 Legendary  a longer wind-up, three strikes, the whole room turned toward the element, a mark for 4.5 s, a boom;
     4 Ascended   a held beat, five strikes spread wide, the room turned harder, a band of light sweeping the whole view,
                  the element across the whole screen (embers, snow, rain, flakes), a mark for 6 s.
   Each element its own strike: fire and dawn meteors from the sky, frost ice bursting from the floor, storm forked
   lightning from a cloud, wind a cyclone, arcane shards converging, void, shadow and soul a tear pulling the light in,
   moon falling stars, holy shafts of light, fel and poison a blight that catches, blood a crimson burst, earth and steel
   the floor splitting, nature thorns, song waves of sound; a friend's great cast rises in gold over the Company.
   The budget (the user's phone runs hot in battles, iq-m5-287): one stature 3 or 4 event at a time (another drawn at 2
   while it plays); particles are no objects at all, each a function of the cast's seed and its index, capped by the
   quality's parts (two thirds on the battery saver), marks a little shorter on the saver; every glow and flash from the
   one budget of light (view/fxbudget.js), so it never washes out; the room's turn is a darkening (multiply), never added
   light; the shake from the one shake budget. Marks on the floor are soft blobs with uneven edges, never cut straight,
   never on water, and they fade with the fight. View only: the sim, the fight and its clocks are never touched. */
import { takeFlash } from './fxbudget.js';
import { kickShake, wetAt } from './stature.js';
import { Q, QUALITY, denseK, sparks } from './quality.js';
import { glow } from './spells.js';

const TAU = Math.PI*2, r0 = Math.round, clamp = k => k < 0 ? 0 : k > 1 ? 1 : k, ease = k => 1 - (1 - k)*(1 - k), bell = k => Math.sin(clamp(k)*Math.PI), seg = (t, a, b) => clamp((t - a)/(b - a));
const RC = new Map(); const rgba = (c, a) => { const q = r0(clamp(a)*64), key = c + '|' + q; let v = RC.get(key); if (!v){ v = `rgba(${c},${(q/64).toFixed(3)})`; if (RC.size > 3000) RC.clear(); RC.set(key, v); } return v; };
function hash(a, b){ let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h & 0xffff)/65535; }
const add = g => { g.globalCompositeOperation = 'lighter'; }, paint = g => { g.globalCompositeOperation = 'source-over'; };
const px = (g, x, y, w, h, c, a) => { if (a <= .01) return; g.fillStyle = rgba(c, a); g.fillRect(r0(x), r0(y), w, h); };
const line = (g, x0, y0, x1, y1, c, a, w) => { if (a <= .01) return; g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const poly = (g, P, c, a) => { if (a <= .01) return; g.fillStyle = rgba(c, a); g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };

/* the tiers' numbers (by stature 2, 3, 4): the wind-up's length, the strikes and their spacing, the room's turn, the marks */
export const GRAND = {windup: [0, 0, .22, .34, .46], strikes: [0, 0, 1, 3, 5], gap: .11, spread: [0, 0, .5, 1.1, 1.9], grade: [0, 0, 0, .34, .5], gradeHold: [0, 0, 0, .9, 1.4],
  mark: [0, 0, 2.5, 4.5, 6], markSaver: .7, sweep: 4, ambient: 4, shake: [0, 0, 1, 2, 2], flash: [0, 0, .02, .03, .04], cap: 1, marks: 14, fightEnd: .8};
/* each element's strike, the colour the room turns toward (a multiply: darker and tinted, never lighter) and its mark */
const PIECE = {fire: 'meteor', dawn: 'meteor', frost: 'ice', storm: 'lightning', wind: 'gale', arcane: 'shards', spirit: 'shards', void: 'rift', shadow: 'rift', soul: 'rift',
  moon: 'stars', holy: 'sunfall', fel: 'blight', poison: 'blight', blood: 'blood', earth: 'quake', steel: 'quake', nature: 'thorns', song: 'waves'};
const TURN = {meteor: '205,140,120', ice: '160,190,235', lightning: '140,140,200', gale: '170,190,200', shards: '170,140,215', rift: '110,96,140', stars: '140,155,220', sunfall: '235,205,160',
  blight: '150,185,140', blood: '200,120,120', quake: '190,165,140', thorns: '150,185,140', waves: '235,175,195', blessing: '250,220,170'};

/* the warps a strike makes on the chip (view only): the ring's reach in pixels and its push by stature, its run (s); the heat's
   sway over a fire or dawn strike's mark while it burns, and its reach (of the mark's) */
export const WARPS = {r: [0, 0, 14, 20, 26], amp: [0, 0, 1.2, 1.6, 2], ring: .7, hazeAmp: 1, hazeR: .9};
const HOT = new Set(['meteor', 'sunfall']);
/* how long a great cast lasts, so its last strike plays out (view/spells.js spellIngest) */
export const grandLife = st => st >= 2 ? GRAND.windup[st] + (GRAND.strikes[st] - 1)*GRAND.gap + .95 : 0;

/* the one great event at a time, and the room's turn for this frame (set by the cast that holds it, drawn by grandFrame) */
const GR = {holder: null, until: 0, turn: null, sweep: null};
export const GRSTAT = {events: 0, downgraded: 0, marks: 0, parts: 0};
/* the marks on the floor (world cells, so they stay put as the camera moves) */
export const DECALS = [];

/* ------------------------------------------------------------------ one great cast, every frame (from view/spells.js
   drawSpell, after its own layers). C is the cast's frame (spells.js), st its stature, el its element's name */
export function grand(C, st, el){
  const {g, f, now, S, P} = C, s = f.t;
  if (st >= 3){ if (GR.holder && GR.holder !== f && GR.until > now) { if (!f.grDown){ f.grDown = true; GRSTAT.downgraded++; } st = 2; }
    else { if (GR.holder !== f) GRSTAT.events++; GR.holder = f; GR.until = now + Math.max(.2, f.life - s) + .4; } }
  const friend = C.side === 'friend', piece = friend ? 'blessing' : PIECE[el] || 'shards', R = C.R;      // (a friend's great cast in its own element's light: a berserker's wrath in fire, a mage's form in arcane, a cleric's miracle in gold)
  let W = GRAND.windup[st], n = GRAND.strikes[st];
  /* where the strikes land, in world cells, fixed at the first frame: on the foes struck (or friends blessed), then round them */
  if (!f.gw){ const q = k => hash(f.seed*7 + k, st), base = (friend ? C.allies : C.foes).map(([, , e]) => e && P ? P(e) : null).filter(Boolean);
    if (!base.length) base.push(friend ? P(C.caster) : [f.tx, f.ty]); f.gw = [];
    for (let i = 0; i < n; i++){ const [bx, by] = base[i % base.length], sp = i < base.length ? GRAND.spread[st]*.25 : GRAND.spread[st]; f.gw.push([bx + (q(i*2) - .5)*2*sp, by + (q(i*2 + 1) - .5)*2*sp]); }
    f.gwc = base.reduce((a, b) => [a[0] + b[0]/base.length, a[1] + b[1]/base.length], [0, 0]); f.gst = st; f.gdone = 0; }
  if (f.gst !== st) f.gst = Math.min(f.gst, st);
  st = f.gst; W = GRAND.windup[st]; n = GRAND.strikes[st];      // (a cast that gave way to a greater one keeps its own fewer strikes once that one is over, 446)
  const N = Math.max(8, r0(sparks()*denseK()*(st >= 4 ? 1 : .7))), live = C.live, D = {g, S, now, s, st, R, piece, seed: f.seed, live, N, friend, C};
  D.T = i => W + i*GRAND.gap; D.at = i => S(f.gw[i][0], f.gw[i][1]); D.mid = S(f.gwc[0], f.gwc[1]);
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  windup(D, W);
  /* each strike as it lands: its mark on the floor, the shake, the flash (once each) */
  for (let i = 0; i < n; i++){ const t0 = D.T(i); if (s < t0 || f.gdone & (1 << i)) continue; f.gdone |= 1 << i;
    if (i === 0 || st >= 4 && i === n - 1){ kickShake(now, GRAND.shake[st], .25); const a = takeFlash(GRAND.flash[st]*(i ? .7 : 1)); if (a > .002){ g.save(); g.setTransform(1, 0, 0, 1, 0, 0); add(g); g.fillStyle = rgba(R[1], a); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); } }
    mark(f.gw[i][0], f.gw[i][1], piece, st, f.seed + i*31, now, C.run && C.run.d, i); }
  (PIECES[piece] || PIECES.shards)(D, n);
  /* the ripples and the heat (wishlist 1, the fancy skills; on the chip only, Classic keeps today's look): each strike's landing
     sends a ring out through the floor and everyone on it (a fire strike's ground shimmers while its mark burns: drawGrandGlow) */
  if (g.warp) for (let i = 0; i < n; i++){ const a = s - D.T(i); if (a < 0) continue; const [x, y] = D.at(i), R = WARPS.r[st];
    if (a < WARPS.ring) g.warp(x, y, R, 'ripple', WARPS.amp[st]*D.live, ease(a/WARPS.ring), now); }
  if (st >= GRAND.ambient && GR.holder === f) ambient(D, W);
  /* the room's turn and the sweep, for the frame after (grandFrame draws them under every cast) */
  if (st >= 3 && GR.holder === f){ const hold = GRAND.gradeHold[st], k = seg(s, 0, W + .05)*(1 - seg(s, W + hold, W + hold + .6))*live;
    GR.turn = {c: TURN[friend ? PIECE[el] || 'blessing' : piece], k: GRAND.grade[st]*(friend ? .6 : 1)*k, at: now};
    if (st >= GRAND.sweep) GR.sweep = {c: R[1], q: seg(s, W - .05, W + .55), at: now, dir: (f.seed & 1) ? 1 : -1}; }
  g.restore(); }

/* the room turned toward the element, and the Ascended's band of light across the view: drawn at the start of the casts
   (view/world.js), over the floor and every figure, under the casts themselves. Darkening only, then one faint band */
export function grandFrame(g, now, fighting){
  const T = GR.turn; if (!T || now - T.at > .15 || !fighting){ GR.turn = null; return; }
  const W = g.canvas.width, H = g.canvas.height, [r, gg, b] = T.c.split(',').map(Number), k = T.k; if (k > .004){
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${255 - (255 - r)*k | 0},${255 - (255 - gg)*k | 0},${255 - (255 - b)*k | 0})`; g.fillRect(0, 0, W, H); g.restore(); }
  const SW = GR.sweep; if (SW && now - SW.at < .15 && SW.q > 0 && SW.q < 1){ const x = SW.dir > 0 ? -W*.3 + SW.q*W*1.6 : W*1.3 - SW.q*W*1.6, a = takeFlash(.05*bell(SW.q));
    if (a > .003){ g.save(); g.setTransform(1, 0, 0, 1, 0, 0); add(g); const gr = g.createLinearGradient(x - W*.25, 0, x + W*.25, 0); gr.addColorStop(0, rgba(SW.c, 0)); gr.addColorStop(.5, rgba(SW.c, a*2.5)); gr.addColorStop(1, rgba(SW.c, 0)); g.fillStyle = gr; g.fillRect(x - W*.25, 0, W*.5, H); g.restore(); } } }      /* (only the band filled: its gradient is clear at both its edges, so no edge shows) */

/* ------------------------------------------------------------------ the beats every great cast shares */
/* the wind-up: the element drawn spiralling into the hand, the hand's glow growing, a glow on the floor under the caster */
function windup(D, W){ const {g, s, R, C, st, N} = D; if (W <= 0 || s > W + .12) return; const k = seg(s, 0, W), a = (s < W ? 1 : 1 - seg(s, W, W + .12))*D.live, [x, y] = C.hand; add(g);
  const n = Math.min(N, 6 + st*4); for (let i = 0; i < n; i++){ const an = i/n*TAU + i*1.7 + s*3, d = (1 - ease((k + i*.13) % 1))*(18 + st*4) + 2; px(g, x + Math.cos(an)*d, y + Math.sin(an)*d*.7, 1, 1, R[1 + (i % 2)], a*.9); }
  glow(g, x, y, 3 + (5 + st*2)*k, R[1], .55*k*a); glow(g, C.hx, C.hy, 10 + st*5*k, R[2], .3*k*a);
  if (st >= 3) for (let i = 0; i < 5; i++){ const ph = (s*1.4 + i/5) % 1; px(g, C.hx - 8 + (i*4) % 16, C.hy - 2 - ph*34, 1, 2, R[i % 2], a*(1 - ph)); } }
/* the Ascended's hold over the whole view: the element falling or drifting across the screen while the room is turned */
function ambient(D, W){ const {g, s, R, piece, seed, N} = D, cv = g.canvas, Wd = cv.width, Ht = cv.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  const sc = Math.max(1, r0(Wd/420)), a0 = seg(s, W*.5, W + .1)*(1 - seg(s, W + 1.2, W + 1.9))*D.live; if (a0 <= .01){ g.restore(); return; } add(g);
  const line1 = piece === 'lightning' || piece === 'stars'; g.lineWidth = sc;
  for (let ci = 0; ci < 3; ci++){ const c = line1 && piece === 'lightning' ? '170,180,220' : R[ci]; g.fillStyle = g.strokeStyle = `rgb(${c})`;
  for (let i = ci; i < N; i += 3){ const h1 = hash(seed + i, 11), h2 = hash(seed + i, 12), sp = .5 + h2, ph = (s*.35*sp + h1) % 1; let x = h1*Wd, y = ph*Ht;
    if (piece === 'rift'){ const cx = Wd/2, cy = Ht*.47, k = ph; x = cx + (h1*Wd - cx)*(1 - k); y = cy + (h2*Ht - cy)*(1 - k); }
    else if (piece === 'gale' || piece === 'waves') x = (h1*Wd + s*120*sp) % Wd;
    else if (piece === 'blessing' || piece === 'thorns' || piece === 'blight') y = Ht - ph*Ht;
    g.globalAlpha = a0*(.5 + .5*h2)*(line1 ? .6 : 1);
    if (line1){ g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3*sc, y - 10*sc); g.stroke(); } else g.fillRect(r0(x), r0(y), sc, sc); } }
  GRSTAT.parts = Math.max(GRSTAT.parts, N); g.restore(); }

/* ------------------------------------------------------------------ each element's strike */
/* a strike's own clock: q from 0 at its landing to 1 at its end; a fall's from -fall to 0 before it */
const PIECES = {
  meteor(D, n){ const {g, s, R} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i), big = D.st >= 3 ? 1.3 : 1, fall = .3;
      if (s > t0 - fall && s < t0){ const q = 1 - (t0 - s)/fall, mx = x + 46*(1 - q), my = y - 90*(1 - q*q) - 6;
        paint(g); for (let j = 1; j < 7; j++) px(g, mx + j*4, my - j*8, 3, 3, '70,58,60', .35*(1 - j/7)); add(g);
        for (let j = 0; j < 6; j++) line(g, mx, my, mx + 10 + j*3, my - 22 - j*6, R[1 + (j % 3)], .6*(1 - j/6), 3 - j*.4);
        paint(g); poly(g, [[mx - 4*big, my - 2], [mx - 1, my - 5*big], [mx + 4*big, my - 3], [mx + 3, my + 3*big], [mx - 2, my + 3]], '70,40,34', 1); add(g); px(g, mx - 2, my - 2, 3, 2, R[1], .9); glow(g, mx, my, 12*big, R[2], .7);
        paint(g); g.fillStyle = rgba('20,12,10', .35*q); g.beginPath(); g.ellipse(x, y, 4 + 8*q, 2 + 4*q, 0, 0, TAU); g.fill(); add(g); }
      const q = seg(s, t0, t0 + .7); if (q <= 0 || q >= 1) continue; add(g);
      glow(g, x, y - 6, (22 + 10*D.st)*(1 - q*.4), R[1], .9*(1 - q)); const h = 34*bell(seg(s, t0, t0 + .45))*big; for (let j = 0; j < 3; j++) line(g, x - 3 + j*3, y, x - 3 + j*3 + Math.sin(s*30 + j)*1.5, y - h*(1 - j*.2), R[1 + j], .55*(1 - q), 3);
      for (let j = 0; j < 10; j++){ const h1 = hash(D.seed + i*13 + j, 3), an = h1*TAU, sp = 30 + 50*hash(D.seed + j, i), age = s - t0, xx = x + Math.cos(an)*sp*age, yy = y - 4 + Math.sin(an)*sp*age*.5 - (60 - 140*age)*age;
        px(g, xx, yy, 1 + (j % 3 === 0), 1 + (j % 3 === 0), j % 2 ? R[2] : '120,92,70', 1 - q); } } },
  ice(D, n){ const {g, s, R} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i), q = seg(s, t0, t0 + .9); if (s < t0 - .12) continue;
      if (s < t0){ paint(g); for (let j = 0; j < 5; j++) px(g, x - 10 + j*5, y + (j % 2), 3, 1, R[2], .6); continue; } if (q >= 1) continue;
      const up = ease(seg(s, t0, t0 + .1)), down = seg(s, t0 + .55, t0 + .9), H = (14 + 6*D.st)*up*(1 - down*.4), a = 1 - down;
      for (let j = 0; j < 5 + D.st; j++){ const h1 = hash(D.seed + i*7, j), dx = (h1 - .5)*(18 + 4*D.st), hh = H*(.45 + .55*hash(j, D.seed)), w = 2 + (j % 3), bx = x + dx, by = y + (hash(j, i) - .5)*6, lean = (h1 - .5)*6;
        paint(g); poly(g, [[bx - w, by], [bx + lean, by - hh], [bx + w, by]], R[3], .9*a); poly(g, [[bx - w + 1, by], [bx + lean, by - hh], [bx, by]], R[1], .85*a); add(g); px(g, bx + lean, by - hh, 1, 2, R[0], a); }
      add(g); glow(g, x, y - 8, 20 + 8*D.st, R[1], .6*(1 - q)); for (let j = 0; j < 8; j++){ const an = j/8*TAU, d = 6 + 30*ease(q); px(g, x + Math.cos(an)*d, y - 6 + Math.sin(an)*d*.5 - 8*q, 1, 1, R[0], 1 - q); }
      paint(g); for (let j = 0; j < 3; j++){ const r = 6 + 12*q + j*4; g.fillStyle = rgba('230,240,255', .16*(1 - q)); g.beginPath(); g.ellipse(x + (j - 1)*7, y - 6 - q*8, r, r*.5, 0, 0, TAU); g.fill(); } } },
  lightning(D, n){ const {g, s, R, st} = D, [mx, my] = D.mid, a0 = seg(s, 0, D.T(0))*(1 - seg(s, D.T(n - 1) + .4, D.T(n - 1) + .8))*D.live;
    if (a0 > .01){ paint(g); for (let j = 0; j < 6 + st; j++){ const h1 = hash(D.seed, j), cx = mx + (h1 - .5)*(40 + 16*st), cy = my - 92 + (hash(j, D.seed) - .5)*10, r = 10 + 8*h1 + 2*st; g.fillStyle = rgba('34,30,52', .55*a0); g.beginPath(); g.ellipse(cx, cy, r, r*.45, 0, 0, TAU); g.fill(); }
      add(g); if ((s*9 | 0) % 3 === 0) glow(g, mx + Math.sin(s*7)*20, my - 92, 18, R[2], .35*a0); }
    for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i), q = seg(s, t0, t0 + .32); if (s < t0 || q >= 1) continue; add(g);
      const flick = (s*40 | 0) % 2 ? 1 : .6, P = jag(x + (hash(i, D.seed) - .5)*20, my - 88, x, y - 2, 9, D.seed + i*5 + (s*20 | 0), 16); bolt(g, P, R, (1 - q)*flick, 1 + .3*st);
      for (let b = 0; b < 2; b++){ const [bx, by] = P[2 + b*3], an = 1.2 + b*.8 + (hash(b, i) - .5); bolt(g, jag(bx, by, bx + Math.cos(an)*14, by + Math.sin(an)*12, 4, D.seed + b + i, 5), R, (1 - q)*.6*flick, .6); }
      glow(g, x, y - 4, 24 + 6*st, R[2], .9*(1 - q)); for (let j = 0; j < 6; j++){ const an = j/6*TAU + i, d = 4 + 16*q; line(g, x + Math.cos(an)*d, y + Math.sin(an)*d*.5, x + Math.cos(an)*(d + 5), y + Math.sin(an)*(d + 5)*.5, R[0], 1 - q); } } },
  gale(D, n){ const {g, s, R} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i) - .1, [x, y] = D.at(i), q = seg(s, t0, t0 + 1); if (q <= 0 || q >= 1) continue; const a = bell(q); add(g);
      for (let j = 0; j < 7; j++){ const h = j*7, r = 6 + j*2.2 + 4*D.st*q, an = s*9 + j; g.strokeStyle = rgba(R[1 + (j % 3)], .6*a); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y - h, r, r*.4, 0, an, an + 3.6); g.stroke(); }
      paint(g); for (let j = 0; j < 6; j++){ const an = s*6 + j, r = 8 + j*3; px(g, x + Math.cos(an)*r, y - j*6 + Math.sin(an)*r*.4, 2, 1, '150,130,110', .7*a); } } },
  shards(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i); if (s < t0 - .3) continue; add(g);
      if (s < t0){ const q = 1 - (t0 - s)/.3; for (let j = 0; j < 6; j++){ const an = j/6*TAU + s*4, d = 34*(1 - ease(q)) + 3, sx = x + Math.cos(an)*d, sy = y - 14 + Math.sin(an)*d*.55; poly(g, [[sx, sy - 4], [sx + 2, sy], [sx, sy + 4], [sx - 2, sy]], R[1], .9); line(g, sx, sy, x, y - 14, R[2], .25*q); } glow(g, x, y - 14, 6 + 10*q, R[1], .5*q); continue; }
      const q = seg(s, t0, t0 + .6); if (q >= 1) continue; glow(g, x, y - 12, 18 + 8*st, R[1], .85*(1 - q));
      for (let j = 0; j < 10; j++){ const an = hash(D.seed + i, j)*TAU, d = 4 + 40*ease(q)*hash(j, i + 3); poly(g, [[x + Math.cos(an)*d, y - 12 + Math.sin(an)*d*.6 - 2], [x + Math.cos(an)*d + 2, y - 12 + Math.sin(an)*d*.6], [x + Math.cos(an)*d, y - 12 + Math.sin(an)*d*.6 + 2]], R[j % 2], 1 - q); }
      for (let j = 0; j < 3; j++){ const k = seg(s, t0 + j*.06, t0 + .5 + j*.06), r = 6 + 30*ease(k); g.strokeStyle = rgba(R[2], .5*(1 - k)); g.lineWidth = 2; g.beginPath(); for (let m = 0; m <= 12; m++){ const an = m/12*TAU, rr = r*(1 + .15*Math.sin(an*3 + j)); m ? g.lineTo(x + Math.cos(an)*rr, y + Math.sin(an)*rr*.5) : g.moveTo(x + rr, y); } g.stroke(); } } },
  rift(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i) - .12, [x, y] = D.at(i), q = seg(s, t0, t0 + .9); if (q <= 0 || q >= 1) continue;
      const open = ease(seg(q, 0, .25))*(1 - seg(q, .7, 1)), h = (10 + 4*st)*open*(i ? .75 : 1), w = 2 + st*open, cy = y - 14; add(g); glow(g, x, cy, h*1.2, R[2], .5*open);
      for (let j = 0; j < 12; j++){ const an = hash(D.seed + i, j)*TAU, k = (s*1.6 + hash(j, i)) % 1, d = (1 - k)*(30 + 8*st); px(g, x + Math.cos(an)*d, cy + Math.sin(an)*d*.6, 1, 1, R[j % 2], .9*open*k); }
      paint(g); poly(g, [[x, cy - h], [x + w, cy - h*.3], [x + w*.6, cy + h*.4], [x, cy + h*.7], [x - w*.7, cy + h*.2], [x - w, cy - h*.4]], '8,4,14', .95*open);
      add(g); g.strokeStyle = rgba(R[1], .9*open); g.lineWidth = 1; g.beginPath(); g.moveTo(x, cy - h); g.lineTo(x + w, cy - h*.3); g.lineTo(x + w*.6, cy + h*.4); g.lineTo(x, cy + h*.7); g.lineTo(x - w*.7, cy + h*.2); g.lineTo(x - w, cy - h*.4); g.closePath(); g.stroke();
      if (q > .7){ const k = seg(q, .7, .85); glow(g, x, cy, 22 + 8*st, R[1], .8*bell(k)); } } },
  stars(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n*2; i++){ const t0 = D.T(i >> 1) + (i & 1)*.05, [x0, y0] = D.at(i >> 1), x = x0 + ((i & 1) ? 9 : -4), y = y0 + ((i & 1) ? 3 : -2); if (s < t0 - .18) continue; add(g);
      if (s < t0){ const q = 1 - (t0 - s)/.18, sx = x + 22*(1 - q), sy = y - 80*(1 - q*q); line(g, sx, sy, sx + 10, sy - 30, R[1], .7, 1); px(g, sx - 1, sy - 1, 2, 2, R[0], 1); glow(g, sx, sy, 6, R[1], .6); continue; }
      const q = seg(s, t0, t0 + .45); if (q >= 1) continue; glow(g, x, y - 3, 16 + 4*st, R[1], .85*(1 - q)); for (let j = 0; j < 4; j++){ const an = j/4*TAU + .4; line(g, x, y - 3, x + Math.cos(an)*12*(1 - q), y - 3 + Math.sin(an)*7*(1 - q), R[0], 1 - q); } } },
  sunfall(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i); if (s < t0 - .2) continue; const q = seg(s, t0 - .2, t0 + .7); if (q >= 1) continue; add(g);
      const a = s < t0 ? seg(s, t0 - .2, t0) : 1 - seg(s, t0, t0 + .7); shaft(g, x + 10, y - 110, x, y - 2, R[1], a, 3 + st);
      if (s >= t0){ const k = seg(s, t0, t0 + .5); glow(g, x, y - 4, 22 + 6*st, R[1], .8*(1 - k)); for (let r = 0; r < 8; r++){ const an = r/8*TAU; line(g, x, y - 4, x + Math.cos(an)*22*ease(k), y - 4 + Math.sin(an)*11*ease(k), R[0], .7*(1 - k)); } } } },
  blight(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i), q = seg(s, t0 - .15, t0 + 1.1); if (q <= 0 || q >= 1) continue; add(g);
      for (let j = 0; j < 6 + st*2; j++){ const dx = (hash(D.seed + i, j) - .5)*(26 + 6*st), dy = (hash(j, D.seed + i) - .5)*10, b = j*.04; if (q < b) continue; const hh = (3 + 4*Math.abs(Math.sin(s*14 + j)))*(1 - seg(q, .7, 1)); px(g, x + dx, y + dy - hh, 2, hh, R[2], .9); px(g, x + dx, y + dy - hh, 1, 2, R[0], .9); }
      glow(g, x, y - 6, 20 + 6*st, R[2], .55*bell(q)); for (let j = 0; j < 6; j++){ const ph = (s*.8 + j/6) % 1; px(g, x - 10 + j*4, y - 6 - ph*22, 2, 2, R[1], .6*(1 - ph)*bell(q)); } } },
  blood(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i), q = seg(s, t0, t0 + .7); if (s < t0 || q >= 1) continue; add(g); glow(g, x, y - 10, 18 + 6*st, R[2], .7*(1 - q));
      paint(g); for (let j = 0; j < 14; j++){ const an = hash(D.seed + i, j)*TAU, sp = 30 + 50*hash(j, i), age = s - t0, xx = x + Math.cos(an)*sp*age, yy = y - 12 + Math.sin(an)*sp*age*.6 + 90*age*age; px(g, xx, yy, 2, 2, R[2 + (j % 2)], 1 - q); }
      add(g); g.strokeStyle = rgba(R[1], .9*(1 - q)); g.lineWidth = 2; g.beginPath(); g.moveTo(x - 16, y - 20 + q*4); g.quadraticCurveTo(x, y - 6, x + 16, y - 22 + q*4); g.stroke(); } },
  quake(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i), q = seg(s, t0, t0 + .8); if (s < t0 || q >= 1) continue;
      paint(g); for (let j = 0; j < 4 + st; j++){ const dx = (hash(D.seed + i, j) - .5)*30, h = 10*bell(seg(s, t0 + j*.03, t0 + .45 + j*.03))*(.6 + hash(j, i)*.6), bx = x + dx, by = y + (hash(i, j) - .5)*8;
        poly(g, [[bx - 4, by], [bx - 3, by - h], [bx + 2, by - h - 2], [bx + 4, by - 1]], '128,98,72', 1); poly(g, [[bx - 3, by - h], [bx + 2, by - h - 2], [bx + 1, by - h + 1], [bx - 2, by - h + 1]], '190,150,104', 1); }
      for (let j = 0; j < 7; j++){ const an = j/7*TAU, r = 6 + 28*ease(q); g.fillStyle = rgba('128,112,98', .4*(1 - q)); g.beginPath(); g.ellipse(x + Math.cos(an)*r, y + Math.sin(an)*r*.5 - 3, 6 + q*6, (6 + q*6)*.6, 0, 0, TAU); g.fill(); }
      for (let j = 0; j < 10; j++){ const an = hash(D.seed + j, i)*TAU, age = s - t0, xx = x + Math.cos(an)*(20 + 30*hash(j, 7))*age, yy = y - 4 + (-60 - 40*hash(j, 9))*age + 200*age*age; if (yy < y + 4) px(g, xx, yy, 2, 2, '120,92,66', 1); }
      add(g); glow(g, x, y - 2, 16 + 6*st, R[1], .4*(1 - q)); } },
  thorns(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i), [x, y] = D.at(i), q = seg(s, t0 - .05, t0 + 1); if (q <= 0 || q >= 1) continue; paint(g);
      for (let j = 0; j < 5 + st; j++){ const dx = (hash(D.seed + i, j) - .5)*26, by = y + (hash(j, i) - .5)*8, h = (12 + 6*st)*ease(seg(q, j*.02, .2 + j*.02))*(1 - seg(q, .75, 1)), lean = (hash(j, 5) - .5)*10;
        g.strokeStyle = rgba('70,52,34', .95); g.lineWidth = 2; g.beginPath(); g.moveTo(x + dx, by); g.quadraticCurveTo(x + dx + lean, by - h*.6, x + dx + lean*.4, by - h); g.stroke(); px(g, x + dx + lean*.6 - 2, by - h*.5, 2, 1, R[2], 1); }
      add(g); glow(g, x, y - 6, 16 + 5*st, R[1], .4*bell(q)); } },
  waves(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i) - .05, [x, y] = D.at(i); add(g);
      for (let w = 0; w < 2; w++){ const q = seg(s, t0 + w*.15, t0 + .65 + w*.15); if (q <= 0 || q >= 1) continue; const r = 8 + (30 + 8*st)*ease(q), a = .55*(1 - q);
        if (!w){ g.save(); g.translate(x, y); g.scale(1, .5); glow(g, 0, 0, r*1.1, R[2], .35*a); g.restore(); add(g); }      // (a soft swell of sound, never a stroked ring: "light soft like ray tracing, not rings of brightness")
        for (let m = 0; m < 18; m++){ const an = m/18*TAU + w*.17, rr = r*(1 + .07*Math.sin(an*5 + w + i)), tw = .5 + .5*Math.sin(s*9 + m*1.7); px(g, x + Math.cos(an)*rr - 1, y + Math.sin(an)*rr*.5 - 1, 2, 2, R[m % 3 ? 1 : 0], a*tw*1.4); } }
      const q = seg(s, t0, t0 + .9); if (q > 0 && q < 1) for (let j = 0; j < 6; j++){ const nx = x - 15 + j*6 + Math.sin(s*5 + j)*3, ny = y - 12 - q*30 - (j % 2)*5; px(g, nx, ny, 2, 1, R[j % 3], 1 - q); px(g, nx + 1, ny - 4, 1, 4, R[j % 3], 1 - q); } } },
  blessing(D, n){ const {g, s, R, st} = D; for (let i = 0; i < n; i++){ const t0 = D.T(i) - .1, [x, y] = D.at(i), q = seg(s, t0, t0 + 1.3); if (q <= 0 || q >= 1) continue; const a = bell(q); add(g);
      shaft(g, x + 8, y - 120, x, y - 2, R[1], .45*a, 2 + st*.5);
      glow(g, x, y - 10, 12 + 2*st, R[1], .2*a); for (let j = 0; j < 6; j++){ const ph = (s*.7 + j/6) % 1; px(g, x - 9 + (j*5) % 18 + Math.sin(s*3 + j)*2, y - 70 + ph*60, 2, 1, R[0], a*(1 - ph)); } } }
};
/* a shaft of light from the sky: soft at its sides (three widths, faint to bright) and fading in from the top, so it has no hard edge */
function shaft(g, x0, y0, x1, y1, c, a, w){ if (a <= .01) return; for (let k = 0; k < 4; k++){ const u0 = k/4, u1 = (k + 1)/4, f = .25 + .75*u1, X0 = x0 + (x1 - x0)*u0, Y0 = y0 + (y1 - y0)*u0, X1 = x0 + (x1 - x0)*u1, Y1 = y0 + (y1 - y0)*u1;
    line(g, X0, Y0, X1, Y1, c, a*.1*f, w*3); line(g, X0, Y0, X1, Y1, c, a*.22*f, w*1.6); line(g, X0, Y0, X1, Y1, c, a*.4*f, w*.6); } }
/* a forked bolt's points, and the bolt drawn in three strokes from its dark rim to its white core */
function jag(x0, y0, x1, y1, n, seed, amp){ const P = [[x0, y0]]; for (let i = 1; i < n; i++){ const k = i/n, o = (hash(seed, i) - .5)*amp*Math.sin(k*Math.PI); P.push([x0 + (x1 - x0)*k + o, y0 + (y1 - y0)*k]); } P.push([x1, y1]); return P; }
function bolt(g, P, R, a, w){ for (const [lw, c, al] of [[(w || 1)*5, R[3], .25], [(w || 1)*2.2, R[2], .6], [1, R[0], 1]]){ g.strokeStyle = rgba(c, al*a); g.lineWidth = lw; g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } }

/* ------------------------------------------------------------------ the marks on the floor */
/* how each strike marks the floor: [paint layers as [size, colour, strength]], what glows on it, how long the glow lasts */
const MARK = {meteor: {paint: [[1, '40,26,22', .55], [.55, '20,12,10', .55]], glow: 'embers', c: '255,124,44', crack: true}, ice: {paint: [[1, '200,226,250', .32], [.55, '235,245,255', .3]], glow: 'glint', c: '196,234,255'},
  lightning: {paint: [[1, '26,24,36', .5]], glow: 'cracks', c: '176,200,255', crack: true}, gale: {paint: [[1, '120,110,96', .22]], glow: null}, shards: {paint: [[1, '60,40,90', .35]], glow: 'cracks', c: '218,178,255', crack: true},
  rift: {paint: [[1, '24,12,36', .55], [.5, '10,4,16', .5]], glow: 'cracks', c: '188,140,255', crack: true}, stars: {paint: [[1, '120,130,200', .2]], glow: 'pool', c: '162,172,232'},
  sunfall: {paint: [[1, '90,64,30', .3]], glow: 'cracks', c: '255,206,98', crack: true}, blight: {paint: [[1, '22,34,18', .5]], glow: 'flames', c: '98,212,68'}, blood: {paint: [[1, '90,10,18', .6], [.5, '60,6,12', .5]], glow: null},
  quake: {paint: [[1, '50,38,30', .5]], glow: null, crack: true, rubble: true}, thorns: {paint: [[1, '40,58,30', .45]], glow: null, rubble: true}, waves: {paint: [[1, '190,80,140', .12]], glow: 'pool', c: '246,140,190'},
  blessing: {paint: [[1, '255,226,138', .16]], glow: 'pool', c: '255,226,138'}};
export function mark(x, y, piece, st, seed, now, d, i){ if (wetAt(d, x, y)) return; const life = GRAND.mark[st]*(QUALITY.saver ? GRAND.markSaver : 1)*(i ? .85 : 1);
  DECALS.push({x, y, piece, r: (10 + 3*st)*(i ? .8 : 1), seed, t0: now, life, end: null}); GRSTAT.marks++; while (DECALS.length > GRAND.marks) DECALS.shift(); }
/* an uneven blob: its radius wobbling by three seeded waves, so no edge is ever straight */
function blob(g, x, y, r, seed){ const ph = [hash(seed, 1)*TAU, hash(seed, 2)*TAU, hash(seed, 3)*TAU]; g.beginPath();
  for (let i = 0; i <= 24; i++){ const an = i/24*TAU, w = 1 + .14*Math.sin(an*2 + ph[0]) + .08*Math.sin(an*5 + ph[1]) + .05*Math.sin(an*9 + ph[2]), X = x + Math.cos(an)*r*w, Y = y + Math.sin(an)*r*w*.5; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); }
function cracks(g, x, y, r, seed, c, a, w){ g.strokeStyle = rgba(c, a); g.lineWidth = w || 1; for (let i = 0; i < 6; i++){ let an = i/6*TAU + hash(seed, i)*.6, X = x, Y = y; g.beginPath(); g.moveTo(X, Y); for (let s = 1; s <= 4; s++){ an += (hash(seed + s, i) - .5)*.9; X += Math.cos(an)*r*.25; Y += Math.sin(an)*r*.125; g.lineTo(r0(X), r0(Y)); } g.stroke(); } }
const markAge = (m, now, fighting) => { if (!fighting && m.end == null) m.end = now; const life = m.end == null ? m.life : Math.min(m.life, m.end - m.t0 + GRAND.fightEnd); return (now - m.t0)/life; };
/* the marks' paint, on the floor under every figure and every warning (view/world.js, after view/stature.js drawMarks) */
export function drawGrandFloor(g, S, now, fighting){ for (let i = DECALS.length - 1; i >= 0; i--){ const m = DECALS[i], q = markAge(m, now, fighting); if (q >= 1 || q < 0){ if (q >= 1) DECALS.splice(i, 1); continue; }
    const [x, y] = S(m.x, m.y), M = MARK[m.piece] || MARK.shards, a = Math.min(1, (1 - q)*1.6)*seg(now - m.t0, 0, .12); if (x < -80 || y < -80 || x > g.canvas.width + 80 || y > g.canvas.height + 80) continue; g.save(); paint(g);
    for (const [k, c, al] of M.paint){ g.fillStyle = rgba(c, al*a); blob(g, x, y, m.r*k*(1 + q*.15), m.seed + k*97); g.fill(); }
    if (M.crack) cracks(g, x, y, m.r*1.5, m.seed, '24,16,14', .55*a, 1);
    if (M.rubble) for (let j = 0; j < 7; j++){ const an = hash(m.seed, j)*TAU, d = m.r*(.5 + .9*hash(j, m.seed)); px(g, x + Math.cos(an)*d, y + Math.sin(an)*d*.5, 2, 1 + (j % 2), '96,74,56', a); }
    g.restore(); } }
/* what glows on the marks, after the dark (view/world.js, after the casts): embers, glowing cracks, glints, a pool of light */
export function drawGrandGlow(g, S, now, fighting){ g.save(); add(g); for (const m of DECALS){ const M = MARK[m.piece]; if (!M || !M.glow) continue; const q = markAge(m, now, fighting), a = (1 - seg(q, .15, .75))*seg(now - m.t0, 0, .1); if (a <= .02) continue;
    const [x, y] = S(m.x, m.y); if (x < -60 || y < -60 || x > g.canvas.width + 60 || y > g.canvas.height + 60) continue;
    if (g.warp && HOT.has(m.piece)) g.warp(x, y - m.r*.25, m.r*WARPS.hazeR, 'haze', WARPS.hazeAmp*a, 0, now);      // the heat shimmering over it (on the chip only)
    if (M.glow === 'cracks'){ cracks(g, x, y, m.r*1.4, m.seed, M.c, .8*a, 1); glow(g, x, y, m.r*1.2, M.c, .25*a); }
    else if (M.glow === 'embers'){ for (let j = 0; j < 9; j++){ const an = hash(m.seed, j)*TAU, d = m.r*.8*hash(j, 4); px(g, x + Math.cos(an)*d, y + Math.sin(an)*d*.5, 1, 1, j % 3 ? M.c : '255,198,92', a*(.5 + .5*Math.sin(now*5 + j))); } cracks(g, x, y, m.r*1.1, m.seed + 1, '255,124,44', .5*a, 1); glow(g, x, y, m.r*1.3, M.c, .22*a); }
    else if (M.glow === 'glint'){ for (let j = 0; j < 6; j++){ const tw = Math.sin(now*4 + j*2.1); if (tw < .6) continue; const an = hash(m.seed, j)*TAU, d = m.r*.8*hash(j, 2); px(g, x + Math.cos(an)*d, y + Math.sin(an)*d*.5, 1, 1, '248,253,255', a*(tw - .6)*2.5); } glow(g, x, y, m.r*1.2, M.c, .12*a); }
    else if (M.glow === 'flames'){ for (let j = 0; j < 6; j++){ const an = hash(m.seed, j)*TAU, d = m.r*.75*hash(j, 6), hh = 2 + 3*Math.abs(Math.sin(now*12 + j)); px(g, x + Math.cos(an)*d, y + Math.sin(an)*d*.5 - hh, 2, hh, M.c, a); } glow(g, x, y, m.r*1.3, M.c, .2*a); }
    else if (M.glow === 'pool') glow(g, x, y, m.r*1.8, M.c, .3*a); }
  g.restore(); }
/* a cast's light for the scene's lighting pass (view/spells.js spellLights): each strike lights the floor round it */
export function grandLights(f, out){ if (!f.gw || !f.gst) return; const W = GRAND.windup[f.gst];
  for (let i = 0; i < f.gw.length; i++){ const t0 = W + i*GRAND.gap, q = (f.t - t0)/.5; if (q < 0 || q > 1) continue; out.push({kind: 'impact', x: f.gw[i][0], y: f.gw[i][1], z: 10, r: 80 + 20*f.gst, c: '255,200,140', a: .9*(1 - q)}); } }
