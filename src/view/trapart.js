/* Traps as real mechanisms (R1-C; the user, 1 Dec: "dungeons have the same issue of traps"): every seen trap was the same
   spikes sprite, armed or sprung. Here each is a mechanism of its own, armed (its tell for a sharp eye: the slots, the
   slot of the blade, the plate and the holes) and sprung (its own animation, read from the sim's own tr.sprung, which
   counts down from 3 s as it goes off). Solids of the props' ray-caster (view/propart.js), one cell, registered into its
   MODELS by trapProps; the kind by the trap's cell (trapKind), never the sim's (it keeps one 'spikes' kind and its harm).
     (made safe, world growth 3: pose TRAP_SAFE, once a hero has disarmed it: the spikes' slots pegged with wood, the
     blade stood half out with a bar through its arm, the head's mouth stuffed with rag)
     trapspikes  a plate pierced with slots; sprung, the spikes stab up through them and sink back
     trapblade   a slot across the floor with its pivot; sprung, a crescent blade swings up out of it and back
     trapdarts   a pressure plate, a carved head at the passage's side with holes in its mouth; sprung, the plate sinks and
                 the darts fly (view/world.js draws their flight)
   Look (v's low bits): the dungeon's style (GATE_STYLES, its stone and iron). Pose: the frame, 0 armed, 1 to 6 as it goes off. */
