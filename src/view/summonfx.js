/* Summoned beasts and kin as real moving bodies (iq-m5-335b, the user, 25 Nov: "hawkstrike (and any other like it summon
   type) skill doesn't have animations just a still animal moving"). View only: nothing here touches the sim.
   Every summon keeps a pseudo-unit of its own (an id, where it is in the world, its anim {atk}) and is drawn through the
   rig (view/rig.js rigDraw): the hound on the dog's quad gait, wolves on the wolf's, the alpha a great wolf, the red wolf
   a wolf of blood (spectral: see-through, tinted, glowing), the warlock's demon hounds, the summoner's imps as a swarm and
   the greater fiend upright in its own body and horns, the shadow twins as dark copies of the caster in their own kit.
   They stride by the ground covered (the rig's STRIDE: a foot set down stays put), lunge on the sim's bite (h.spirits.bt)
   with the beast's own blow, and steer as real units (round the target, at heel, back again). The hawk and the falcon fly:
   a wingbeat of six frames, a glide between bursts, banking on the turn, the stoop with its wings folded, the strike with
   its talons out and its wings flared, and the climb away; painted once a frame-kind into small canvases with a coloured
   outline, and their shadow on the ground. Where the rig has no paint to spare this frame (or in Node), the old drawing */
import { rigDraw } from './rig.js';
import { spr } from '../gfx/draw.js';
import { drawPose } from './mira.js';
import { isFounder } from '../sim/founders.js';

const TAU = Math.PI*2, hasDoc = () => typeof document !== 'undefined';      /* asked each time: a Node check may stub a document and take it away again */
const ART = {gearLayers: null};
export const SUMMON_STAT = globalThis.__IQ_SUMMON = {body: 0, old: 0, hawk: 0, hawkOld: 0, cast: 0};      // (what was drawn how, for the tools)
export function useSummonArt(a){ Object.assign(ART, a); }

/* each kind's body: its layers (fixed arrays, so the rig keeps their look), its size, spectral or a fiend's glow */
export const BODY = {
  hound: {L: ['a_dog'], sc: 1, move: 'hound'},
  wolf: {L: ['mq_beast_wolf'], sc: .6, move: 'wolf'},
  alpha: {L: ['mgq_beast_wolf'], sc: .44, move: 'wolf'},
  redwolf: {L: ['mq_beast_wolf'], sc: .62, move: 'wolf', spec: .62},
  demon: {L: ['mq_demon_hound'], sc: .6, move: 'wolf', glow: .2},
  imp: {L: ['ms_demon_imps'], sc: .5, move: 'imp', glow: .22},
  greater: {L: ['mb_demon_body', 'mh_demon_horns'], sc: .95, move: 'fiend', glow: .16},
  twin: {gear: true, sc: 1, move: 'twin', spec: .78, dark: '30,18,52'},
  hawk: {hawk: true, move: 'hawk'}
};
/* which summon brings what (the spell's k, view/spellbook.js) */
export const SUMMON_KINDS = {hawkhound: ['hawk', 'hound'], falcon: ['hawk'], alpha: ['alpha'], wildhunt: ['wolf', 'wolf', 'hawk'], redwolf: ['redwolf'],
  twins: ['twin', 'twin'], demons: ['demon', 'demon'], imps: ['imp', 'imp', 'imp'], greater: ['greater']};
export const kindsOf = k => SUMMON_KINDS[k] || ['wolf', 'wolf', 'hawk'];
/* how each moves (iq-m5-306b's steering): top speed, turn, the circle round the target, the distance at heel */
export const PACK_MOVE = {hound: {top: 5.2, acc: 26, orbit: .75, heel: .9}, wolf: {top: 5.6, acc: 28, orbit: .8, heel: 1}, imp: {top: 4.6, acc: 30, orbit: .7, heel: .8},
  fiend: {top: 3.6, acc: 16, orbit: .9, heel: 1.1}, twin: {top: 4.4, acc: 22, orbit: .8, heel: .8}, hawk: {top: 6.5, acc: 18, orbit: 1.4, heel: 1.6, alt: 46, dive: 10}};

