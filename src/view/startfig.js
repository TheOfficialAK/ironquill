/* The Company posed for the start page's scenes (the owner, 23 Dec: "the heroes are always standing straight ahead,
   weird?"): each hero a small solid figure, joints and rounded limbs, turned any way (yaw 0 facing away from us, 90 to our
   right, 180 facing us) in any pose (POSES: standing, walking, sitting, on guard, weapons ready, advancing, braced,
   leaning on a wall, talking), drawn a pixel to the scene's pixel. The hero is the player's own: their calling's colours
   and arms (sim/classes.js CLASS_INFO), their hair, beard, skin and build (view/herolook.js lookOf). Lit by the scene: o.lit
   {dir: where its light comes from [right, up, towards us], T: four tones, lit side first, edge and far: the colours that
   catch the edges}. View only. */
import { Buf, mix } from './startbits.js';
import { lookOf, BUILDS } from './herolook.js';
import { CLASS_INFO } from '../sim/classes.js';
const r4 = c => [mix(c, [255, 250, 236], .1), mix(c, [40, 26, 40], .12), mix(c, [34, 24, 50], .42), mix(c, [14, 11, 22], .64)];
const HAIR = {golden: [232, 190, 84], brown: [116, 78, 48], white: [232, 228, 220], flaxen: [230, 210, 150], grey: [170, 166, 160], black: [50, 42, 48], ginger: [196, 96, 48], auburn: [140, 62, 40], dark: [72, 52, 42]};
const TONE = {pale: [238, 200, 172], fair: [226, 176, 140], olive: [198, 150, 110], tan: [184, 128, 88], brown: [138, 92, 62], dark: [98, 64, 48]};
const C = {steel: r4([158, 164, 184]), wood: r4([130, 92, 60]), fur: r4([140, 118, 96]), boot: r4([84, 60, 46]), gold: r4([226, 182, 86]), leather: r4([122, 80, 52]), cloth: r4([96, 84, 92]), white: r4([240, 236, 226]), eye: r4([26, 20, 30]), glow: r4([190, 160, 255]), green: r4([150, 236, 130])};
const PLATE = new Set(['paladin', 'knight']), ROBE = new Set(['mage', 'cleric', 'warlock']);
const lerp = (a, b, t) => a + (b - a)*t, L3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/* the middle joint of a limb of two halves, bent towards pole */
function bend(a, b, len, pole){ const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, h = Math.sqrt(Math.max(0, len*len/4 - l*l/4)), k = (pole[0]*d[0] + pole[1]*d[1] + pole[2]*d[2])/(l*l), p = pole.map((v, i) => v - k*d[i]), n = Math.hypot(...p) || 1; return a.map((v, i) => v + d[i]/2 + p[i]/n*h); }
/* a pose: joints as [right, forward, up] in figure pixels. q is the pose's own beat, 0 to 1 round. hold: what the arms carry
   ('' stowed on the back, 'rest' stood on the ground before them, 'arms' drawn) */
