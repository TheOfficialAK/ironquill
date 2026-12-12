/* A hero who gives light holds what gives it (iq-m5-082; the user, 3 Nov: "IF heroes are the source of light when
   traversing the dungeon or area, they should visibly be holding a torch or if it's their weapon glowing, then it should
   glow"). The light's origin sits on what is held, frame by frame (view/rig.js holdOf gives the hands and the weapon's
   tip through the pose):
   - the party's light in a dungeon or a raid is carried by one of them: a lit torch (sim/run.js torchT, the torch bearer)
     in the far hand, its flame at the torch's head; between torches a hooded lantern hangs from the far hand, its pane lit;
   - a staff, a mace or a sword lights up at its head while its spell is cast;
   - a legendary or ancestral weapon glows along itself (view/gearart.js drawGearFx), its light from the blade's middle;
   - a lamplighter's lantern on its pole.
   Nothing held, no light. Cosmetic only. world.js records each such light with the point drawn (heldLights) for the
   policing (tools/heldlight82.cjs: every light from a unit has its source drawn within two pixels). */
export const HELD = {torch: {dx: -4, dy: -17}, lantern: {dx: -2, dy: 4}};      // (iq-m5-137: the torch longer and its flame higher, the lantern bigger)
/* the kind of dungeon that calls for a lantern rather than a torch (iq-m5-137, the user's point 3: "a hero lighting the
   dungeon is seen holding the torch ... the same goes for lanterns where the kind of dungeon calls for one"): a mine's
   firedamp, a sewer's and a wreck's wet, an excavation's and a vault's dust, a fen's damp; everywhere else a torch. A torch
   from the supplies (sim/run.js torchT) is a torch wherever it is lit. */
export const LANTERN_KINDS = new Set(['mine', 'sewer', 'wreck', 'dig', 'vault', 'karrow', 'icecave']), LANTERN_TERRAIN = new Set(['marsh']);
export const lightKind = (where, lit) => lit ? 'torch' : where && (LANTERN_KINDS.has(where.kind) || LANTERN_TERRAIN.has(where.terrain)) ? 'lantern' : 'torch';
/* the point a held light shines from, from the hand it is held in (screen px) */
export function heldPoint(kind, hand, fc, sc){ const H = HELD[kind]; return [hand[0] + H.dx*fc*sc, hand[1] + H.dy*sc]; }
/* a torch held in the fist (iq-m5-137: redrawn to be seen): a long shaft leaning forward from the gloved fist, an iron
   collar, the pitch-wrapped head, a tall flame that flickers and leans on its own clock, sparks going up. Light from the
   upper left: the shaft's left side lit, its right in shade. Whole pixels at the figure's scale. */
const FLAME = ['#c8401e', '#e8602a', '#f8902e', '#ffb848', '#ffd868', '#fff0a0', '#fff6d0'];
export function drawTorch(g, hand, fc, sc, now, seed){
  const s = sc || 1, sd = (typeof seed === 'number' ? seed : String(seed || '').length*7) || 0;
  const f = Math.floor(now*10 + sd) % 4;
  /* the torch but its sparks, painted once a flicker, scale and side and stamped (iq-m5-406, the night raid: some 40 cells a
     torch a frame); the sparks after it, the fist never over them. A fractional scale paints as before */
  const B = typeof document !== 'undefined' && Number.isInteger(s) && torchBody(f, s, fc > 0);
  if (B) g.drawImage(B, Math.round(hand[0]) - TB.x0*s, Math.round(hand[1]) - TB.y0*s); else torchPaint(g, hand, fc, s, f);
  const P = (x, y, c, w, h) => { g.fillStyle = c; const W = w || 1; g.fillRect(Math.round(hand[0] + (fc > 0 ? x : -x - W + 1)*s), Math.round(hand[1] + y*s), W*s, (h || 1)*s); };
  for (let k = 0; k < 2; k++){ const ph = (now*1.3 + k*.5 + sd*.13) % 1; if (ph < .8) P(-4 + Math.round(Math.sin(ph*9 + k*3)), -22 - Math.round(ph*8), ph < .4 ? '#ffd868' : '#f27a2a'); }      // sparks going up
}
const TB = {x0: 12, y0: 26, w: 26, h: 32}, TBODY = new Map();      /* (the body's box round the fist, in the figure's pixels) */
function torchBody(f, s, right){ const k = f + '|' + s + '|' + (right ? 1 : 0); let c = TBODY.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = TB.w*s; c.height = TB.h*s; torchPaint(c.getContext('2d'), [TB.x0*s, TB.y0*s], right ? 1 : -1, s, f);      /* (drawlint: once a flicker and scale, kept in TBODY) */
  TBODY.set(k, c); return c; }
