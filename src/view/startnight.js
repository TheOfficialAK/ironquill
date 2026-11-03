/* The start page's B and C, modelled and lit by their own fires (iq-m5-088; the user, 3 Nov: "since its built with depth
   for the A, the other 2 night and lair should get the same treatment no?"). Both are built of solids in view/startray.js
   and lit only by what burns in them:
     B, the Founders' Table (night): the guild's hall, its coursed back wall and the side wall going off into the dark, a
       chimney breast standing proud with its firebox, mantel and the guild's banner hung on it, shields on the wall, a
       beam overhead, the long table with tankards, a platter and candles, the bench, and the Company seated at the far
       side with the fire behind them (the game's own heroes, view/startheroes.js): the hearth lights the room and throws their shadows forward
       over the table, the candles light their faces from below, the sconces glow at the sides; the fire, embers and
       candle flames move, the hearth's light breathes with them.
     C, the Lair Door: a cliff of rough rock, the carved arch and its keystone, the iron-bound valves recessed behind it,
       three steps, braziers on their tripods, and the Company on the top step before it, a torch in its bracket: the
       braziers, the torch and the runes' cold light each cast their own shadows, the Company's (their unseen shapes) falling down the steps
       towards us; runes wake along the frame, mist rolls in two layers, sparks rise.
   Each is built a band of rows at a time and kept in the start page's cache like A, so a launch paints it whole. */
import { Scene, render, rimFrom, camera, mat } from './startray.js';
import { drawHero, heroesReady } from './startheroes.js';
import { Buf, canvasOf, hex, mix, rc, dot, box, softLight, flame, Parts, mistStrip, vnoise, hash, css } from './startkit.js';
import { toneAt, clothRamp } from './bannerart.js';
import { SW, SH } from './startdawn.js';

const companyOf = info => ((info.company && info.company.length) ? info.company : [{cls: 'paladin'}, {cls: 'ranger'}, {cls: 'mage'}, {cls: 'berserker'}]).slice(0, 4).map(m => m.cls);
const toCanvas = B => B.canvas();