const W = Math.PI*2, S = Math.sin;
export const POSES = {
  stand: q => ({hip: [0, 0, 9.6], feet: [[-2, .2, 0], [2, -.2, 0]], hands: [[-5, .8, 9.6], [5, .8, 9.6]], up: .5*(S(q*W) > 0)}),
  walk: q => { const a = S(q*W), b = Math.cos(q*W); return {hip: [0, 0, 9.4 + .5*Math.abs(b)], lean: .8, feet: [[-1.7, a*3.6, Math.max(0, b)*1.8], [1.7, -a*3.6, Math.max(0, -b)*1.8]], hands: [[-4.8, -a*3, 10.2], [4.8, a*3, 10.2]]}; },
  sit: q => ({hip: [0, -.5, 6.4], lean: 1.6, feet: [[-2.3, 4.8, 0], [2.3, 4.4, 0]], hands: [[-2.4, 4.6, 7.4], [2.4, 4.4, 7.4]], up: .5*(S(q*W) > 0), low: true}),
  warm: q => ({hip: [0, -.5, 6.4], lean: 2, feet: [[-2.3, 4.6, 0], [2.3, 4.8, 0]], hands: [[-2, 6.2, 10.6 + .4*S(q*W)], [2, 6.2, 10.6 - .4*S(q*W)]], up: .5*(S(q*W) > 0), low: true}),
  drink: q => { const k = Math.max(0, S(q*W)); return {hip: [0, -.5, 6.4], lean: 1.2 - k, feet: [[-2.4, 4.8, 0], [2.4, 4.4, 0]], hands: [[-2.4, 4.4, 8.4], [lerp(2.6, 1, k), lerp(4.6, 3.6, k), lerp(9.2, 16.6, k)]], mug: true, tilt: -.5*k, low: true}; },
  ground: q => ({hip: [0, -.8, 2.4], lean: 1.6, feet: [[1.4, 3.6, .2], [-1.4, 4.2, .2]], hands: [[-3, 5, 5.4 + .4*S(q*W)], [3, 5, 5.4 - .4*S(q*W)]], up: .5*(S(q*W) > 0), low: true, floor: true}),
  warmup: q => ({hip: [0, 0, 9.5], lean: .8, feet: [[-2, .4, 0], [2, -.4, 0]], hands: [[-2.2, 5.4, 12.4 + .4*S(q*W)], [2.2, 5.4, 12.4 - .4*S(q*W)]], up: .5*(S(q*W) > 0)}),
  guard: q => ({hip: [0, 0, 9.6], feet: [[-2.4, 0, 0], [2.4, .4, 0]], hands: [[-4.8, .8, 9.6], [5.6, 2.2, 12]], hold: 'rest', up: .5*(S(q*W) > 0), turn: .35*S(q*W*.5)}),
  ready: q => ({hip: [0, -.4, 8.4 + .3*S(q*W)], lean: 1.8, feet: [[-2.6, 2.8, 0], [2.8, -2.4, 0]], hands: [[-3.6, 4.6, 12.4], [5, 2.6, 11 + .5*S(q*W)]], hold: 'arms'}),
  charge: q => { const a = S(q*W), b = Math.cos(q*W); return {hip: [0, 0, 8.8 + .6*Math.abs(b)], lean: 2.6, feet: [[-1.8, a*4.6, Math.max(0, b)*2.4], [1.8, -a*4.6, Math.max(0, -b)*2.4]], hands: [[-4, 4 - a, 12.6], [5, 2 + a, 13]], hold: 'arms'}; },
  brace: q => ({hip: [0, -.8, 7.8 + .3*S(q*W)], lean: 1, feet: [[-3.4, 2.4, 0], [3.6, -2.4, 0]], hands: [[-3.4, 4.8, 13], [5.6, 1.6, 12.4]], hold: 'arms', tilt: -.45}),
  strike: q => { const k = q < .55 ? Math.sin(q/.55*Math.PI/2) : 1 - (q - .55)/.45; return {hip: [0, .2, 8.8], lean: 1 + 2*(1 - k), feet: [[-2.4, 2.6, 0], [2.4, -2.2, 0]], hands: [[-3, 3.4, lerp(10, 16, k)], [3.4, lerp(5.4, 1, k), lerp(9.6, 19, k)]], hold: 'arms'}; },
  climb: q => { const a = S(q*W); return {hip: [a*.4, -.6, 9.2], lean: .8, feet: [[-1.8, 1.4, 1.6 + 1.6*a], [1.8, 1.4, 1.6 - 1.6*a]], hands: [[-2.6, 3, 18.6 - 1.8*a], [2.6, 3, 18.6 + 1.8*a]]}; },
  torch: q => ({hip: [0, 0, 9.4 + .4*Math.abs(S(q*W))], lean: .8, feet: [[-2.4, 1.6, 0], [2.4, -1.4, 0]], hands: [[-5, 1.4, 19.4 + .8*S(q*W)], [5, 3, 12.6]], hold: 'arms'}),
  lean: q => ({hip: [0, -1.4, 9.2], lean: 2.6, feet: [[-2, -1.8, 0], [2, .4, 0]], hands: [[-3.6, 5.2, 12.4], [3.6, 5.2, 12.4]], up: .4*(S(q*W) > 0), turn: .3*S(q*W*.5)}),
  talk: q => { const k = .5 + .5*S(q*W); return {hip: [.4, 0, 9.5], feet: [[-2, .4, 0], [2.2, -.6, 0]], hands: [[-3.4, 1.6, 9.8], [lerp(4.4, 5, k), lerp(3, 4.4, k), lerp(11.4, 14, k)]], turn: .15*S(q*W), up: .5*(k > .5)}; },
  arms: q => ({hip: [-.3, 0, 9.6], feet: [[-2, -.4, 0], [2.2, .6, 0]], hands: [[1.6, 3, 13], [-1.6, 3.4, 12.4]], up: .5*(S(q*W) > 0)})};
