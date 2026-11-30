/* Traps as real mechanisms (R1-C; the user, 1 Dec: "dungeons have the same issue of traps"): every seen trap was the same
   spikes sprite, armed or sprung. Here each is a mechanism of its own, armed (its tell for a sharp eye: the slots, the
   slot of the blade, the plate and the holes) and sprung (its own animation, read from the sim's own tr.sprung, which
   counts down from 3 s as it goes off). Solids of the props' ray-caster (view/propart.js), one cell, registered into its
   MODELS by trapProps; the kind by the trap's cell (trapKind), never the sim's (it keeps one 'spikes' kind and its harm).
     trapspikes  a plate pierced with slots; sprung, the spikes stab up through them and sink back
     trapblade   a slot across the floor with its pivot; sprung, a crescent blade swings up out of it and back
     trapdarts   a pressure plate, a carved head at the passage's side with holes in its mouth; sprung, the plate sinks and
                 the darts fly (view/world.js draws their flight)
   Look (v's low bits): the dungeon's style (GATE_STYLES, its stone and iron). Pose: the frame, 0 armed, 1 to 6 as it goes off. */
export const TRAP_KINDS = ['spikes', 'blade', 'darts'], TRAP_FRAMES = 6;
const hc = (x, y) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
/* the trap's kind by its cell (a third each), and the frame from the sim's countdown (3 s to 0): out fast, back slow */
export const trapKind = tr => TRAP_KINDS[Math.floor(hc(Math.floor(tr.x), Math.floor(tr.y))*3)];
export function trapFrame(tr){ const left = tr.sprung || 0; if (left <= 0) return 0; const t = 3 - left; return t < .25 ? 1 + Math.floor(t/.25*3) : Math.max(1, TRAP_FRAMES - Math.floor((t - .25)/2.75*(TRAP_FRAMES - 1))); }
export function trapProps(MODELS, P){ const {box, cyl, cone, rod, sph} = P;
  const STONE = ['stone', 'bark', 'pale', 'basalt', 'marble', 'basalt', 'stone', 'brick'];
  const plate = (v, s, sunk) => { const m = STONE[v & 7] || 'stone'; s.push(box(.12, .12, -.2, .88, .88, sunk ? .2 : .8, m)); s.push(box(.1, .1, -.3, .9, .12, .9, 'dark', {noLine: true}), box(.1, .88, -.3, .9, .9, .9, 'dark', {noLine: true})); };
  MODELS.trapspikes = (v, sd, c, pose) => { const s = [], f = pose | 0; plate(v, s, false); const up = f <= 0 ? 0 : f <= 3 ? f/3 : (TRAP_FRAMES - f + 1)/3*.8;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ const x = .22 + i*.19, y = .22 + j*.19; s.push(box(x - .03, y - .03, .78, x + .03, y + .03, .84, 'black', {noLine: true, noShadow: true}));      // the slots
      if (up > .02) s.push(cone(x, y, .035, .003, .8, .8 + up*16, 'steel')); }
    return {w: 1, h: 1, solids: s}; };
  MODELS.trapblade = (v, sd, c, pose) => { const s = [], f = pose | 0, m = STONE[v & 7] || 'stone'; s.push(box(.04, .04, 0, .96, .96, .4, m, {noLine: true}));
    s.push(box(.08, .46, .3, .92, .54, .5, 'black', {noLine: true, noShadow: true}), cyl(.06, .5, .05, 0, 2, 'iron'), cyl(.94, .5, .05, 0, 2, 'iron'));      // the slot and its pivot's housings
    if (f > 0){ const a = [-.95, -.45, 0, .45, .95, .5][f - 1], L = .4, Z = 50, px = .5, pz = -3, at = (b, r) => [px + Math.sin(b)*r, .5, pz + Math.cos(b)*r*Z];      // a pendulum's swing about its pivot under the floor, never below it
      s.push(rod([px, .5, .3], at(a, L*.9), 1.8, 'iron'));
      for (let k = -4; k <= 4; k++){ const b = a + k*.18, p0 = at(b, L*.86), p1 = at(b, L*(1.24 - Math.abs(k)*.04)); if (p0[2] < .5 || p1[2] < .5) continue; s.push(rod(p0, p1, k === 0 ? 1.6 : 1.1, 'steel')); } }      // the crescent blade, broad in its middle
    else s.push(box(.3, .47, .5, .7, .53, .9, 'steel', {noLine: true}));      // its edge just showing in the slot
    return {w: 1, h: 1, solids: s}; };
  MODELS.trapdarts = (v, sd, c, pose) => { const s = [], f = pose | 0, m = STONE[v & 7] || 'stone'; plate(v, s, f > 0);
    s.push(box(.04, .04, 0, .34, .3, 13, m), box(.02, .02, 13, .36, .32, 14.6, m));      // a carved head at the passage's side
    s.push(box(.06, .3, 8, .3, .32, 11, m), box(.08, .3, 5, .28, .33, 7.5, 'dark'));      // its brow and its open mouth
    for (const x of [.13, .19, .25]) s.push(cyl(x, .325, .018, 6, 6.6, 'black', {noLine: true, noShadow: true}));      // the holes the darts fly from
    s.push(sph(.11, .31, 9.4, .7, f > 0 ? 'ember' : 'dark', {noLine: f > 0}), sph(.25, .31, 9.4, .7, f > 0 ? 'ember' : 'dark', {noLine: f > 0}));      // its eyes, lit as it fires
    if (f >= 1 && f <= 4) for (const [k, y, z] of [[0, .42, 6.4], [1, .55, 6.1], [2, .66, 6.6]]){ const x = .3 + f*.16 + k*.05; s.push(rod([x, y, z], [x + .16, y + .02, z - .2], .55, 'dark'), cone(x + .16, y + .02, .02, .003, z - .5, z + .3, 'steel', {noLine: true}), rod([x - .03, y, z], [x, y, z], .9, 'red', {noLine: true})); }      // the darts in flight, their red flights
    return {w: 1, h: 1, solids: s}; };
  return ['trapspikes', 'trapblade', 'trapdarts']; }