/* ================= B ================= */
export function* buildNight(info){
  const cols = info.cols || ['#1e2a5a', '#e8b04a'], design = info.design || {div: 'plain', em: 'quill'}, cam = camera(72, 215, 1.2), S = new Scene(), ramps = cols.map(clothRamp);      // (the heroes drawn a pixel to the scene's pixel, as in the game: one pixel size on the page, view/startheroes.js)
  const stone = mat.stone([150, 138, 128], {ch: 5, len: 9, s: 3}), HX = 14;      // HX: the hearth's middle (the camera's slant puts it in the middle of the screen)
  // the room: the floor, the back wall, a beam overhead (none of them can shade anything in front of them)
  S.box(-260, 260, -320, 46, -4, 0, mat.planks([150, 104, 66], {w: 4.5}), {noShadow: true});
  S.box(-260, 260, 40, 46, 0, 400, stone, {noShadow: true});
  S.box(-200, 200, 30, 36, 112, 120, mat.planks([110, 76, 48], {w: 3}), {noShadow: true});
  // the chimney breast standing proud of the wall, its firebox, the hearth stone and the mantel
  const brM = mat.stone([168, 156, 144], {ch: 4, len: 7, s: 7});
  S.box(HX - 24, HX - 12, 28, 40, 0, 34, brM); S.box(HX + 12, HX + 24, 28, 40, 0, 34, brM);
  const banner = (p) => { const W = 20, H = 34, u = Math.floor(p[0] - HX + 10), v = Math.floor(98 - p[2]); if (u < 0 || u >= W || v < 0 || v >= H) return {c: [160, 150, 140]};
    const t = toneAt(design, u, v, W, H, {top: .38}), fold = Math.sin(u*.9)*.5 + .5, c = hex(ramps[t][fold > .66 ? 0 : fold < .33 ? 2 : 1]); return {c, spec: .06, pow: 10}; };
  S.box(HX - 24, HX + 24, 28, 40, 34, 112, (p, n) => (n[1] < -.5 && Math.abs(p[0] - HX) < 10 && p[2] > 64 && p[2] < 98) ? banner(p) : brM(p, n));
  S.box(HX - 12, HX + 12, 36, 40, 0, 30, mat.stone([70, 60, 56], {ch: 4, len: 6}), {noShadow: true});      // the firebox's back, sooted
  S.box(HX - 28, HX + 28, 20, 28, 0, 2, mat.stone([136, 128, 120], {ch: 2, len: 10}), {noShadow: true});
  S.box(HX - 29, HX + 29, 25, 31, 34, 37, mat.planks([126, 88, 54], {w: 2}));
  S.box(HX - 10, HX + 10, 31, 34, 1, 4, mat.plain([60, 40, 30]), {noShadow: true});      // the logs
  for (const x of [HX - 25, HX + 25]) S.cyl(x, 28, 1, 37, 41, mat.plain([236, 226, 206], {spec: .2}));      // candles on the mantel
  // shields on the wall, each standing off it a little (their shadows on the stone)
  for (const [x, c] of [[-26, [150, 40, 46]], [58, [120, 130, 150]]]){ S.ell(x, 38.5, 80, 8, 1.5, 8, (p) => ({c: Math.hypot(p[0] - x, p[2] - 80) < 2 ? [214, 170, 70] : Math.hypot(p[0] - x, p[2] - 80) > 6.8 ? [200, 160, 70] : c, spec: .5, pow: 30}));
    S.box(x - .6, x + .6, 37, 39, 60, 102, mat.plain([110, 78, 48])); }
  // sconces on the wall, their flames live
  for (const x of [-34, 70]) S.box(x - 1.2, x + 1.2, 37, 40, 62, 66, mat.metal([90, 84, 80]));
  // the long table before the Company, its bench behind them, what is on the table
  const oak = mat.planks([142, 98, 60], {w: 3.5, spec: .2}), n0 = S.prims.length;
  S.box(-62, 62, -42, -22, 22, 25, oak);
  for (const [x, y] of [[-58, -40], [58, -40], [-58, -24], [58, -24]]) S.box(x - 1.5, x + 1.5, y - 1.5, y + 1.5, 0, 22, mat.plain([96, 64, 40]));
  S.box(-62, 62, -10, -4, 12, 14, oak); S.box(-60, -57, -9, -5, 0, 12, mat.plain([96, 64, 40])); S.box(57, 60, -9, -5, 0, 12, mat.plain([96, 64, 40]));
  for (const [x, y] of [[-47, -33], [-23, -34], [17, -33], [41, -34]]) S.cyl(x, y, 1.5, 25, 29, mat.metal([170, 170, 178], {spec: .9, pow: 50}));      // tankards
  S.ell(1, -36, 25.3, 6, 3.6, .6, mat.metal([200, 196, 188], {spec: .8, pow: 40})); S.ell(0, -36, 26.2, 2.6, 1.8, 1.2, mat.plain([150, 96, 54], {spec: .2}));      // a platter and a loaf
  for (const x of [-36, 28]) S.cyl(x, -30, .8, 25, 31, mat.plain([238, 230, 214], {spec: .2}));      // candles on the table
  const FRONT = new Set(S.prims.slice(n0).filter(p => p.lo[1] < -20));      // the table, its legs and what is on it: drawn over the Company
  // the Company behind the table, the fire behind and between them: the game's own heroes, drawn live (view/startheroes.js);
  // here only their shapes, unseen, so the hearth throws their shadows on the wall and over the table
  const C = companyOf(info), xs = [[-38, -22, 9, 25], [-32, -16, 14], [-24, 11], [-24]][4 - C.length] || [-38, -22, 9, 25];      // (the fire seen between them)
  xs.slice(0, C.length).forEach(x => S.ell(x, -15, 13, 5, 4, 12, mat.plain([0, 0, 0]), {noHit: true}));
  // the lights: the hearth (it breathes live), the candles, the sconces, a caster's stone
  S.light(HX, 32, 9, [760, 420, 180], 84, {size: 3}); for (const x of [-36, 28]) S.light(x, -30, 32.5, [170, 120, 70], 22, {size: .5});
  for (const x of [-34, 70]) S.light(x, 35, 68, [150, 96, 50], 40, {size: .8}); for (const x of [HX - 25, HX + 25]) S.light(x, 28, 42, [70, 50, 30], 16, {size: .4});
  S.light(-40, -96, 30, [230, 140, 64], 78, {size: 3}); S.light(96, -100, 26, [150, 96, 52], 60, {size: 3});      // the hall's other fires behind us (a brazier, a sconce): the floor lit to the screen's foot (iq-m5-107)
  const G = render(S, cam, SW, SH, {amb: [26, 21, 30], soft: 3, bands: 12}); let r; while (!(r = G.next()).done) yield; const {B, ID} = r.value;
  const GF = render(S, cam, SW, SH, {amb: [26, 21, 30], soft: 3, bands: 12, only: FRONT}); while (!(r = GF.next()).done) yield; const front = r.value.B;
  // the smoke under the rafters
  for (let y = 0; y < 120; y++) for (let x = 0; x < SW; x++){ const a = (1 - y/120)*.3*(.6 + .8*vnoise(x*.05, y*.08, 8)); if (a > .03) B.set(x, y, [30, 22, 26], a); }
  yield;
  const data = {fire: cam.P(HX, 32, 3), candles: [-36, 28].map(x => cam.P(x, -30, 31)).concat([HX - 25, HX + 25].map(x => cam.P(x, 28, 41))), sconces: [-34, 70].map(x => cam.P(x, 38, 67)),
    heroes: xs.slice(0, C.length).map(x => cam.P(x, -16, 15))};      // (seated on the bench: the table hides them from the chest down)
  return nightFrom(info, {room: toCanvas(B), front: toCanvas(front)}, data);
}
export const NIGHT_LAYERS = ['room', 'front'];
const WORKS = ['talksit', 'sipsit', 'sit', 'talksit'];
export function nightFrom(info, L, data){
  const embers = new Parts(70), flick = t => .78 + .22*(Math.sin(t*9.1)*.4 + Math.sin(t*14.3 + 1)*.3 + vnoise(t*6, 0, 4)*.6);
  return {id: 'night', title: 'forge', tag: '#d8b498', band: [60, 214], flick, parts: {L, data},
    layers: [{c: L.room, live: 'room'}, {c: null, live: 'heroes'}, {c: L.front, live: 'front'}],
    live(which, g, t, dt, still, now){ const f = still ? 1 : flick(t), [fx, fy] = data.fire, I = now || info;
      if (which === 'heroes'){ const C = (I.company || []).slice(0, 4);
        C.forEach((m, i) => { const p = data.heroes[i]; if (!p || !m.layers) return; drawHero(g, {x: p[0], y: p[1], layers: m.layers, cls: m.cls, id: 'night' + i, work: WORKS[i], fc: p[0] < data.fire[0] ? 1 : -1, sc: 1, seat: true, ground: false}, t + i*1.3,
          {amb: [.3, .24, .26], key: [.5*f, .3*f, .14*f], from: data.fire, rim: [1, .72, .42], rimFrom: data.fire, front: [.28, .18, .1]}, still); });
        return; }
      if (which === 'front'){ for (const [x, y] of data.candles.slice(0, 2)){ const k = still || Math.sin(t*11 + x) > 0; dot(g, x + (k ? 1 : 0), y - 1, '#fff2a8'); dot(g, x + (k ? 0 : 1), y - 2, '#ffb03a'); softLight(g, x + .5, y - 1, 7, '255,180,90', .16); } return; }
      softLight(g, fx, fy - 10, 46, '255,140,60', .14*f, .85);      // the hearth's light breathing over the room
      flame(g, fx - 5, fy + 2, 7, 15, still ? 1 : t, 1); flame(g, fx + 1, fy + 3, 9, 20, still ? 4 : t + 3, 2); flame(g, fx + 6, fy + 2, 7, 13, still ? 8 : t + 7, 3);
      if (!still && Math.random() < dt*16) embers.spawn({x: fx - 8 + Math.random()*16, y: fy - 6, vx: (Math.random() - .5)*4, vy: -10 - Math.random()*14, life: 1.5 + Math.random()*2.5, s: Math.random()*6});
      embers.step(still ? 0 : dt, q => { q.vx += Math.sin(q.age*3 + q.s)*dt*8; });
      for (const q of embers.p){ const a = 1 - q.age/q.life; dot(g, q.x, q.y, a > .6 ? '#ffe27a' : a > .3 ? '#ffb03a' : '#c8402a', Math.min(1, a*1.4)); }
      for (const [x, y] of data.candles.slice(2).concat(data.sconces)){ const k = still || Math.sin(t*11 + x) > 0; dot(g, x + (k ? 1 : 0), y - 1, '#fff2a8'); dot(g, x + (k ? 0 : 1), y - 2, '#ffb03a'); softLight(g, x + .5, y - 1, 6, '255,180,90', .14); }
    }};
}

