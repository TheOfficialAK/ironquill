/* The travelling players' things as solids (the owner, 28 Dec: "Plays about you: travelling players act out your guild's own
   deeds, a bit wrongly"): their wagon on the road and drawn up, the boards they play on, and the beasts they make of cloth,
   hoops and a wooden head, with the players' own legs walking under them. Facing +x as built; view/playart.js turns them.
   A beast's look is a number: which (0 to 15), then the step (16), the jaw open (32) and lying dead (64). */
export const LIVERY = [['red', 'cream', 'gold'], ['blue', 'ochre', 'cream'], ['green', 'cream', 'red']];
/* which cloth beast plays which kind of foe */
export const COSTUME = {dragon: 0, serpent: 1, drake: 2, boar: 3, wolf: 4, bear: 5, elk: 6, ram: 7, turtle: 8, mammoth: 9, spider: 10, giant: 11, stone: 12, ghost: 13, bird: 14};
export function playModels(M, MAT, P){ const {box, cyl, cone, ell, rod, sph} = P, NL = {noLine: true};
  const wheel = (s, x, y, r) => { s.push(rod([x, y - .035, r], [x, y + .035, r], r, 'oak'), rod([x, y - .045, r], [x, y + .045, r], r - 2.2, 'wood', NL)); for (let k = 0; k < 4; k++){ const a = k*Math.PI/4 + .2, c = Math.cos(a)*(r - 1)/19.6, z = Math.sin(a)*(r - 1); s.push(rod([x - c, y + .05, r - z], [x + c, y + .05, r + z], .7, 'oak', NL)); } s.push(rod([x, y - .07, r], [x, y + .07, r], 2, 'iron', NL)); };
  /* the wagon: a painted body under a striped barrel of canvas, two masks on its side, the play's lumber tied on behind */
  M.pp_wagon = v => { const s = [], [A, B, C] = LIVERY[(v & 3) % 3], go = v & 4, fr = v & 8, x0 = .3, x1 = 2.3, y0 = .14, y1 = .86, ym = .5;
    for (const x of [x0 + .32, x1 - .32]) for (const y of [y0 - .03, y1 + .03]) wheel(s, x, y, 9.5);
    s.push(box(x0, y0, 9, x1, y1, 12, 'oak'), box(x0 + .02, y0 + .02, 12, x1 - .02, y1 - .02, 26, A));
    for (const x of [x0, x0 + .66, x1 - .7, x1 - .04]) s.push(box(x, y1 - .02, 12, x + .05, y1 + .015, 26, C, NL));
    s.push(box(x0 - .02, y0 - .03, 25, x1 + .02, y1 + .03, 27.4, C));
    for (let k = 0; k < 6; k++) s.push(rod([x0 + k*2/6, ym, 27], [x0 + (k + 1)*2/6, ym, 27], 8.4 - (k === 0 || k === 5 ? .5 : 0), k % 2 ? A : B, k ? NL : {}));      // the barrel, stripe by stripe
    for (const [x, m] of [[x0 + .38, 'cream'], [x1 - .4, 'ochre']]) s.push(ell(x, y1 + .02, 19, .15, .035, 4.6, m), ell(x - .055, y1 + .052, 20.4, .025, .012, .8, 'black', NL), ell(x + .055, y1 + .052, 20.4, .025, .012, .8, 'black', NL), ell(x, y1 + .052, m === 'cream' ? 16.8 : 17.2, .07, .012, .9, 'red', NL));      // the glad mask and the sad
    s.push(box(x0 + .82, y1 - .01, 14, x1 - .84, y1 + .012, 24, 'oak', NL), box(x0 + .85, y1, 15, x1 - .87, y1 + .02, 23.4, 'black', NL));      // the hatch in its side
    s.push(rod([x0 - .2, y0 + .2, 13], [x0 - .06, y0 + .2, 40], .8, 'oak'), rod([x0 - .13, y0 + .5, 12], [x0 - .02, y0 + .52, 36], .8, 'wood'), rod([x0 - .12, .32, 16], [x0 - .12, .62, 16], 5, 'ochre'), rod([x0 - .13, .3, 16], [x0 - .13, .33, 16], 5, 'red', NL));      // poles, the drum
    s.push(sph(x1 + .06, y1 - .04, 23, 1.6, 'lampglass', NL));
    if (go){ const h = 'dapple'; s.push(box(x1 - .02, y0 + .1, 15, x1 + .22, y1 - .1, 17, 'wood'), rod([x1 + .1, .4, 10], [x1 + 1.5, .32, 20], 1, 'oak'), rod([x1 + .1, .6, 10], [x1 + 1.5, .68, 20], 1, 'oak'));
      s.push(ell(x1 + .1, ym, 23, .12, .13, 6.5, 'purple'), sph(x1 + .13, ym, 32, 3.2, 'skin'), cone(x1 + .12, ym, .2, .06, 34, 36, 'black'), cone(x1 + .1, ym, .08, .02, 36, 41, 'black', NL), rod([x1 + .04, .42, 37], [x1 - .12, .4, 42], .7, 'red', NL), rod([x1 + .16, .42, 25], [x1 + .42, .45, 23], 1, 'purple', NL));
      P.horse(x1 + .34, ym, h, fr ? 1 : 0, s); s.push(rod([x1 + 1.5, ym, 33], [x1 + .4, ym, 24], .45, 'leather', NL)); }
    else s.push(rod([x1, .36, 9], [x1 + .8, .36, 1], 1, 'oak'), rod([x1, .64, 9], [x1 + .8, .64, 1], 1, 'oak'), box(x1 + .02, .3, 0, x1 + .2, .7, 4, 'wood'), box(x1 + .02, .32, 4, x1 + .11, .68, 8, 'wood'));      // the shafts on the ground, a step up at the front
    return {w: go ? 5 : 4, h: 1, solids: s, mid: go ? 1.9 : 1.5}; };
  /* the boards: planks on trestles with a painted skirt, a step at either end */
  M.pp_boards = v => { const s = [], [A, B, C] = LIVERY[v % 3], z = 10;
    for (let k = 0; k < 9; k++){ const y = .06 + k*.24; s.push(box(0, y, z - 1.8, 4, y + .225, z, k % 3 === 1 ? 'oak' : 'wood', k ? NL : {})); }
    for (const x of [.25, 2, 3.75]) for (const y of [.3, 1.95]) s.push(rod([x - .12, y, 0], [x + .05, y, z - 2], .9, 'oak'), rod([x + .12, y, 0], [x - .05, y, z - 2], .9, 'oak'));
    for (let k = 0; k < 10; k++) s.push(box(k*.4 + .01, 2.2, 1.6 + (k % 3)*.4, k*.4 + .4, 2.225, z - 1.6, k % 2 ? B : A, NL), box(k*.4 + .01, 2.215, z - 2.6, k*.4 + .4, 2.235, z - 1, C, NL));
    for (let k = 0; k < 8; k++) s.push(box(4, .1 + k*.26, 1.6 + (k % 3)*.4, 4.025, .36 + k*.26, z - 1.6, k % 2 ? A : B, NL));
    s.push(box(4.02, 1, 0, 4.42, 1.7, 5, 'wood'), box(4.02, .98, 4.4, 4.44, 1.72, 5.4, 'oak', NL));
    return {w: 5, h: 3, solids: s}; };
  /* two feet at a time under the cloth, in hose and shoes */
  const feet = (s, x, y, fr, hose, top = 9) => { for (const [d, o] of [[-.08, fr ? .1 : -.1], [.08, fr ? -.1 : .1]]) s.push(rod([x, y + d, top], [x + o, y + d, 1.4], 1.5, hose), ell(x + o + .05, y + d, 1.1, .1, .055, 1.2, 'leather')); };
  const eye = (s, x, y, z, r = 1.7) => { for (const k of [-1, 1]) s.push(sph(x, .5 + k*y, z, r, 'pale', NL), sph(x + .05, .5 + k*(y + .035), z, r*.55, 'black', NL)); };
  M.pp_beast = v => { const s = [], k = v & 15, fr = !!(v & 16), jaw = !!(v & 32), dead = !!(v & 64), y = .5;
    if (k <= 2){ const A = ['green', 'teal', 'red'][k], B = ['ochre', 'cream', 'gold'][k], n = 7, z0 = dead ? 3.6 : 15;      // the long worm: hoops of cloth in two colours, humped, a painted head on a pole
      if (!dead) for (const x of [.42, 1.12, 1.82]) feet(s, x, y, (x > 1 && x < 1.5) !== fr, x > 1.5 ? 'blue' : x > 1 ? 'russet' : 'cream');
      for (let i = 0; i < n; i++){ const x = .32 + i*.27, up = dead ? 0 : Math.sin(i*1.05 + (fr ? .7 : 0))*2.6, r = .82 + .18*Math.sin(i/(n - 1)*Math.PI); s.push(ell(x, y, z0 + up, .19, .26*r, dead ? 3.4 : 7.4*r, i % 2 ? B : A, i ? NL : {})); if (i < n - 1) s.push(cone(x, y, .07, .01, z0 + up + (dead ? 3 : 6.4*r), z0 + up + (dead ? 5.5 : 10.6*r), 'red', NL)); }
      s.push(cone(.06, y, .02, .02, z0 - 1, z0, A, NL), rod([.24, y, z0], [-.12, y + .1, z0 + (dead ? -2 : 5)], 2.4, A), rod([-.12, y + .1, z0 + (dead ? -2 : 5)], [-.34, y - .06, z0 + (dead ? -2.6 : 2)], 1.3, A), cone(-.38, y - .06, .1, .01, z0 + (dead ? -2.5 : 0), z0 + (dead ? 1 : 5), 'red', NL));
      const hx = dead ? 2.5 : 2.36, hz = dead ? 4 : 31 + (fr ? 1 : 0); if (!dead) s.push(rod([1.95, y, 18], [2.18, y, 27], 4.4, A), rod([2.14, y, 25], [2.24, y, hz], 3.6, B, NL)); else s.push(rod([2.05, y, 4], [2.3, y, 4], 3.4, A));
      s.push(box(hx - .16, y - .16, hz, hx + .2, y + .16, hz + 7, A), box(hx + .16, y - .13, hz, hx + .54, y + .13, hz + 4, A), box(hx + .5, y - .1, hz + 3.6, hx + .56, y + .1, hz + 5, A, NL));
      const jz = dead ? hz - 2.6 : jaw ? hz - 6 : hz - 2.4; s.push(box(hx - .06, y - .12, jz, hx + .48, y + .12, jz + 2.2, A), box(hx, y - .09, jz + 2.2, hx + .44, y + .09, jz + 2.9, 'red', NL)); if (jaw || dead) s.push(rod([hx + .1, y, jz + 3], [hx + .62, y + .03, jz + (dead ? 1 : 4)], .8, 'red', NL));
      for (let i = 0; i < 4; i++) for (const q of [-1, 1]) s.push(cone(hx + .2 + i*.1, y + q*.12, .025, .008, hz - 1.8, hz + .3, 'pale', NL));
      eye(s, hx + .06, .15, hz + 7, 2.1); for (const q of [-1, 1]) s.push(cone(hx - .1, y + q*.13, .06, .01, hz + 6, hz + 13, 'gold', NL), ell(hx - .16, y + q*.2, hz + 3, .03, .12, 5, 'red', NL));
      if (k !== 1) for (const q of [-1, 1]){ const w = dead ? 0 : fr ? 5 : 0; s.push(rod([1.35, y + q*.2, z0 + 5], [1.0, y + q*.72, z0 + (dead ? -2 : 22 + w)], .8, 'wood')); for (let i = 0; i < 4; i++) s.push(rod([1.3 - i*.13, y + q*.24, z0 + 4 + i*.2], [1.0 - i*.14, y + q*(.68 - i*.07), z0 + (dead ? -1.6 : 20 + w - i*3.6)], 1.7, i % 2 ? B : 'red', NL)); } }
    else if (k <= 10){ // two players under one shaggy cloth, a carved head held out in front
      const C = {3: ['leather', 'mane'], 4: ['grey', 'dark'], 5: ['mane', 'leather'], 6: ['bay', 'cream'], 7: ['cream', 'canvas'], 8: ['olive', 'moss'], 9: ['chestnut', 'bay'], 10: ['black', 'crimson']}[k], big = k === 9 || k === 5 ? 1.18 : 1, z0 = dead ? 4 : 17*big, ry = .27*big;
      if (!dead){ feet(s, .42, y, fr, 'cream', 11); feet(s, 1.08, y, !fr, k % 2 ? 'blue' : 'cgreen', 11); if (k === 10) for (const x of [.3, .7, 1.1]) for (const q of [-1, 1]) s.push(rod([x, y + q*.2, z0 + 2], [x - .04 + (fr ? .06 : 0), y + q*.62, z0 + 9], 1, 'black'), rod([x - .04 + (fr ? .06 : 0), y + q*.62, z0 + 9], [x - .08, y + q*.8, 1], .8, 'black', NL)); }
      s.push(ell(.76, y, z0, .66*big, ry, dead ? 4 : 8.2*big, C[0]), ell(.46, y, z0 + (dead ? 0 : 1.6), .36, ry*.98, dead ? 3.6 : 7.6*big, C[0], NL));
      if (!dead) for (let i = 0; i < 9; i++) for (const q of [-1, 1]) s.push(cone(.2 + i*.14, y + q*ry*.86, .015, .075, z0 - 11*big + (i*5 % 3)*1.3, z0 - 2, i % 3 === 1 ? C[1] : C[0], NL));      // the cloth's ragged hem
      s.push(ell(.62, y + ry*.86, z0 + 1, .13, .05, 2.6, 'russet', NL), ell(1.02, y - ry*.8, z0 + 2, .11, .05, 2.4, 'ochre', NL), ell(.3, y + ry*.6, z0 + 3, .1, .07, 2, 'cblue', NL));      // its patches
      if (k === 8) s.push(ell(.72, y, z0 + (dead ? 2 : 4), .62, .4, dead ? 6 : 9, 'wood'), ell(.72, y, z0 + (dead ? 2.4 : 4.6), .5, .33, dead ? 6.4 : 9.6, 'oak', NL), rod([.2, y, z0 + 5], [1.24, y, z0 + 5], .9, 'iron', NL));      // the shell, a washtub
      const hx = 1.44*(k === 9 ? 1.06 : 1), hz = dead ? 2 : k === 8 ? 17 : k === 3 ? 17 : 22*big; s.push(rod([1.14, y, z0 + 2], [hx, y, hz + 3], dead ? 2.6 : 4.4, C[0]));
      const L = {3: .42, 4: .66, 5: .34, 6: .44, 7: .36, 8: .3, 9: .34, 10: .26}[k], hm = k === 8 ? 'olive' : k === 10 ? 'black' : k === 7 ? 'mane' : C[0]; s.push(box(hx - .12, y - .15, hz, hx + .16, y + .15, hz + 7.4, hm), box(hx + .12, y - .1, hz + .4, hx + .12 + L*.7, y + .1, hz + 4.6, hm)); s.push(box(hx + .1 + L*.7, y - .07, hz + 2.6, hx + .16 + L*.7, y + .07, hz + 5, k === 3 ? 'skin' : 'black', NL));
      const jz = hz - (jaw ? 4 : 1.6); s.push(box(hx, y - .085, jz, hx + .06 + L*.66, y + .085, jz + 1.8, hm), box(hx + .04, y - .06, jz + 1.8, hx + .02 + L*.62, y + .06, jz + 2.4, 'red', NL));
      eye(s, hx + .09, .14, hz + 6, 1.6);
      for (const q of [-1, 1]){ const e = y + q*.13;
        if (k === 6) s.push(rod([hx, e, hz + 7], [hx - .1, y + q*.36, hz + 17], 1.1, 'willow'), rod([hx - .1, y + q*.36, hz + 17], [hx + .12, y + q*.5, hz + 24], .9, 'willow'), rod([hx - .06, y + q*.28, hz + 13], [hx + .2, y + q*.32, hz + 19], .8, 'willow', NL), rod([hx - .1, y + q*.36, hz + 17], [hx - .24, y + q*.5, hz + 22], .8, 'willow', NL));
        else if (k === 7) s.push(rod([hx, e, hz + 7], [hx - .18, y + q*.3, hz + 9], 1.7, 'ochre'), rod([hx - .18, y + q*.3, hz + 9], [hx - .1, y + q*.38, hz + 3], 1.4, 'ochre', NL), rod([hx - .1, y + q*.38, hz + 3], [hx + .08, y + q*.36, hz + 3], 1, 'ochre', NL));
        else if (k === 3) s.push(rod([hx + .26, y + q*.11, hz + 1], [hx + .32, y + q*.17, hz + 7], 1, 'pale'), cone(hx - .06, e, .06, .01, hz + 7, hz + 11, hm, NL));
        else if (k === 9) s.push(rod([hx + .1, y + q*.12, hz + 1], [hx + .42, y + q*.2, hz - 4], 1.4, 'pale'), rod([hx + .42, y + q*.2, hz - 4], [hx + .62, y + q*.12, hz + 2], 1, 'pale', NL), ell(hx - .1, y + q*.24, hz + 3, .05, .13, 5, C[1]));
        else if (k === 4){ s.push(cone(hx - .07, y + q*.14, .1, .012, hz + 6, hz + 13.4, hm), cone(hx - .03, y + q*.145, .05, .006, hz + 7, hz + 11.4, 'skin', NL), ell(hx + .02, y + q*.17, hz + 2.4, .12, .05, 2.6, 'pale', NL)); for (let i = 0; i < 3; i++) s.push(rod([hx - .1, y + q*.16, hz + 5 - i*2.4], [hx - .3 - i*.03, y + q*(.34 - i*.03), hz + 2 - i*3.4], 1.5, i % 2 ? 'dark' : 'pale', NL)); }      // pricked ears, pale cheeks, a ruff of rags
        else if (k !== 8 && k !== 10) s.push(cone(hx - .06, e, .06, k === 5 ? .04 : .008, hz + 6.6, hz + (k === 5 ? 10 : 13), hm, NL));
        if (k === 4 || k === 5) s.push(cone(hx + .3, y + q*.08, .02, .006, hz - 1.4, hz + .6, 'pale', NL)); }
      if (k === 9) s.push(rod([hx + .3, y, hz + 2], [hx + .4, y, hz - 7], 1.7, C[0]), rod([hx + .4, y, hz - 7], [hx + .56 + (jaw ? .14 : 0), y, hz - (jaw ? 3 : 10)], 1.2, C[0], NL));
      if (k !== 4) s.push(rod([.12, y, z0 + 2], [-.1, y, z0 + (dead ? 0 : -5)], 1, 'rope'));
      if (k === 4) s.push(rod([.14, y, z0 + 2], [-.2, y, z0 + (dead ? 0 : 3)], 2.2, C[0]), ell(-.34, y, z0 + (dead ? -1 : 0), .22, .12, 4.4, C[0]), ell(-.5, y, z0 + (dead ? -1.4 : -3), .09, .08, 2.8, 'pale', NL), ell(.66, y, z0 + (dead ? 2.4 : 6.4), .5, .12, 2.6, C[1], NL));      // a brush of a tail, a dark back
      if (k === 6 || k === 7) s.push(box(hx + .02, y - .17, hz + 1, hx + .06, y + .17, hz + 7.6, 'red', NL), sph(hx + .06, y + .18, hz + 1, 1.2, 'gold', NL)); }
    else if (k === 11 || k === 12){ // one player on another's shoulders under a long coat, broom arms and a sack for a face
      const A = k === 11 ? 'russet' : 'grey', F = k === 11 ? 'burlap' : 'stone', B = k === 11 ? 'cgreen' : 'dark';
      if (dead){ s.push(ell(.6, y, 4, .6, .3, 4.2, A), ell(1.32, y, 5, .24, .24, 5, F), rod([.8, .7, 4], [1.3, .98, 1.6], 1.8, A)); feet(s, .02, y, fr, 'cream', 4); return {w: 2, h: 1, solids: s, mid: .75}; }
      feet(s, .5, y, fr, 'cream', 9); s.push(cone(.5, y, .33, .2, 5, 31, A), cone(.5, y, .24, .12, 30, 37, A, NL));
      for (let i = 0; i < 4; i++) s.push(sph(.5 + .31 - i*.03, y, 9 + i*6, 1.3, 'gold', NL)); s.push(cone(.5, y, .335, .32, 14, 17, B, NL));
      for (const q of [-1, 1]){ const up = (q > 0) === jaw; s.push(rod([.52, y + q*.2, 32], [.8, y + q*.56, up ? 43 : 22], 2.2, A), rod([.8, y + q*.56, up ? 43 : 22], [.86, y + q*.6, up ? 48 : 18], 2.6, 'straw')); }
      if (k === 11) s.push(rod([.86, y + .6, jaw ? 46 : 19], [1.1, y + .64, jaw ? 62 : 8], 1.6, 'wood'), ell(1.13, y + .645, jaw ? 65 : 5, .12, .12, 4.6, 'oak'));
      s.push(sph(.54, y, 44, 6.8, F), ell(.76, y, 42, .1, .24, k === 11 ? 5 : 1.4, k === 11 ? 'straw' : 'dark', NL), sph(.88, y, 45, 1.9, k === 11 ? 'red' : 'grey', NL)); eye(s, .8, .11, 47, 1.7); s.push(k === 11 ? cone(.52, y, .3, .02, 48, 55, B) : box(.36, .34, 49, .72, .66, 53, 'grey')); }
    else if (k === 13){ // the dead: a sheet, a turnip and some black paint
      if (dead){ s.push(ell(.5, y, 2, .52, .34, 3, 'cream'), ell(.3, y - .12, 4, .22, .16, 2.6, 'pale'), ell(1.02, y + .04, 4.6, .22, .22, 4.6, 'cream')); for (let i = 0; i < 6; i++) s.push(rod([.12 + i*.13, y - .26 + i % 2*.1, 4], [.06 + i*.15, y + .4, 1.2], 1.4, i % 2 ? 'pale' : 'cream', i % 2 ? {} : NL)); for (const [a, b, z, w, h, m] of [[1.1, .2, 6.4, .055, 2, 'black'], [1.22, .06, 6.4, .055, 2, 'black'], [1.18, .2, 3, .07, 1.1, 'black'], [.6, .3, 3.4, .1, 1.6, 'cblue']]) s.push(ell(a, y + b, z, w, w, h, m, NL)); s.push(rod([.5, y + .5, 1], [1.05, y + .56, 1], .8, 'wood'), rod([.2, y - .5, 1], [.72, y - .44, 1], .8, 'wood')); return {w: 2, h: 1, solids: s, mid: .6}; }
      // a patched bedsheet over a player who holds it up on two sticks, its face cut out with shears and painted round; the face looks a little to the crowd
      feet(s, .5, y, fr, 'russet', 6); s.push(cone(.5, y, .36, .2, 5, 23, 'cream'), ell(.52, y, 27.5, .29, .29, 8.4, 'cream'));
      for (let i = 0; i < 9; i++){ const t = i*.7, c = Math.cos(t), n = Math.sin(t); s.push(rod([.5 + c*.4, y + n*.4, 3 + i % 3*1.3], [.5 + c*.22, y + n*.22, 21], 1.5, i % 2 ? 'pale' : 'cream', i % 2 ? {} : NL)); }
      for (const q of [-1, 1]){ const h = jaw ? 32 : 23; s.push(rod([.52, y + q*.14, 21], [.74, y + q*.52, h], 2.6, 'cream'), rod([.62, y + q*.34, h - 5], [.66, y + q*.4, h - 14], 1.7, 'pale', NL), rod([.72, y + q*.5, h - 1], [.74, y + q*.54, h - 11], 1.5, 'cream', NL)); }
      { const F = (t, z, r, w, h, m) => s.push(ell(.52 + Math.cos(t)*r, y + Math.sin(t)*r, z, w, w, h, m, NL)); F(.3, 29, .25, .07, 2.8, 'black'); F(1.3, 29, .25, .07, 2.8, 'black'); F(.8, 23.4, .265, .08, jaw ? 3.4 : 1.7, 'black'); F(.9, 13, .29, .09, 2.6, 'cblue'); F(.2, 8.6, .33, .08, 2.2, 'ochre'); }
      s.push(rod([.26, y + .34, 15], [.72, y + .36, 13], .8, 'grey', NL), sph(.8, y + .36, 11.6, 1.8, 'dark', NL)); }
    else { // the great bird: one player, two bedsheet wings and a cone for a beak
      const z = dead ? 4 : 19; if (!dead) feet(s, .6, y, fr, 'ochre', 10); s.push(ell(.6, y, z, .34, .24, dead ? 4 : 8, 'russet'), rod([.8, y, z + 2], [.96, y, z + (dead ? 0 : 12)], 3.2, 'saffron'), sph(1.0, y, z + (dead ? 1 : 14), 4, 'saffron'), rod([1.12, y, z + (dead ? 1 : 14)], [1.42, y, z + (dead ? 0 : 11)], 1.5, 'ochre')); eye(s, 1.1, .12, z + (dead ? 3 : 16), 1.5);
      for (const q of [-1, 1]) for (let i = 0; i < 5; i++) s.push(rod([.7 - i*.1, y + q*.16, z + 3], [.62 - i*.16, y + q*(.95 - i*.1), dead ? 1.6 : z + (jaw ? 17 - i*2 : -5 + i)], 1.9, i % 2 ? 'cream' : 'saffron', i ? NL : {})); for (let i = -1; i < 2; i++) s.push(rod([.3, y, z], [-.05, y + i*.16, z + (dead ? -2 : 4)], 1.5, i ? 'cream' : 'russet', NL)); }
    return {w: k <= 2 ? 3 : 2, h: 1, solids: s, mid: k <= 2 ? 1.2 : k <= 10 ? .85 : .55}; }; }