/* ------------------------------------------------------------------ the hawk in flight (hand-drawn, cached) */
const HC = {lt: [232, 212, 170], mid: [158, 108, 66], dk: [98, 64, 42], dd: [44, 28, 20], tail: [184, 92, 48], beak: [222, 168, 52], hook: [96, 70, 30], eye: [24, 16, 14], foot: [222, 176, 58]};
/* the near wing by frame (facing right, the body's middle at 0,0, y down): the shoulder, the wrist, the tip, the tip's
   trailing edge, the trailing edge's middle and its root at the body; filled, the leading edge darker, the primaries dark */
const WING = {up: [[1, -1], [-1, -6], [-4, -11], [-6, -10], [-4, -4], [-3, -1]], mid: [[1, -1], [-2, -4], [-7, -8], [-9, -7], [-5, -3], [-3, -1]],
  level: [[1, -1], [-3, -2], [-10, -3], [-11, -1], [-6, 0], [-3, 0]], down: [[1, -1], [-2, 2], [-6, 6], [-8, 5], [-5, 2], [-3, 0]],
  glide: [[1, -1], [-3, -3], [-11, -4], [-12, -2], [-6, -1], [-3, 0]], flare: [[1, -1], [-1, -6], [-7, -10], [-9, -8], [-5, -3], [-3, -1]]};