/* every solid of a hero in a pose: {a, b, ra, rb, fl (how deep against how broad), c: ramp or a function of where on it} */
function solids(m, J){      // (m.kit: another's colours than the calling's, a raider's)
  const L = lookOf(m.name || m.cls, m.cls), [bh, bw] = BUILDS[L.build] || [0, 0], cls = m.cls, o = [], tall = 1 + bh*.05, broad = 1 + bw*.09 + (PLATE.has(cls) || cls === 'berserker' ? .06 : 0);
  const kit = r4(m.kit || (CLASS_INFO[cls] || {col: '150,150,170'}).col.split(',').map(Number)), hair = r4(HAIR[L.col] || HAIR.dark), skin = r4(TONE[L.tone] || TONE.fair);
  const P = (a, b, ra, rb, c, fl = 1, g = o.length, e) => o.push({a, b, ra, rb, c, fl, g, fh: e > 0 ? e : 1, cut: e === 'cut'});      /* e: 'cut' a hem cut off, not rounded; a number how flat it lies (a hat's brim) */
  const lean = J.lean || 0, up = J.up || 0, hip = [J.hip[0], J.hip[1], J.hip[2]*tall], ch = [hip[0]*.4, hip[1] + lean, hip[2] + 6.6*tall + up], sh = u => [ch[0] + u*3.6*broad, ch[1], ch[2] + .6], hd = [ch[0], ch[1] + lean*.35 + .2, ch[2] + 5.1];
  // legs and boots, the body, the belt
  for (const k of [0, 1]){ const s = k ? 1 : -1, f = J.feet[k], hp = [hip[0] + s*1.6, hip[1], hip[2]], an = [f[0]*broad, f[1], f[2] + 1.3], kn = bend(hp, an, 9.4*tall, [s*.15, 1, .25]);
    P(hp, kn, 1.75, 1.5, C.cloth, 1, 'l' + k); P(kn, an, 1.5, 1.2, PLATE.has(cls) ? C.steel : C.boot, 1, 'l' + k); P(an, [an[0], an[1] + 1.6, an[2] - .3], 1.25, 1, C.boot, 1, 'l' + k); }
  const body = cls === 'berserker' ? C.leather : PLATE.has(cls) ? C.steel : kit;
  P(hip, ch, 2.7*broad, 3.3*broad, body, .72, 'body'); P([hip[0], hip[1], hip[2] + .4], [hip[0], hip[1], hip[2] + .9], 2.9*broad, 2.9*broad, C.leather, .74, 'belt');
  // a robe to the shins, a surcoat to the knee; over the lap when sitting
  const lap = J.low ? [hip[0], hip[1] + 3.6, J.floor ? 1.8 : 4.4] : null, hem = ROBE.has(cls) ? 2.2 : 6.2, mid = [(J.feet[0][0] + J.feet[1][0])*.25, hip[1]*.5 + (J.feet[0][1] + J.feet[1][1])*.2, hem];
  if (cls !== 'berserker'){ if (lap) P([hip[0], hip[1] + 1, hip[2] - .2], ROBE.has(cls) ? [lap[0], lap[1] + .8, J.floor ? 1.6 : 3] : lap, 2.9*broad, 3.1*broad, kit, .8, 'skirt'); else P(hip, mid, 2.8*broad, ROBE.has(cls) ? 4.3*broad : 3.5*broad, kit, .74, 'skirt', 'cut'); }
  else if (!J.low) P(hip, [mid[0], mid[1], 6.8], 2.9*broad, 3.3*broad, kit, .76, 'skirt', 'cut');
  // the cloak down the back (the robed go without)
  if (!ROBE.has(cls) && cls !== 'berserker' && cls !== 'bard') P([ch[0], ch[1] - 2, ch[2] + .4], [hip[0], Math.min(hip[1], 0) - 2.8 - (J.feet[0][1] - J.feet[1][1] ? .5 : 0), J.floor ? .4 : J.low ? 2.6 : 2.6], 3*broad, 4.4*broad, kit, .3, 'cloak', 'cut');
  // arms
  const H = [];
  for (const k of [0, 1]){ const s = k ? 1 : -1, a = sh(s), b = J.hands[k], h = [b[0]*broad, b[1] + lean*.4, b[2]*tall + up*.5], e = bend(a, h, 8.8, [s*.7, -.6, -.5]), up2 = cls === 'berserker' ? skin : PLATE.has(cls) ? C.steel : kit; H[k] = h;
    P(a, e, 1.5*broad, 1.25, up2, 1, 'a' + k); P(e, h, 1.25, 1.05, cls === 'berserker' ? C.leather : PLATE.has(cls) ? C.steel : C.leather, 1, 'a' + k); P(h, h, 1.15, 1.15, skin, 1, 'h' + k); }
  if (PLATE.has(cls)) for (const s of [-1, 1]) P(sh(s), sh(s*1.12), 2.1, 1.9, cls === 'paladin' ? C.gold : C.steel, 1, 'p' + s);
  if (cls === 'berserker') P([ch[0] - 2.4, ch[1] - .6, ch[2] + 1], [ch[0] + 2.4, ch[1] - .6, ch[2] + 1], 2, 2, C.fur, 1, 'fur');
  // the head: face forward, hair over the top and back; a hood, a helm, a hat
  const tr = J.turn || 0, tl = J.tilt || 0, cs = Math.cos(tr), sn = S(tr), hp = (u, f, h) => { const f2 = f*Math.cos(tl) + h*S(tl), h2 = h*Math.cos(tl) - f*S(tl); return [hd[0] + u*cs + f2*sn, hd[1] + f2*cs - u*sn, hd[2] + h2]; };      /* a point on the head in its own turn */
  const hooded = cls === 'rogue' || cls === 'warlock', helm = cls === 'knight', bald = L.hair === 'bald', top = helm ? C.steel : hooded ? kit : bald ? skin : hair;
  P(ch, hp(0, 0, -2), 1.4, 1.4, skin, 1, 'neck');
  P(hp(0, .5, -.5), hp(0, .5, .2), 2.9, 3, skin, 1, 'head');
  for (const s of [-1, 1]) P(hp(s*1.45, 3, .1), hp(s*1.45, 3, -.2), .5, .5, C.eye, 1, 'eye');
  if (helm){ P(hp(0, -.1, .4), hp(0, -.1, .9), 3.35, 3.2, top, 1, 'cap'); P(hp(0, 3, .6), hp(0, 3, -1.8), .55, .5, top, 1, 'nasal'); P(hp(0, 1.5, 3.4), hp(0, -2.4, 3), .8, .9, kit, 1, 'crest'); }
  else if (hooded){ P(hp(0, -.8, .2), hp(0, -.9, .8), 3.5, 3.3, top, 1, 'cap'); P(hp(0, -1, -1), [ch[0], ch[1] - .6, ch[2] + .8], 3.2, 3.6, top, .8, 'cap'); }
  else { P(hp(0, -.8, .5), hp(0, -.6, 1.2), 3.45, 3.3, top, 1, 'cap');
    if (L.hair === 'spiky') for (const [u, f] of [[-2, .6], [0, 1.4], [2, .6], [-1.2, -1.6], [1.4, -1.6]]) P(hp(u*.8, f, 2.6), hp(u*1.35, f*1.2, 4.9), 1.15, .35, top, 1, 'cap');
    if (L.hair === 'mohawk') P(hp(0, 1.8, 3.4), hp(0, -2.6, 2.6), 1.1, 1.3, top, 1, 'cap');
    if (L.hair === 'long') P(hp(0, -1.4, 0), [ch[0], ch[1] - 2.4, ch[2] - 3.4], 2.9, 2.4, top, .6, 'mane');
    if (L.hair === 'wavy' || L.hair === 'curly') P(hp(0, -1.2, .2), hp(0, -1.2, -2), 3.4, 3, top, .9, 'cap');
    if (L.hair === 'bun') P(hp(0, -3, 2.4), hp(0, -3, 2.6), 1.5, 1.5, top, 1, 'bun');
    if (L.hair === 'tied'){ P(hp(0, -2.8, .6), [hd[0], hd[1] - 3.6, hd[2] - 5], 1.3, .8, top, 1, 'bun'); }
    if (L.hair === 'braids') for (const s of [-1, 1]) P(hp(s*2.6, .2, -.6), [ch[0] + s*2.7, ch[1] + 1.4, ch[2] - 3], 1.05, .8, top, 1, 'br' + s); }
  if (L.beard && !helm && L.beard !== 'stubble' && L.beard !== 'moustache') P(hp(0, 1.7, -1.7), L.beard === 'long' ? [hd[0], hd[1] + 2.2, hd[2] - 5.6] : hp(0, 1.9, -2.6), 1.9, L.beard === 'long' ? .9 : 1.4, hair, .8, 'beard');
  if (cls === 'mage'){ P(hp(0, -.3, 2.1), hp(0, -.3, 2.4), 5.4, 5.2, kit, 1, 'brim', .2); P(hp(0, -.3, 2.6), hp(0, -1, 6), 2.7, 1.3, kit, 1, 'hat'); P(hp(0, -1, 6), hp(.6, -2.6, 8), 1.2, .5, kit, 1, 'hat'); }
  if (cls === 'bard'){ P(hp(-.6, 0, 2.6), hp(.6, -.2, 2.9), 4.2, 4, kit, 1, 'brim', .42); P(hp(2.4, -.6, 3.2), hp(3.6, -2.4, 6), .7, .4, C.white, 1, 'plume'); }
  // the arms they bear: stowed on the back, stood before them, or drawn
  const hold = J.hold || '', B = ch, back = (u0, h0, u1, h1, r, c, g = 'w', f = -3.6) => P([u0, B[1] + f, B[2] + h0], [u1, B[1] + f, B[2] + h1], r, r, c, 1, g), R = H[1], Lh = H[0], at = (h, d, a, b, r, c, r2 = r) => P(h.map((v, i) => v + d[i]*a), h.map((v, i) => v + d[i]*b), r, r2, c, 1, 'w' + r);
  const shield = (x, dir) => { P(x, x.map((v, i) => v + dir[i]*.4), 3.4, 3.2, cls === 'paladin' ? C.gold : C.steel, 1, 'sh'); P(x.map((v, i) => v + dir[i]*1.1), x.map((v, i) => v + dir[i]*1.2), 1.7, 1.6, cls === 'paladin' ? C.white : kit, 1, 'boss'); };
  const n = v => { const l = Math.hypot(...v); return v.map(x => x/l); };
  if (PLATE.has(cls)){ const blade = cls === 'knight';
    if (hold === 'arms'){ const d = n([.25, .7, 1]); at(R, d, -1.4, 1.4, .6, C.wood); if (blade){ at(R, d, 1.5, 9.5, .75, C.steel, .4); } else { at(R, d, 1, 7, .6, C.wood); const h = R.map((v, i) => v + d[i]*7.4); P([h[0] - 1.6, h[1] - .6, h[2] + .4], [h[0] + 1.6, h[1] + .6, h[2] - .4], 1.5, 1.5, C.steel, 1, 'hm'); } shield([Lh[0], Lh[1] + 1, Lh[2] - .6], [-.25, 1, 0]); }
    else { if (!J.low) shield([B[0], B[1] - 3.4, B[2] - 2.6], [0, -1, 0]); if (hold === 'rest'){ P([R[0], R[1], .6], [R[0], R[1], R[2] + 1.6], .7, .7, blade ? C.steel : C.wood, 1, 'w'); P([R[0] - 1.8, R[1], blade ? R[2] - 1 : R[2] + 2], [R[0] + 1.8, R[1], blade ? R[2] - 1 : R[2] + 2], blade ? .6 : 1.5, blade ? .6 : 1.5, blade ? C.gold : C.steel, 1, 'hm'); } } }
  else if (cls === 'ranger'){ const bow = (c, f, r) => { let p = null; for (let i = 0; i <= 8; i++){ const a = (i/8 - .5)*2.3, q = c.map((v, k) => v + f[k]*(Math.cos(a) - .55)*4.4 + (k === 2 ? S(a)*8 : 0)); if (p) P(p, q, r, r, C.wood, 1, 'w'); p = q; } };
    if (hold === 'arms'){ bow([Lh[0], Lh[1] - .6, Lh[2] + .4], [0, 1, 0], .55); P(Lh, [Lh[0] + 1, Lh[1] - 5, Lh[2] + .3], .35, .35, C.white, 1, 'ar'); } else if (hold === 'rest') bow([R[0], R[1] - .5, 9], [0, 1, 0], .6); else if (!J.low) bow([B[0] - 1.4, B[1] - 3.4, B[2] - 1.6], [-.5, -.6, 0], .55);
    P([B[0] + 2.2, B[1] - 3, B[2] + 2], [B[0] - .6, B[1] - 3.2, B[2] - 5], 1.3, 1.1, C.leather, 1, 'qv'); P([B[0] + 2.4, B[1] - 3, B[2] + 2.6], [B[0] + 3.2, B[1] - 3, B[2] + 4.6], .8, .7, C.white, 1, 'fl'); }
  else if (cls === 'mage' || cls === 'warlock'){ const g = cls === 'mage' ? C.glow : C.green; if (hold || !J.low){ const x = hold === 'arms' ? n([.1, .45, 1]) : [0, 0, 1], h = R; if (hold === 'arms') at(h, x, -7, 9, .6, C.wood); else P([h[0] + .4, h[1], .3], [h[0] + .4, h[1], 23*tall], .6, .6, C.wood, 1, 'w'); const t = hold === 'arms' ? h.map((v, i) => v + x[i]*10) : [h[0] + .4, h[1], 24*tall]; P(t, t, 1.4, 1.4, g, 1, 'orb'); } }
  else if (cls === 'berserker'){ const axe = (h, d, a, b) => { at(h, d, a, b, .65, C.wood); const t = h.map((v, i) => v + d[i]*(b - 1)); P([t[0], t[1] - 1.8, t[2]], [t[0], t[1] + 1.8, t[2]], 1.9, 1.9, C.steel, 1, 'ax'); };
    if (hold === 'arms') axe(R, n([.35, .3, 1]), -3, 9); else if (hold === 'rest') axe([R[0], R[1], 6], [0, 0, 1], -5.4, 11); else if (!J.low){ back(-4, -5.5, 4.4, 5.6, .65, C.wood); P([3.2, B[1] - 3.7, B[2] + 5.8], [6, B[1] - 3.7, B[2] + 3.4], 2, 2, C.steel, 1, 'ax'); } }
  else if (cls === 'rogue'){ if (hold === 'arms') for (const h of H) at(h, n([0, .9, .5]), .6, 5.4, .55, C.steel, .3); else if (!J.low){ back(-2.6, -2, 2.6, -6.4, .5, C.steel, 'w'); back(2.6, -2, -2.6, -6.4, .5, C.steel, 'w2'); } }
  else if (cls === 'cleric'){ if (hold === 'arms'){ const d = n([.2, .6, 1]); at(R, d, -1.4, 6, .6, C.wood); const t = R.map((v, i) => v + d[i]*6.6); P(t, t, 1.8, 1.8, C.gold, 1, 'hm'); } else P([hip[0] + 3.6, hip[1], hip[2] + .5], [hip[0] + 4, hip[1], hip[2] - 4], .5, 1.3, C.gold, 1, 'hm'); P([B[0], B[1] + 2.6, B[2] - 1.4], [B[0], B[1] + 2.6, B[2] - 1.8], .9, .9, C.gold, 1, 'sy'); }
  else if (cls === 'bard'){ if (J.low){ P([-1, H[0][1], H[0][2] + .4], [1.6, H[0][1] - .6, H[0][2]], 2.5, 2.2, C.wood, .5, 'lu'); P([-1.6, H[0][1], H[0][2] + .6], [-6.4, H[0][1] - .4, H[0][2] + 3.4], .6, .6, C.wood, 1, 'ln'); } else { P([B[0], B[1] - 3.2, B[2] - 4], [B[0] - .6, B[1] - 3.2, B[2] - 3], 2.6, 2.2, C.wood, .5, 'lu'); back(-1, -2, 3.4, 5.4, .55, C.wood, 'ln'); if (hold === 'arms') at(R, n([.2, .7, 1]), 0, 7, .55, C.steel, .3); } }
  if (J.mug){ const h = H[1]; P([h[0] - .6, h[1] + 1, h[2] - .5], [h[0] - .6, h[1] + 1, h[2] + .9], 1.1, 1.1, C.wood, 1, 'mug'); }
  return o;
}
export const FW = 44, FH = 48, FX = 22, FY = 40;      // a figure's canvas, and where its feet's middle stands on it
/* the figure: o {pose, q, yaw (degrees), look (the head turned from it, to the hero's right), sc, lit}; its canvas, FX, FY at the feet */
export function figure(m, o = {}){
  const J = (POSES[o.pose] || POSES.stand)(o.q || 0); J.turn = (J.turn || 0) + (o.look || 0)*Math.PI/180; const y = (o.yaw || 0)*Math.PI/180, cy = Math.cos(y), sy = S(y), s = o.sc || 1, lit = o.lit, d = lit.dir, dl = Math.hypot(...d), D = d.map(v => v/dl);
  const Z = new Float32Array(FW*FH).fill(-1e9), K = new Int8Array(FW*FH), I = new Int16Array(FW*FH).fill(-1), T = solids(m, J), G = new Map();
  const pj = p => [FX + s*(p[0]*cy + p[1]*sy), FY - s*(p[2]*.97 + (p[1]*cy - p[0]*sy)*.24), s*(p[0]*sy - p[1]*cy)*.97 + s*p[2]*.1];      /* on the canvas, and how near us: seen from a little above */
  T.forEach((p, i) => { if (!G.has(p.g)) G.set(p.g, G.size); const A = pj(p.a), B = pj(p.b), qx = Math.sqrt(cy*cy + p.fl*p.fl*sy*sy), qz = Math.sqrt(sy*sy + p.fl*p.fl*cy*cy), qy = p.fh < 1 ? Math.hypot(p.fh, .2) : 1, ra = p.ra*s, rb = p.rb*s, R = Math.max(ra, rb), bx = (B[0] - A[0])/qx, by = (B[1] - A[1])/qy, l2 = bx*bx + by*by;
    for (let Y = Math.max(0, Math.floor(Math.min(A[1], B[1]) - R)); Y <= Math.min(FH - 1, Math.ceil(Math.max(A[1], B[1]) + R)); Y++) for (let X = Math.max(0, Math.floor(Math.min(A[0], B[0]) - R)); X <= Math.min(FW - 1, Math.ceil(Math.max(A[0], B[0]) + R)); X++){
      const px = (X + .5 - A[0])/qx, py = (Y + .5 - A[1])/qy, t0 = l2 > .01 ? (px*bx + py*by)/l2 : B[2] > A[2] ? 1 : 0, t = Math.max(0, Math.min(1, t0)), r = Math.max(.52, lerp(ra, rb, t)), dx = px - bx*t, dy = py - by*t, q = dx*dx + dy*dy; if (q > r*r || (p.cut && t0 > 1.04 + .05*((X*7) % 3))) continue;
      const nx = dx/r, ny = dy/r, nz = Math.sqrt(Math.max(0, 1 - nx*nx - ny*ny)), z = lerp(A[2], B[2], t) + r*nz*qz, k = Y*FW + X; if (z <= Z[k]) continue;
      const L = nx*D[0] - ny*D[1] + nz*D[2]; Z[k] = z; I[k] = i; K[k] = L > .62 ? 0 : L > .18 ? 1 : L > -.3 ? 2 : 3; } });
  const B = new Buf(FW, FH), id = (X, Y) => X < 0 || Y < 0 || X >= FW || Y >= FH ? -1 : I[Y*FW + X], zz = (X, Y) => id(X, Y) < 0 ? -1e9 : Z[Y*FW + X], lx = D[0] < 0 ? -1 : 1;
  for (let Y = 0; Y < FH; Y++) for (let X = 0; X < FW; X++){ const i = id(X, Y); if (i < 0) continue; const p = T[i], z = zz(X, Y); let k = K[Y*FW + X];
    const near = (a, b) => { const j = id(a, b); return j >= 0 && T[j].g !== p.g && zz(a, b) > z + 1.1; };
    if (p.c !== C.eye){ if (near(X + lx, Y) || near(X, Y - 1)) k = Math.min(3, k + 1); if (near(X, Y - 1) && near(X + lx, Y)) k = 3; }      // in the shade of a nearer part towards the light
    const out = id(X + lx, Y) < 0, far = id(X - lx, Y) < 0;
    const thin = p.ra < .8 && p.rb < .8; if (thin) k = Math.min(k, out ? 0 : 1); else if (far || id(X, Y + 1) < 0) k = 3;
    let c = p.c[p.c === C.eye ? 1 : k]; if (p.c !== C.glow && p.c !== C.green){ const t = lit.T[k]; c = [c[0]*t[0], c[1]*t[1], c[2]*t[2]]; if (out && lit.edge && Y < FY - 3) c = mix(c, lit.edge, lit.ek ?? .4); else if (far && !thin && lit.far && Y < FY - 3) c = mix(c, lit.far, lit.fk ?? .4); } else c = p.c[Math.min(k, 1)];
    B.set(X, Y, c.map(v => Math.max(0, Math.min(255, v)))); }
  return B.canvas();
}