/* ================= C ================= */
export function* buildLair(info){
  const cols = info.cols || ['#1e2a5a', '#e8b04a'], cam = camera(97, 250, 1.24), S = new Scene();      // (the heroes a pixel to the scene's pixel; the door in the middle of the screen)
  // the ground before the door, the cliff, the arch and its keystone, the valves recessed in it, the steps
  S.box(-260, 260, -300, 60, -6, 0, mat.stone([96, 92, 104], {ch: 9, len: 12, s: 11}), {noShadow: true});      // flagstones before the door
  S.box(-260, 260, 50, 70, 0, 420, mat.rock([92, 88, 102], {relief: .8, s: 5}), {noShadow: true});
  const ring = (px, pz, ri, ro) => { if (pz <= 72) return Math.abs(px) >= ri && Math.abs(px) <= ro; const r = Math.hypot(px, pz - 72); return r >= ri && r <= ro; };
  const RUNES = []; for (let k = 0; k < 7; k++){ RUNES.push([-31, 10 + k*9.5]); RUNES.push([31, 10 + k*9.5]); } for (let k = 0; k < 9; k++){ const a = Math.PI*(k + .5)/9; RUNES.push([-Math.cos(a)*31, 72 + Math.sin(a)*31]); }
  const frameM = (p, n) => { const r = Math.hypot(p[0], p[2] - 72), ang = Math.atan2(p[2] - 72, p[0]); let k = .9 + hash(Math.floor(p[2]/9), Math.floor(p[0]/4), 3)*.15;
    if (p[2] > 72 && Math.abs(((ang/Math.PI)*9) % 1) < .06) k *= .6; if (p[2] <= 72 && (p[2] % 12) < .8) k *= .6;
    return {c: [128*k, 124*k, 136*k], spec: .08, pow: 14}; };
  S.box(-37, 37, 42, 50, 0, 110, frameM, {clip: (x, y, z) => ring(x, z, 26, 37)});
  S.box(-6, 6, 40, 46, 99, 112, (p, n) => { const fx = p[0], fz = p[2] - 105; const eye = n[1] < -.5 && Math.abs(Math.abs(fx) - 2.2) < 1 && Math.abs(fz - 1) < .8; return {c: eye ? [20, 18, 26] : [140, 134, 146], spec: .1}; });      // the keystone's carved face
  const valve = (p, n) => { const px = p[0], pz = p[2], left = px < 0, u = left ? px + 26 : px, inP = ((u % 13) > 2 && (u % 13) < 11) && ((pz % 20) > 3 && (pz % 20) < 17) && pz > 4;
    if (Math.abs(px) < .6) return {c: [30, 28, 34]}; if (Math.abs(pz - 30) < 1.2 || Math.abs(pz - 64) < 1.2) return {c: [96, 92, 100], spec: .9, pow: 50};      // iron bands
    const edge = inP ? 0 : 1; const nn = inP ? n : [n[0] + ((u % 13) < 2 ? -.5 : (u % 13) > 11 ? .5 : 0), n[1], n[2] + ((pz % 20) < 3 ? -.5 : (pz % 20) > 17 ? .5 : 0)], m = Math.hypot(...nn);
    return {c: inP ? [74, 60, 52] : [92, 74, 62], n: nn.map(q => q/m), spec: .12 + edge*.05, pow: 16}; };
  S.box(-27, 27, 48, 52, 12, 104, valve, {clip: (x, y, z) => z <= 72 ? Math.abs(x) < 27 : Math.hypot(x, z - 72) < 27});
  for (const x of [-6, 6]) S.ell(x, 47.5, 46, 2.4, .8, 2.4, mat.metal([214, 170, 70], {spec: 1, pow: 50}), {clip: (px, py, pz) => Math.hypot(px - x, pz - 46) > 1.2});      // ring handles
  const stepM = mat.stone([132, 126, 138], {ch: 4, len: 12, s: 9});
  S.box(-42, 42, 36, 50, 0, 12, stepM); S.box(-50, 50, 26, 36, 0, 8, stepM); S.box(-58, 58, 16, 26, 0, 4, stepM);
  // braziers on tripods
  for (const x of [-64, 40]){ for (const [dx, dy] of [[-3, 0], [3, 0], [0, 3]]) S.box(x + dx - .5, x + dx + .5, 24 + dy - .5, 24 + dy + .5, 4, 30, mat.metal([70, 66, 70], {spec: .5}));
    S.cyl(x, 24, 6, 30, 35, mat.metal([84, 78, 80], {spec: .7, pow: 40})); }
  // the Company on the top step before the door, the game's own heroes drawn live (view/startheroes.js); here only their
  // shapes, unseen, so the door's glow and the braziers throw their shadows down the steps
  const C = companyOf(info), xs = [[-25, -10, 5, 20], [-18, -3, 12], [-10, 5], [-3]][4 - C.length] || [-25, -10, 5, 20];
  xs.slice(0, C.length).forEach(x => S.ell(x, 42, 22, 5, 4, 11, mat.plain([0, 0, 0]), {noHit: true}));
  const tx = 30; S.box(tx - .6, tx + .6, 36, 37, 12, 44, mat.metal([80, 76, 80]));      // a torch in its bracket by the door
  // the lights: the braziers, the torch, the runes' cold glow
  for (const x of [-64, 40]) S.light(x, 24, 40, [380, 200, 90], 52, {size: 2.4}); S.light(tx, 35, 46, [200, 120, 60], 30, {size: 1});
  S.light(0, 42, 50, [70, 210, 200], 70, {size: 6});
  const G = render(S, cam, SW, SH, {amb: [16, 16, 24], soft: 3, bands: 12}); let r; while (!(r = G.next()).done) yield; const {B, ID} = r.value;
  // the dark beyond the lights: the cliff falls away into the night towards the sides and up
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++){ const v = Math.hypot((x - 72)/86, (y > 175 ? (y - 175)*.4 : y - 175)/140); if (v > .7) B.tint(x, y, [8, 8, 14], Math.min(.75, (v - .7)*1.6)); }      // (the steps and flagstones carry on lit to the screen's foot, iq-m5-107)
  yield;
  const data = {runes: RUNES.map(([x, z]) => cam.P(x, 42, z)), braziers: [-64, 40].map(x => cam.P(x, 24, 35)), torch: cam.P(tx, 36.5, 44), seam: [cam.P(0, 48, 12), cam.P(0, 48, 98)], door: cam.P(0, 48, 50), heroes: xs.slice(0, C.length).map(x => cam.P(x, 42, 12))};
  return lairFrom(info, {rock: toCanvas(B)}, data);
}
export const LAIR_LAYERS = ['rock'];
const RUNE = ['###|#..|##.|#..', '#.#|.#.|#.#|#.#', '###|.#.|.#.|###', '#..|##.|#.#|#..', '.#.|###|.#.|#.#', '##.|#.#|##.|#..', '#.#|###|#.#|..#', '.##|#..|.#.|##.'].map(r => r.split('|'));
export function lairFrom(info, L, data){
  const pulse = t => { const k = (t % 6)/6; return k > .78 ? Math.sin((k - .78)/.22*Math.PI) : 0; };
  const mistA = mistStrip(260, 40, 51, '#9ad8d0'), mistB = mistStrip(260, 30, 63, '#c8e8e4'), sparks = new Parts(40), motes = new Parts(40);
  return {id: 'lair', title: 'forge', tag: '#a8e0d8', band: [80, 226], parts: {L, data},
    layers: [{c: L.rock, live: 'door'}, {c: null, live: 'heroes'}, {c: null, live: 'mist'}],
    live(which, g, t, dt, still, now){ const P = still ? .5 : pulse(t), I = now || info;
      if (which === 'heroes'){ const C = (I.company || []).slice(0, 4);
        C.forEach((m, i) => { const p = data.heroes[i]; if (!p || !m.layers) return; const br = data.braziers[p[0] < 72 ? 0 : 1];
          drawHero(g, {x: p[0], y: p[1], layers: m.layers, cls: m.cls, id: 'lair' + i, work: i % 2 ? 'look' : null, fc: p[0] < 72 ? 1 : -1, sc: 1}, t + i*1.7,
            {amb: [.26, .28, .34], key: [.42, .26, .12], from: br, rim: [.55, .95, .9], rimFrom: data.door, rimSide: false, front: [.1 + .06*P, .16 + .1*P, .17 + .1*P]}, still); });
        return; }
      if (which === 'door'){
        const [sx, s0] = data.seam[1], s1 = data.seam[0][1]; for (let y = Math.round(s0); y < s1; y++){ const a = .2 + .35*P + (still ? 0 : .12*Math.sin(t*2 + y*.1)); dot(g, sx, y, '#9af2e0', a); }
        data.runes.forEach(([x, y], i) => { const w = still ? .6 : Math.max(0, Math.sin(t*1.6 - (i % 9)*.55)), v = Math.min(1, .2 + w*.7 + P), col = v > .85 ? '#e8fff8' : v > .6 ? '#9af2e0' : v > .35 ? '#4ad0c0' : '#2a6a70';
          const R2 = RUNE[i % 8]; for (let yy = 0; yy < 4; yy++) for (let xx = 0; xx < 3; xx++) if (R2[yy][xx] === '#') dot(g, x - 1 + xx, y - 2 + yy, col); if (v > .55) softLight(g, x, y, 5, '80,230,210', .08*v); });
        softLight(g, data.door[0], data.door[1], 44, '70,210,200', .05 + .14*P);
        for (const [x, y] of data.braziers){ flame(g, x, y, 9, 12, still ? x : t + x, x | 0); softLight(g, x, y - 4, 24, '255,150,70', .14 + (still ? 0 : .04*Math.sin(t*9 + x)));
          if (!still && Math.random() < dt*6) sparks.spawn({x: x + (Math.random() - .5)*6, y: y - 10, vx: (Math.random() - .5)*5, vy: -8 - Math.random()*8, life: 1 + Math.random()}); }
        sparks.step(still ? 0 : dt); for (const q of sparks.p) dot(g, q.x, q.y, q.age < .5 ? '#ffe27a' : '#f0702a', 1 - q.age/q.life);
        const [tx, ty] = data.torch; flame(g, tx, ty, 3, 6, still ? 2 : t*1.3, 9); softLight(g, tx, ty - 2, 14, '255,160,80', .16);
        return; }
      const ma = still ? 30 : (t*3) % 260, mb = still ? 90 : (t*5.5) % 260, my = data.braziers[0][1] + 18;
      g.globalAlpha = .28 + .2*P; g.drawImage(mistA, -Math.round(ma), my); g.drawImage(mistA, 260 - Math.round(ma), my);
      g.globalAlpha = .18; g.drawImage(mistB, Math.round(mb) - 260, my + 30); g.drawImage(mistB, Math.round(mb), my + 30); g.globalAlpha = 1;
      if (!still && Math.random() < dt*8) motes.spawn({x: 30 + Math.random()*84, y: 90 + Math.random()*100, vx: (Math.random() - .5)*2, vy: -1 - Math.random()*2, life: 3 + Math.random()*3});
      motes.step(still ? 0 : dt); for (const q of motes.p) dot(g, q.x, q.y, '#b4f6e8', Math.sin(q.age/q.life*Math.PI)*.8);
    }};
}