export const FLAP = ['up', 'mid', 'level', 'down', 'level', 'mid'];      // a wingbeat: up, sweeping down, the power stroke, back up
const HAWKS = new Map();
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++){ const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi)*(y - yi)/(yj - yi) + xi) c = !c; } return c; };
function hawkArt(frame, bank, flip){
  const key = frame + bank + (flip ? 'f' : ''); let A = HAWKS.get(key); if (A) return A; if (!hasDoc()) return null;
  const W = 34, H = 30, AX = 17, AY = 15, px = new Array(W*H).fill(null), put = (x, y, c) => { const X = AX + x, Y = AY + y; if (X >= 0 && Y >= 0 && X < W && Y < H) px[Y*W + X] = c; };
  const R = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c); };
  const line = (a, b, c) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) || 1; for (let i = 0; i <= n; i++) put(Math.round(a[0] + (b[0] - a[0])*i/n), Math.round(a[1] + (b[1] - a[1])*i/n), c); };
  const poly = (P, c) => { for (let y = -AY; y < H - AY; y++) for (let x = -AX; x < W - AX; x++) if (inPoly(P, x + .5, y + .5)) put(x, y, c); };
  const wing = (near) => { const F = WING[frame], o = near ? 0 : 2, oy = near ? 0 : -1, dy = (near ? 1 : -1)*bank*2;
    const P = F.map(([x, y], i) => [x + o, y + oy + (i === 2 || i === 3 ? dy : i === 1 ? Math.round(dy/2) : 0)]);
    const under = near && (frame === 'down' || frame === 'level');      // the pale underwing seen on the stroke down
    poly(P, near ? (under ? HC.lt : HC.mid) : HC.dk);
    line(P[0], P[1], near ? HC.dk : HC.dd); line(P[1], P[2], near ? HC.dk : HC.dd);      // the leading edge
    line(P[3], P[4], near ? (under ? HC.dk : HC.dd) : HC.dd);      // the trailing edge
    const T = P[2], T2 = P[3]; line(T, T2, HC.dd); put(Math.round((T[0] + P[1][0])/2), Math.round((T[1] + P[1][1])/2), HC.dd);      // the primaries, dark
    for (let k = 1; k <= 2; k++){ const fx = Math.round(T2[0] + (P[4][0] - T2[0])*k/3), fy = Math.round(T2[1] + (P[4][1] - T2[1])*k/3); put(fx, fy + (T2[1] > P[1][1] ? 1 : -1)*0, HC.dd); } };
  if (frame !== 'fold') wing(false);      // the far wing, behind the body
  if (frame === 'fold'){      // the stoop: nose down, wings drawn in tight along the back, the tail closed, talons tucked
    poly([[-9, -6], [-5, -4], [0, -2], [5, 0], [7, 3], [4, 4], [-1, 2], [-6, -2], [-10, -4]], HC.mid);
    line([-10, -5], [-6, -4], HC.tail); line([-10, -4], [-6, -3], HC.tail);
    line([-6, -2], [4, 3], HC.lt); poly([[4, 0], [8, 2], [7, 4], [4, 4]], HC.mid); put(6, 1, HC.eye); put(8, 3, HC.beak); put(8, 4, HC.hook); put(2, 4, HC.foot);
    line([1, -3], [-8, -6], HC.dk); line([2, -2], [-7, -5], HC.dd);      // the folded wing along the back
  } else {
    const nose = frame === 'flare' ? -1 : 0;      // (the strike: the head drawn back, the body reared as it brakes)
    poly(frame === 'flare' ? [[-5, -1], [-11, -3], [-11, 3], [-5, 2]] : [[-5, -1], [-11, -1], [-11, 2], [-5, 1]], HC.tail);      // the red tail, fanned on the strike
    line([-11, frame === 'flare' ? -3 : -1], [-11, frame === 'flare' ? 3 : 2], HC.dd);      // its dark band at the tip
    poly([[-6, -1], [-2, -3], [3, -3], [5, -1], [3, 2], [-3, 2]], HC.mid);      // the body
    line([-4, 1], [3, 1], HC.lt); line([-2, 2], [2, 2], HC.lt); put(0, 1, HC.dk); put(-2, 1, HC.dk);      // the pale chest and its streaks
    poly([[3, -4 + nose], [6, -4 + nose], [7, -2 + nose], [6, 0 + nose], [3, -1 + nose]], HC.mid); put(5, -3 + nose, HC.eye); put(4, -2 + nose, HC.lt);      // the head and the eye
    put(7, -2 + nose, HC.beak); put(8, -2 + nose, HC.beak); put(8, -1 + nose, HC.hook);      // the hooked beak
    if (frame === 'flare'){ line([1, 2], [4, 5], HC.foot); line([-1, 2], [2, 5], HC.foot); put(5, 5, HC.dd); put(3, 5, HC.dd); put(5, 6, HC.dd); }      // the talons thrown forward
    else { put(-1, 3, HC.foot); put(0, 3, HC.foot); }      // tucked
  }
  if (frame !== 'fold') wing(true);      // the near wing, over the body
  const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext && c.getContext('2d'); if (!q || !q.createImageData) return null;      /* (a stub with no real canvas) */
  const im = q.createImageData(W, H), D = im.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const X = flip ? W - 1 - x : x; let col = px[y*W + x], a = 255;
    if (!col){ let nb = null; for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]){ if (x + ox < 0 || x + ox >= W || y + oy < 0 || y + oy >= H) continue; const v = px[(y + oy)*W + x + ox]; if (v){ nb = v; break; } }
      if (!nb) continue; col = nb.map(v => Math.round(v*.34)); a = 240; }      // a coloured outline: the neighbour's own colour, darkened
    const i = (y*W + X)*4; D[i] = col[0]; D[i + 1] = col[1]; D[i + 2] = col[2]; D[i + 3] = a; }
  q.putImageData(im, 0, 0); A = {c, ax: flip ? W - 1 - AX : AX, ay: AY}; HAWKS.set(key, A); return A;
}
/* the old two-state hawk (kept for Node and a frame with no canvas) */
function hawkOld(g, x, y, d, now, stoop){ const C = ['#e6cfa0', '#a5764a', '#6a4630', '#2e1e16'], up = stoop ? 0 : (Math.sin(now*12) > 0 ? -2 : 1), R = (dx, dy, w, h, c) => { g.fillStyle = c; g.fillRect(x + (d > 0 ? dx : -dx - w), y + dy, w, h); };
  R(-7, -1 + up, 5, 1, C[2]); R(-6, -2 + up, 3, 1, C[1]); R(2, -1 + up, 5, 1, C[2]); R(3, -2 + up, 3, 1, C[1]);
  R(-2, -2, 5, 3, C[1]); R(-2, -1, 5, 1, C[0]); R(3, -3, 2, 2, C[1]); R(5, -2, 1, 1, '#e8b030'); R(4, -3, 1, 1, '#1a1210'); R(-4, -1, 2, 1, C[2]); R(-1, 1, 1, 1, C[3]); R(1, 1, 1, 1, C[3]); }
