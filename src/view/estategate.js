/* The guild estate's gate in stone, raised in stages with the guild's rank (the user, 12 Dec: "the gate is a wooden gate?
   it should upgrade progressive more to a proper stone gate and walls first as the guild ranks up (next is C) and
   beyond"). Up to rank D the gate is the gap in the low wall it always was; from rank C it stands in dressed stone:
     estategate   4 by 2 cells along x, the wall's line through the middle of its second row (the foot laid from the row
                  inside the wall, sim/hallgrid.js rooms.gate.stage). Look: v >> 1 the stage (0 C, 1 B, 2 A, 3 S),
                  v & 1 open (the leaves swung back inside against the piers) or shut (barred inside).
       C  two squared piers on plinths and a round-headed arch between them, oak leaves banded in iron
       B  the arch raised a course, a fighting walk on it with crenels both faces (the towers either side: hallgrid)
       A  a portcullis drawn up under the arch's head, its teeth showing
       S  the guild's gatehouse: a raised centre over the arch with its own crenels and the guild's banner on it
   Solids of the props' ray-caster (view/propart.js), registered into its MODELS by estateGateProps (called at its end),
   so this file imports nothing of it. Cosmetic: the sim's gate stays the walkable gap it was (raids, paths, leaving). */
export const ESTATE_GATE = {w: 4, h: 2, wallY: 1.5, tops: [44, 48, 50, 54]};
export const estateGateV = (stage, open) => ((Math.max(1, Math.min(4, stage)) - 1) << 1) | (open ? 1 : 0);
export function estateGateProps(MODELS, {box}){
  const gate = v => { const k = Math.min(3, v >> 1), open = v & 1, top = ESTATE_GATE.tops[k], m = k === 3 ? 'pale' : 'stone', y0 = 1.18, y1 = 1.82, s = [];
    for (const [a, b] of [[-.06, .42], [3.58, 4.06]]){      // the piers on their plinths, a darker course where the rain runs
      s.push(box(a - .05, y0 - .06, 0, b + .05, y1 + .06, 6, 'stone', {dots: ['moss', .05]}), box(a, y0, 6, b, y1, top, m, {dots: ['soot', .005]}), box(a - .03, y0 - .03, top - 14, b + .03, y1 + .03, top - 12, 'trimstone')); }
    s.push(box(.42, y0 + .02, top - 9, 3.58, y1 - .02, top, m, {dots: ['soot', .004]}), box(.42, y0, top - 12, 3.58, y0 + .06, top - 9, 'trimstone'), box(.42, y1 - .06, top - 12, 3.58, y1, top - 9, 'trimstone'));      // the arch's head and its moulding both faces
    s.push(box(1.86, y1, top - 13, 2.14, y1 + .04, top - 7, 'pale'), box(1.86, y0 - .04, top - 13, 2.14, y0, top - 7, 'pale'));      // keystones
    s.push(box(-.1, y0 - .08, top, 4.1, y1 + .08, top + 2, 'pale'));      // the cornice
    const clear = Math.min(top - 12, 38), leaf = (x0, x1, ya, yb, ax) => { for (let i = 0; i < 4; i++){ const a = i/4, b = (i + 1)/4;
        s.push(ax === 'x' ? box(x0 + (x1 - x0)*a + .006, ya, 0, x0 + (x1 - x0)*b - .006, yb, clear - 2, i % 2 ? 'oak' : 'wood') : box(x0, ya + (yb - ya)*a + .006, 0, x1, ya + (yb - ya)*b - .006, clear - 2, i % 2 ? 'oak' : 'wood')); }
      for (const z of [4, 16, clear - 10]) s.push(ax === 'x' ? box(x0, yb, z, x1, yb + .03, z + 2, 'iron', {noLine: true}) : box(x1, ya, z, x1 + .03, yb, z + 2, 'iron', {noLine: true})); };
    if (open){ leaf(.44, .58, .12, 1.4, 'y'); leaf(3.42, 3.56, .12, 1.4, 'y'); }      // open: swung in against the piers
    else { leaf(.44, 2, 1.44, 1.56, 'x'); leaf(2, 3.56, 1.44, 1.56, 'x'); s.push(box(.6, 1.36, 15, 3.4, 1.44, 17.5, 'oak'), box(1.98, 1.42, 0, 2.02, 1.58, clear - 2, 'dark', {noLine: true})); }      // shut: the bar across inside
    if (k >= 1) for (let i = 0; i < 8; i++){ const x = -.04 + i*.53; s.push(box(x, y0 - .06, top + 2, x + .26, y0 + .12, top + 8, m), box(x, y1 - .12, top + 2, x + .26, y1 + .06, top + 8, m)); }      // the walk's crenels both faces
    if (k >= 2){ for (let x = .62; x < 3.42; x += .4) s.push(box(x, 1.6, top - 20, x + .06, 1.66, top - 10, 'iron', {noLine: true}), box(x + .01, 1.6, top - 22, x + .05, 1.66, top - 20, 'steel', {noLine: true}));      // the portcullis drawn up, its teeth below the head
      for (const z of [top - 17, top - 13]) s.push(box(.56, 1.6, z, 3.44, 1.66, z + 1.4, 'iron', {noLine: true})); }
    if (k >= 3){ s.push(box(1.1, y0 - .02, top + 2, 2.9, y1 + .02, top + 16, m, {dots: ['soot', .004]}), box(1.04, y0 - .06, top + 16, 2.96, y1 + .06, top + 18, 'pale'));      // the gatehouse's raised centre
      for (let i = 0; i < 4; i++){ const x = 1.06 + i*.5; s.push(box(x, y0 - .04, top + 18, x + .26, y0 + .14, top + 24, m), box(x, y1 - .14, top + 18, x + .26, y1 + .04, top + 24, m)); }
      s.push(box(1.62, y1 + .02, top - 2, 2.38, y1 + .05, top + 14, 'blue', {noLine: true}), box(1.62, y1 + .05, top + 9, 2.38, y1 + .06, top + 12, 'gold', {noLine: true}));      // the guild's banner hung over the arch
      s.push(box(1.84, y1 + .02, top + 4, 2.16, y1 + .05, top + 8, 'gold', {noLine: true})); }
    return {w: ESTATE_GATE.w, h: ESTATE_GATE.h, solids: s, gate: true, dims: {clear}}; };
  MODELS.estategate = (v) => gate(v | 0);
  return ['estategate']; }