export const TRAP_KINDS = ['spikes', 'blade', 'darts'], TRAP_FRAMES = 6, TRAP_SAFE = 7;
const hc = (x, y) => { let h = Math.imul(x + 31, 374761393) ^ Math.imul(y + 17, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
/* the trap's kind by its cell (a third each), and the frame from the sim's countdown (3 s to 0): out fast, back slow */
/* (412: the plates of one trap laid as a row or a field, sim/dungeon.js TRAPS, are one mechanism, the kind of its first
   plate's cell; a field in the open floor of a hall is spikes or blades, never darts with no wall to shoot from) */
export const trapKind = tr => { const k = TRAP_KINDS[Math.floor(hc(tr.gx != null ? tr.gx : Math.floor(tr.x), tr.gy != null ? tr.gy : Math.floor(tr.y))*3)]; return tr.field && k === 'darts' ? 'spikes' : k; };
export function trapFrame(tr){ if (tr.disarmed) return TRAP_SAFE; const left = tr.sprung || 0; if (left <= 0) return 0; const t = 3 - left; return t < .25 ? 1 + Math.floor(t/.25*3) : Math.max(1, TRAP_FRAMES - Math.floor((t - .25)/2.75*(TRAP_FRAMES - 1))); }
export function trapProps(MODELS, P){ const {box, cyl, cone, rod, sph} = P;
  const STONE = ['stone', 'bark', 'pale', 'basalt', 'marble', 'basalt', 'stone', 'brick'];
  const plate = (v, s, sunk) => { const m = STONE[v & 7] || 'stone'; s.push(box(.12, .12, -.2, .88, .88, sunk ? .2 : .8, m)); s.push(box(.1, .1, -.3, .9, .12, .9, 'dark', {noLine: true}), box(.1, .88, -.3, .9, .9, .9, 'dark', {noLine: true})); };
  MODELS.trapspikes = (v, sd, c, pose) => { const s = [], f = pose | 0; plate(v, s, false); const safe = f === TRAP_SAFE, up = f <= 0 || safe ? 0 : f <= 3 ? f/3 : (TRAP_FRAMES - f + 1)/3*.8;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ const x = .22 + i*.19, y = .22 + j*.19; s.push(box(x - .03, y - .03, .78, x + .03, y + .03, .84, 'black', {noLine: true, noShadow: true}));      // the slots
      if (up > .02) s.push(cone(x, y, .035, .003, .8, .8 + up*16, 'steel')); if (safe && (i + j) % 2) s.push(cyl(x, y, .045, .8, 2.4, 'wood')); }      // (made safe: pegs in its slots, a wedge under its edge, the chalk ring a hero leaves)
    if (safe){ s.push(rod([.08, .9, .9], [.5, .97, 1.2], 1.2, 'oak')); for (let k = 0; k < 10; k++){ const a = k*Math.PI/5; s.push(rod([.5 + Math.cos(a)*.42, .5 + Math.sin(a)*.42, .86], [.5 + Math.cos(a + .4)*.42, .5 + Math.sin(a + .4)*.42, .86], .35, 'pale', {noLine: true, noShadow: true})); } }
    return {w: 1, h: 1, solids: s}; };
  MODELS.trapblade = (v, sd, c, pose) => { const s = [], f = pose | 0, m = STONE[v & 7] || 'stone'; s.push(box(.04, .04, 0, .96, .96, .4, m, {noLine: true}));
    s.push(box(.08, .46, .3, .92, .54, .5, 'black', {noLine: true, noShadow: true}), cyl(.06, .5, .05, 0, 2, 'iron'), cyl(.94, .5, .05, 0, 2, 'iron'));      // the slot and its pivot's housings
    if (f > 0){ const A = [-.95, -.45, 0, .45, .95, .5], a = f === TRAP_SAFE ? -.5 : A[f - 1], L = .4, Z = 50, px = .5, pz = -3, at = (b, r) => [px + Math.sin(b)*r, .5, pz + Math.cos(b)*r*Z];      // a pendulum's swing about its pivot under the floor, never below it
      s.push(rod([px, .5, .3], at(a, L*.78), 2.4, 'iron'), cyl(px, .5, .1, .2, 1.4, 'iron'));      // its pivot arm and its hub in the slot
      const arc = (b, w, m, o) => { for (let k = -5; k <= 5; k++){ const c = b + k*.14, r0 = L*(.8 + Math.abs(k)*.012), r1 = L*(1.22 - Math.abs(k)*.035), p0 = at(c, r0), p1 = at(c, r1); if (p0[2] < .5 || p1[2] < .5) continue; s.push(rod(p0, p1, w, m, o)); } };
      arc(a, 1.5, 'steel'); for (let k = -5; k <= 4; k++){ const p0 = at(a + k*.14, L*(1.22 - Math.abs(k)*.035)), p1 = at(a + (k + 1)*.14, L*(1.22 - Math.abs(k + 1)*.035)); if (p0[2] > .5 && p1[2] > .5) s.push(rod(p0, p1, .7, 'snow', {noLine: true})); }      // the crescent and its lit edge
      if (f >= 2 && f <= 5){ const prev = A[f - 2]; for (const q of [.33, .66]){ const b = prev + (a - prev)*q, p0 = at(b - .5, L*1.2), p1 = at(b + .5, L*1.2); if (p0[2] > .5 && p1[2] > .5) s.push(rod(p0, at(b, L*1.24), .4, 'pale', {noLine: true, noShadow: true}), rod(at(b, L*1.24), p1, .4, 'pale', {noLine: true, noShadow: true})); } } }      // the smear of its swing
    if (f === TRAP_SAFE) s.push(rod([.3, .22, 1.2], [.36, .8, 6.5], 1.3, 'oak'), rod([.2, .5, 7], [.62, .5, 6], 1, 'wood'));      // (made safe: the blade stood in its slot, a stake through its arm)
    if (!f) s.push(box(.3, .47, .5, .7, .53, .9, 'steel', {noLine: true}));      // its edge just showing in the slot
    return {w: 1, h: 1, solids: s}; };
  MODELS.trapdarts = (v, sd, c, pose) => { const s = [], f = pose | 0, m = STONE[v & 7] || 'stone', safe = f === TRAP_SAFE; plate(v, s, f > 0 && !safe);
    if (safe) s.push(rod([.1, .32, 6.8], [.3, .4, 7.4], 2, 'plaster'), rod([.2, .38, 7], [.24, .44, 4.2], 1.1, 'plaster', {noLine: true}), rod([.36, .86, .9], [.8, .92, 1.3], 1.2, 'oak'));      // (made safe: a rag stuffed in its mouth, a wedge under the plate)
    s.push(box(.06, .06, 0, .32, .28, 4, m), box(.03, .03, 4, .35, .3, 15, m), box(.01, .01, 15, .37, .32, 16.4, m), box(.04, .3, 12.4, .34, .34, 14, m));      // its pillar, the carved head on it, its crown, the heavy brow
    for (const x of [.12, .26]){ s.push(box(x - .045, .3, 10.2, x + .045, .31, 12.2, 'black', {noLine: true, noShadow: true})); s.push(sph(x, .312, 11.2, .7, f > 0 && !safe ? 'ember' : 'dark', {noLine: true})); }      // its eye sockets, the eyes lit as it fires
    s.push(box(.16, .3, 8.4, .22, .36, 10.6, m), box(.12, .3, 6, .26, .31, 8, 'black', {noLine: true, noShadow: true}), box(.08, .3, 4.4, .3, .34, 5.8, m));      // its nose, its round open mouth, the chin
    if (f >= 1 && f <= 4) for (const [k, y, z] of [[0, .4, 7.2], [1, .52, 6.8], [2, .64, 7.4]]){ const x = .32 + f*.17 + k*.04; s.push(rod([x, y, z], [x + .4, y + .04, z - .4], .6, 'pale', {noLine: true}), rod([x - .02, y, z + .1], [x + .04, y + .01, z], .9, 'crimson', {noLine: true})); }      // the darts in flight, thin lines
    return {w: 1, h: 1, solids: s}; };
  return ['trapspikes', 'trapblade', 'trapdarts']; }