/* which frame a hawk shows now: A its state {ph, bank, fl}, mode 'fly', 'stoop', 'strike' or 'climb' */
export function hawkFrame(A, mode, now){
  if (mode === 'stoop') return 'fold';
  if (mode === 'strike') return 'flare';
  const rate = mode === 'climb' ? 4.6 : 3.4, beat = (now*.42 + (A.ph0 || 0)) % 1;      // (3 to 5 beats a second: every frame of it seen at 30 a second)
  if (mode !== 'climb' && beat > .58) return 'glide';      // a burst of beats, then a glide
  return FLAP[((Math.floor((now + (A.ph0 || 0))*rate*FLAP.length) % FLAP.length) + FLAP.length) % FLAP.length];
}
/* Wren's own hawk is Mira (view/mira.js, the user's sheet): her stoop for the fold and the strike, up and down for the beat */
const MIRA_OF = {fold: 'stoop', flare: 'stoop'};
export function drawHawk(g, x, y, dir, frame, bank, a, mira){
  if (mira && hasDoc()){ const ga = g.globalAlpha; if (a != null) g.globalAlpha = ga*a; const ok = drawPose(g, MIRA_OF[frame] || (frame === 'down' || frame === 'level' ? 'down' : 'up'), dir < 0, x, y); g.globalAlpha = ga; if (ok) return true; }
  const H = hawkArt(frame, bank, dir < 0); if (!H) return false; const ga = g.globalAlpha; if (a != null) g.globalAlpha = ga*a;
  g.drawImage(H.c, Math.round(x - H.ax), Math.round(y - H.ay)); g.globalAlpha = ga; return true; }

/* ------------------------------------------------------------------ a body through the rig */
/* u: the summon's pseudo-unit; (x, y) its feet on the screen; o: {moving, dx, dy, wx, wy, a (alpha), R (its ramp), h (the
   caster, for the twins' kit), big}. Returns false when nothing was drawn (the caller draws the old way) */
export function drawBody(g, kind, u, x, y, fc, now, o){
  const B = BODY[kind]; if (!B || B.hawk || !hasDoc()) return false;
  const layers = B.gear ? (ART.gearLayers && o.h ? ART.gearLayers(o.h) : null) : B.L; if (!layers || !layers.length) return false;
  if (B.gear && o.h){ u.cls = o.h.cls; u.gear = o.h.gear; }
  const a = o.a == null ? 1 : o.a, sc = (B.sc || 1)*(o.big && kind !== 'alpha' && kind !== 'greater' ? 1.25 : 1);
  g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a*(B.spec || 1);
  const RG = rigDraw(g, u, layers, Math.round(x), Math.round(y), fc, sc, now, {moving: !!o.moving, dx: o.dx || 0, dy: o.dy || 0, wx: o.wx, wy: o.wy, fight: true});
  if (!RG){ g.restore(); return false; }
  if (RG.tint){ const R = o.R || ['255,255,255', '255,255,255'];
    if (B.dark){ g.globalAlpha = a*.28; RG.tint(g, `rgb(${B.dark})`); g.globalCompositeOperation = "lighter"; g.globalAlpha = a*.12; RG.tint(g, `rgb(${R[1]})`); }      // a shadow of the caster with a faint edge of light
    else if (B.spec){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = a*.42; RG.tint(g, `rgb(${R[1]})`); }      // a spirit's body lit from inside in its element
    else if (B.glow){ g.globalCompositeOperation = 'lighter'; g.globalAlpha = a*B.glow; RG.tint(g, `rgb(${R[1]})`); } }      // a fiend's own glow
  g.restore(); return true;
}
/* the old still sprites and glyphs (Node, or the rig out of paint this frame) */
function oldBody(g, kind, x, y, fc, now, i, moving, R, a, big, beast){
  if (kind === 'hound'){ spr(g, 'a_dog', Math.round(x), Math.round(y + (moving ? -Math.abs(Math.sin(now*12 + i))*1.5 : 0)), fc < 0); return; }
  if (kind === 'wolf' || kind === 'alpha'){ spr(g, 'mq_beast_wolf', Math.round(x), Math.round(y + (moving ? -Math.abs(Math.sin(now*11 + i)) : 0)), fc < 0, kind === 'alpha' ? .8 : .6); return; }
  if (beast){ const op = g.globalCompositeOperation; beast(g, kind === 'redwolf' ? 'wolf' : kind === 'demon' ? 'imp' : kind, x, y, fc, R, .85*a, now, big); g.globalCompositeOperation = op; }
}

/* ------------------------------------------------------------------ the pack in a fight */
const PACK_ST = new WeakMap(), BITE = .7;
/* every summon of hero h (kinds) round the foe the sim's bite lands on (h.spirits: tid, bt, n), else at heel; drawn solid
   (or as a spirit) with its shadow on the ground. glowAt and beast come from the caller (view/skillfx.js, view/spells.js) */