function torchPaint(g, hand, fc, s, f){
  const P = (x, y, c, w, h) => { g.fillStyle = c; const W = w || 1; g.fillRect(Math.round(hand[0] + (fc > 0 ? x : -x - W + 1)*s), Math.round(hand[1] + y*s), W*s, (h || 1)*s); };
  for (let i = 0; i <= 13; i++){ const y = 3 - i, x = -Math.round(i*4/13) - 1; P(x - 1, y, '#2a1c14'); P(x, y, '#a87444'); P(x + 1, y, i % 3 ? '#6a4426' : '#4e321c'); }      // the shaft, held out from the body and leaning away from it (the flame beside the head, never over the face), an edge of shade on its outer side
  P(-5, -10, '#4a4a56', 3, 1); P(-5, -10, '#9a9aa8');                                                     // the iron collar
  P(-6, -13, '#3a2a22', 4, 3); P(-6, -12, '#5a4030', 4, 1); P(-5, -13, '#4a3628');                           // the pitch-wrapped head
  const sw = [0, 1, 0, -1][f], tall = f === 1 ? 1 : f === 3 ? -1 : 0;    // the flame, flickering and leaning
  const W = [5, 5, 4, 4, 3, 2, 2, 1]; for (let r = 0; r < W.length + tall; r++){ const w = W[Math.min(W.length - 1, r)], lean = r > 3 ? sw : r > 5 ? sw*2 : 0, x = -4 - Math.floor(w/2) + lean + (r > 5 ? sw : 0);
    P(x, -14 - r, FLAME[Math.min(FLAME.length - 1, Math.floor(r*FLAME.length/(W.length + 1)))], w, 1); if (w >= 3 && r < 5) P(x + 1, -14 - r, FLAME[Math.min(6, Math.floor(r*FLAME.length/(W.length + 1)) + 2)], w - 2, 1); }
  P(-1, -1, '#7a5236', 3, 2); P(-1, -1, '#a07048', 1, 1); P(1, 0, '#5a3a24');                               // the gloved fist round the shaft
}
/* a hooded lantern hanging from the fist (iq-m5-137: bigger, swinging a little as they walk): its ring and bail, the iron
   hood with its peak, the glass lit between its bars, the base */
export function drawLantern(g, hand, fc, sc, now, seed){
  const s = sc || 1, sd = (typeof seed === 'number' ? seed : String(seed || '').length*7) || 0, swing = Math.round(Math.sin(now*3 + sd)*.8);
  const P = (x, y, c, w, h) => { const X = x - 2*fc + (y > 1 ? swing : 0); g.fillStyle = c; g.fillRect(Math.round(hand[0] + (X - (w || 1)/2 + .5)*s - s/2), Math.round(hand[1] + (y - 2)*s), (w || 1)*s, (h || 1)*s); };      // (held a little out from the body and short of the ground: the people are shorter, iq-m5-137)
  P(0, -1, '#7a5236', 3, 2);                                                         // the fist
  P(0, 1, '#6a6470'); P(0, 2, '#4a4652', 3, 1); P(0, 3, '#3a3640', 5, 1); P(-1, 3, '#7a7484');           // the bail, the hood's peak and brim
  const k = .85 + .15*Math.sin(now*7 + sd), glass = `rgba(255,${Math.round(196*k)},${Math.round(110*k)},1)`;
  P(0, 4, glass, 5, 4); P(0, 5, '#fff2c0', 1, 2); P(-2, 4, '#2e2a34', 1, 4); P(2, 4, '#2e2a34', 1, 4); P(0, 4, '#3a3640', 1, 1);      // the lit glass between its bars
  P(0, 8, '#2e2a34', 5, 1); P(0, 9, '#4a4652', 3, 1);                                                    // the base
}
