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
export const HELD = {torch: {dx: 1.5, dy: -10.5}, lantern: {dx: 0, dy: 3.5}};
/* the point a held light shines from, from the hand it is held in (screen px) */
export function heldPoint(kind, hand, fc, sc){ const H = HELD[kind]; return [hand[0] + H.dx*fc*sc, hand[1] + H.dy*sc]; }
/* a torch held up in the hand: the shaft leaning forward, the pitch-wrapped head, a flame that flickers on it */
export function drawTorch(g, hand, fc, sc, now, seed){
  const s = sc || 1, P = (x, y, c, w, h) => { g.fillStyle = c; g.fillRect(Math.round(hand[0] + (fc > 0 ? x : -x - (w || 1) + 1)*s), Math.round(hand[1] + y*s), (w || 1)*s, (h || 1)*s); };
  for (let i = 0; i <= 6; i++) P(i >= 4 ? 1 : 0, 1 - i, i % 2 ? '#8a6038' : '#5a3a22');      // the shaft, leaning forward at the top
  P(0, -7, '#2e2420', 3, 2); P(1, -8, '#4a3424');                                               // the pitch-wrapped head
  const f = Math.floor(now*9 + (seed || 0)) % 3, sw = f === 2 ? -1 : f === 1 ? 1 : 0;           // the flame, flickering and leaning
  P(0, -9, '#d84020', 3, 1); P(0 + (sw > 0 ? 1 : 0), -10, '#f27a2a', 3, 1); P(1 + sw, -11, '#ffbe48', 2, 1); P(1 + sw, -12, '#fff08a', 1, 1 + (f === 0 ? 1 : 0)); P(1 + sw, -13 - (f === 0 ? 1 : 0), 'rgba(255,230,170,.55)');
  P(1, -10, '#fff6c8');
}
/* a hooded lantern hanging from the hand: its ring, its iron hood, its lit pane */
export function drawLantern(g, hand, fc, sc, now, seed){
  const s = sc || 1, P = (x, y, c, w, h) => { g.fillStyle = c; g.fillRect(Math.round(hand[0] + (x - (w || 1)/2 + .5)*s - s/2), Math.round(hand[1] + y*s), (w || 1)*s, (h || 1)*s); };
  P(0, 0, '#5a5460'); P(0, 1, '#3a3640', 3, 1); P(0, 2, '#2e2a34', 3, 1);
  const k = .85 + .15*Math.sin(now*7 + (seed || 0)); P(0, 3, `rgba(255,${Math.round(200*k)},120,1)`, 3, 2); P(0, 3, '#fff2c0', 1, 1);
  P(0, 5, '#2e2a34', 3, 1);
}