export function drawPack(g, run, S, h, kinds, now, cx){
  const {R, glowAt, beast, big} = cx, op = g.globalCompositeOperation; g.globalCompositeOperation = 'source-over';
  const P = h.spirits || {}, bt = P.bt != null ? run.t - P.bt : 9, who = ((P.n || 1) - 1) % kinds.length, f = run.foes.find(q => q.id === P.tid && q.alive && !q.downed);
  let ST = PACK_ST.get(h); if (!ST || ST.sig !== kinds.join()){ ST = {sig: kinds.join(), t: now, a: kinds.map((k, i) => ({x: h.x - .6 - i*.4, y: h.y + .4, vx: 0, vy: 0, alt: k === 'hawk' ? PACK_MOVE.hawk.alt : 0, dir: 1, ph: i*2.1 + (h.id || 0), ph0: i*.37 + (h.id || 0)*.13, bank: 0,
    u: {id: 'sm' + (h.id || 0) + '_' + i + k, anim: {atk: 0, hit: 0, walk: 0}, team: 0, x: 0, y: 0}}))}; PACK_ST.set(h, ST); }
  const dt = Math.min(.1, Math.max(0, now - ST.t)); ST.t = now;
  kinds.forEach((k, i) => { const M = PACK_MOVE[(BODY[k] || {}).move || k] || PACK_MOVE.hound, A = ST.a[i], mine = i === who && f && bt >= 0 && bt < BITE, q = mine ? bt/BITE : 0, bird = k === 'hawk';
    // the goal: round the target in a fight, at heel (or wheeling over the master) out of one
    const cx0 = f ? f.x : h.x, cy0 = f ? f.y : h.y; A.ph += dt*(bird ? 1.3 : f ? 1.1 : .5);
    let r = f ? M.orbit : M.heel; if (mine) r = bird ? M.orbit*(1 - Math.sin(q*Math.PI)*.85) : M.orbit*(1 - Math.sin(q*Math.PI)*.75);
    let gx = cx0 + Math.cos(A.ph + i*TAU/kinds.length)*r, gy = cy0 + Math.sin(A.ph + i*TAU/kinds.length)*r*.7; if (!f && !bird){ const fc = h.facing || 1; gx = h.x - fc*(.6 + i*.35); gy = h.y + .25 + i*.15; }
    // steer: accelerate towards the goal, slowing as it nears, never past the top speed
    const pvx = A.vx, pvy = A.vy, dx = gx - A.x, dy = gy - A.y, d = Math.hypot(dx, dy), want = Math.min(M.top, d*4), wx = d > 1e-4 ? dx/d*want : 0, wy = d > 1e-4 ? dy/d*want : 0;
    let ax = (wx - A.vx), ay = (wy - A.vy); const al = Math.hypot(ax, ay), amax = M.acc*dt; if (al > amax){ ax *= amax/al; ay *= amax/al; }
    A.vx += ax; A.vy += ay; A.x += A.vx*dt; A.y += A.vy*dt; if (Math.abs(A.vx - A.vy) > .3) A.dir = A.vx - A.vy > 0 ? 1 : -1;      // (facing by its way across the screen)
    if (Math.hypot(A.x - h.x, A.y - h.y) > 9){ A.x = h.x - .6; A.y = h.y + .4; A.vx = A.vy = 0; }      // (the master went down a stair or through a door: with them again)
    if (bird){ const goal = mine ? M.alt - (M.alt - M.dive)*Math.sin(q*Math.PI) : M.alt; A.alt += (goal - A.alt)*Math.min(1, dt*6);
      const turn = dt > 0 ? (pvx*A.vy - pvy*A.vx)/Math.max(.5, Math.hypot(A.vx, A.vy)**2)/dt : 0; A.bank += (Math.max(-1, Math.min(1, turn*1.4)) - A.bank)*Math.min(1, dt*5); }
    const biting = mine && q >= .35 && q <= .65, [px, py0] = S(A.x, A.y), moving = Math.hypot(A.vx, A.vy) > .4, py = py0 - (bird ? A.alt : 0);
    if (mine && q >= .3 && A.lastBt !== P.bt){ A.lastBt = P.bt; A.u.anim.atk += 1; }      // its own blow as the sim's bite lands
    if (biting && f){ const [fx] = S(f.x, f.y); A.dir = fx >= px ? 1 : -1; }
    // its shadow on the ground (a hawk's smaller and fainter the higher it flies)
    const hs = bird ? Math.max(2, 5 - A.alt/16) : k === 'alpha' || k === 'greater' ? 9 : k === 'imp' ? 6 : 7;
    g.fillStyle = `rgba(16,12,20,${bird ? (.32 - A.alt/260).toFixed(2) : '.3'})`; g.beginPath(); g.ellipse(Math.round(px), Math.round(py0 + (bird ? 2 : 0)), hs, bird ? hs*.38 : 2.5, 0, 0, TAU); g.fill();
    const B = BODY[k] || {};
    if (B.spec || B.glow){ g.globalCompositeOperation = 'lighter'; glowAt(g, px, py - 7, B.spec ? 10 : 8, R[1], B.spec ? .28 : .18); g.globalCompositeOperation = 'source-over'; }
    if (bird){ const mode = mine && q < .35 ? 'stoop' : biting ? 'strike' : mine && q > .65 ? 'climb' : 'fly', b = Math.abs(A.bank) > .35 ? Math.sign(A.bank) : 0;
if (drawHawk(g, px, py, A.dir, hawkFrame(A, mode, now), b, null, h.name === 'Wren' && isFounder(h))) SUMMON_STAT.hawk++; else { SUMMON_STAT.hawkOld++; hawkOld(g, Math.round(px), Math.round(py), A.dir, now + i, mode === 'stoop' || mode === 'strike'); } }
    else { A.u.x = A.x; A.u.y = A.y; A.u.anim.walk += Math.hypot(A.vx, A.vy)*dt;
      if (drawBody(g, k, A.u, px, py, A.dir, now, {moving, dx: A.vx*.05, dy: A.vy*.05, wx: A.x, wy: A.y, R, h, big})) SUMMON_STAT.body++; else { SUMMON_STAT.old++; oldBody(g, k, px, py, A.dir, now, i, moving, R, 1, big, beast); } } });
  g.globalCompositeOperation = op; }

/* ------------------------------------------------------------------ the cast: out of the mist and away at the foe */
const CAST_ST = new WeakMap();
/* called by view/spells.js LAYERS.spirits for each beast coming out of the mist: f the cast's record, i which one, (x, y)
   where on the screen this frame, a its fade; true when drawn */
export function castSummon(g, sk, f, i, x, y, fc, R, a, now, big, caster){
  if (!hasDoc() || !f) return false; const k = kindsOf(sk)[i] || 'wolf';
  let L = CAST_ST.get(f); if (!L){ L = []; CAST_ST.set(f, L); }
  const wx = (x/16 + y/8)/2, wy = (y/8 - x/16)/2;      // (the screen back to the ground, for the stride's planted feet)
  let A = L[i]; if (!A){ A = L[i] = {x: wx, y: wy, t: now, ph0: i*.37, bank: 0, u: {id: 'sc' + (caster && caster.id || 0) + '_' + i + k + (f.seed || 0), anim: {atk: 0, hit: 0, walk: 0}, team: 0}}; }
  const dt = Math.max(1e-3, now - A.t), vx = (wx - A.x)/dt, vy = (wy - A.y)/dt; A.x = wx; A.y = wy; A.t = now;
  const moving = Math.hypot(vx, vy) > .4;
  if (k === 'hawk'){ const lift = 6 + Math.min(1, a)*10; g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(16,12,20,${(.25*a).toFixed(2)})`; g.beginPath(); g.ellipse(Math.round(x), Math.round(y + 1), 3, 1.2, 0, 0, TAU); g.fill();
    const ok = drawHawk(g, x, y - lift, fc, hawkFrame(A, 'climb', now), 0, a, caster && caster.name === 'Wren' && isFounder(caster)); g.restore(); if (ok) SUMMON_STAT.cast++; return ok; }
  g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(16,12,20,${(.25*a).toFixed(2)})`; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), 6, 2.2, 0, 0, TAU); g.fill(); g.restore();
  const ok = drawBody(g, k, A.u, x, y, fc, now, {moving, dx: vx*.05, dy: vy*.05, wx, wy, a, R, h: caster, big}); if (ok) SUMMON_STAT.cast++; return ok;
}
