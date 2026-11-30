/* The dungeons' pieces made whole (R1-B and R1-E; the user, 1 Dec: "assets that should be 2 or more cells but are just
   repeated ... further more obvious in the larger scale dungeons"): what a dungeon laid as one-cell sprites, each a piece
   across its own footprint, in its facings, with depth; and the set pieces at their scale, grander in the grander
   dungeons. Solids of the props' ray-caster (view/propart.js), built along x with their front to +y, turned by the
   caller; registered into propart's MODELS by dunProps (called at its end), so this file imports nothing of it.
   Look (v's low bits): the dungeon's style (view/gateart.js GATE_STYLES) for its stone, metal and cloth; bit 3 a second
   form where a piece has one.
     sarcophagus  2x1: a carved chest tomb, its lid an effigy of the dead with hands folded on a sword (bit 3: the lid
                  cracked and pushed askew)
     altar2       2x1: a long altar of dressed stone, its cloth, candles at either end and a bowl between (bit 3: the
                  cult's, black stone and a blood channel)
     greatforge   2x2: a hearth under its stone hood, the chimney going up, the fire's mouth, bellows at its side
     statueplinth 1x1: a robed figure on a stepped plinth, a head over a man (bit 3: fallen, only its feet on the plinth)
     dais         3x2: the throne on its dais, three steps, a canopy on posts (grander in a grand dungeon: dais4, a wider
                  canopy and braziers either side)
     boneshelf    2 to 4: the ossuary's long shelves, skulls in rows, long bones stacked
     fallen       2x2: collapsed masonry, a vault rib and dressed blocks among rubble */
export const DUN_LONG = ['sarcophagus', 'altar2', 'greatforge', 'statueplinth', 'dais3', 'dais4', 'boneshelf2', 'boneshelf3', 'boneshelf4', 'fallen'];
export function dunProps(MODELS, P){ const {box, cyl, cone, rod, sph, ell, hh} = P;
  const ST = [['stone', 'dark', 'red'], ['bark', 'char', 'green'], ['pale', 'snow', 'navy'], ['basalt', 'rust', 'crimson'], ['marble', 'gold', 'cream'], ['basalt', 'crimson', 'black'], ['stone', 'iron', 'red'], ['brick', 'rust', 'cloth']];
  const of = v => ST[v & 7] || ST[0];
  MODELS.sarcophagus = (v) => { const [m, t] = of(v), s = [box(.06, .14, 0, 1.94, .86, 1.2, m), box(.1, .18, 1.2, 1.9, .82, 9, m)];
    for (let x = .3; x < 1.8; x += .4) s.push(box(x, .82, 2.4, x + .26, .84, 7.6, t, {noLine: true}));      // the carved arcading down its side
    const cracked = v & 8, dx = cracked ? .16 : 0, tilt = cracked ? .08 : 0;
    s.push(box(.04 + dx, .12 + tilt, 9, 1.96 + dx, .88 + tilt, 10.6, m));      // the lid
    if (!cracked){ s.push(box(.24, .32, 10.6, .4, .68, 12, m), sph(.44, .5, 13.4, 2.8, m), box(.58, .32, 10.6, 1.5, .68, 13.2, m), box(1.5, .34, 10.6, 1.62, .48, 14.6, m), box(1.5, .52, 10.6, 1.62, .66, 14.6, m));      // the effigy: a pillow, its head, its body, its feet upright
      s.push(rod([.66, .5, 13.6], [1.56, .5, 13.6], .8, 'steel'), box(.62, .38, 13.2, .7, .62, 14, 'steel'), sph(.6, .5, 13.8, .8, 'gold')); }      // the sword on its breast, the hands on its hilt      // the sword on its breast
    else s.push(box(.06, .16, 9, .3, .84, 9.1, 'black', {noLine: true, noShadow: true}));      // the dark inside where the lid has moved
    return {w: 2, h: 1, solids: s}; };
  MODELS.altar2 = (v) => { const cult = v & 8, [m, t, c] = cult ? ST[5] : of(v), s = [box(.08, .2, 0, 1.92, .8, 12, m), box(.04, .16, 12, 1.96, .84, 13.4, m)];
    s.push(box(.12, .24, 1.2, 1.88, .76, 2, t, {noLine: true}));
    if (cult) s.push(box(.3, .45, 13.4, 1.7, .55, 13.5, 'crimson', {noLine: true}), box(1.7, .45, 9, 1.74, .55, 13.4, 'crimson', {noLine: true}));      // the channel and where it runs down
    else s.push(box(.06, .3, 13.4, 1.94, .7, 13.7, c, {noLine: true}), box(.5, .79, 7, 1.5, .81, 13.7, c, {noLine: true}));      // the cloth, hanging down its front
    for (const x of [.24, 1.76]){ s.push(cyl(x, .5, .06, 13.7, 14.4, 'gold'), cyl(x, .5, .03, 14.4, 18.4, 'cream'), box(x - .015, .485, 18.4, x + .015, .515, 19.8, 'fire', {noShadow: true, noLine: true})); }
    s.push(cyl(1, .5, .14, 13.7, 15, cult ? 'black' : 'gold'));
    return {w: 2, h: 1, solids: s}; };
  MODELS.greatforge = (v) => { const [m] = of(v), s = [box(.1, .1, 0, 1.9, 1.3, 12, m)];
    s.push(box(.5, 1.28, 2, 1.5, 1.32, 9, 'black', {noLine: true, noShadow: true}), box(.6, 1.3, 2.4, 1.4, 1.34, 5, 'ember', {noLine: true, noShadow: true}));      // the fire's mouth
    s.push(box(0, 0, 12, 2, 1.5, 15, m), box(.3, .2, 15, 1.7, 1.2, 22, m), box(.6, .4, 22, 1.4, 1, 48, m), box(.55, .35, 48, 1.45, 1.05, 50, 'dark'));      // the hood and the chimney
    s.push(box(1.92, .3, 2, 2, 1.1, 8, 'iron'));
    s.push(ell(.4, 1.7, 3, .3, .18, 3, 'leather'), rod([.12, 1.7, 3], [-.1, 1.7, 6], 1, 'oak'), box(.68, 1.6, 0, .78, 1.8, 3, 'oak'));      // the bellows at its side
    return {w: 2, h: 2, solids: s}; };
  MODELS.statueplinth = (v) => { const [m] = of(v), s = [box(.06, .06, 0, .94, .94, 2, m), box(.14, .14, 2, .86, .86, 5, m), box(.2, .2, 5, .8, .8, 6, m)];
    if (v & 8) s.push(box(.3, .34, 6, .46, .6, 9, m), box(.54, .34, 6, .7, .6, 8.4, m));      // only its feet left
    else { s.push(cone(.5, .5, .22, .14, 6, 26, m), box(.36, .36, 20, .64, .64, 30, m), sph(.5, .5, 33, 3.2, m));      // the robe, the shoulders, the head
      s.push(rod([.36, .44, 28], [.2, .3, 20], 1.6, m), rod([.64, .44, 28], [.62, .3, 16], 1.6, m), rod([.62, .3, 16], [.62, .3, 36], .7, m)); }      // an arm folded, the other holding a staff
    return {w: 1, h: 1, solids: s}; };
  const dais = (n, v) => { const [m, t, c] = of(v), s = [], d = 2;
    for (let k = 0; k < 3; k++) s.push(box(k*.18, k*.16, k*2, n - k*.18, d - k*.1, (k + 1)*2, m));      // three steps
    const cx = n/2; s.push(box(cx - .42, .4, 6, cx + .42, 1.2, 14, m), box(cx - .46, .36, 14, cx + .46, .52, 34, m), box(cx - .54, .4, 6, cx - .4, 1.1, 18, m), box(cx + .4, .4, 6, cx + .54, 1.1, 18, m));      // the throne: seat, high back, arms
    s.push(box(cx - .3, .54, 14, cx + .3, 1.1, 14.6, c, {noLine: true}), box(cx - .32, .5, 16, cx + .32, .54, 32, c, {noLine: true}), sph(cx, .44, 35.5, 2.4, t));      // its cushion and hanging, a finial
    for (const x of [cx - (n > 3 ? 1.3 : .9), cx + (n > 3 ? 1.3 : .9)]) s.push(cyl(x, .3, .06, 6, 44, t));
    s.push(box(cx - (n > 3 ? 1.4 : 1), .2, 44, cx + (n > 3 ? 1.4 : 1), 1, 45.6, c), box(cx - (n > 3 ? 1.4 : 1), .98, 38, cx + (n > 3 ? 1.4 : 1), 1, 45.6, c, {noLine: true}));      // the canopy, its valance
    if (n > 3) for (const x of [.3, n - .3]){ s.push(cyl(x, 1.6, .14, 0, 12, 'iron'), cone(x, 1.6, .2, .26, 12, 15, 'iron'), sph(x, 1.6, 16, 2.6, 'fire', {noShadow: true, noLine: true})); }      // braziers either side
    return {w: n, h: d, solids: s}; };
  MODELS.dais3 = v => dais(3, v); MODELS.dais4 = v => dais(4, v);
  const boneshelf = (n, v, sd) => { const [m] = of(v), s = [box(.04, .04, 0, n - .04, .12, 30, m)];
    for (let x = 0; x <= n; x += 1) s.push(box(Math.max(.04, x - .06), .04, 0, Math.min(n - .04, x + .06), .5, 30, m));
    for (const z of [1, 10, 19, 28]) s.push(box(.04, .08, z, n - .04, .5, z + 1.4, m));
    for (const [j, z] of [[0, 2.4], [1, 11.4], [2, 20.4]]) for (let x = .14; x < n - .1; x += .17){ if (j === 1) s.push(rod([x, .3, z], [x + .14, .3, z + .1], 1.2, 'pale'));
      else s.push(sph(x + .06, .3, z + 2.2, 2.2, 'pale'), box(x + .02, .4, z + 1.6, x + .05, .42, z + 2.4, 'black', {noLine: true, noShadow: true}), box(x + .07, .4, z + 1.6, x + .1, .42, z + 2.4, 'black', {noLine: true, noShadow: true})); }      // skulls with their eye holes, long bones stacked
    void sd; return {w: n, h: 1, solids: s}; };
  for (const n of [2, 3, 4]) MODELS['boneshelf' + n] = (v, sd) => boneshelf(n, v, sd);
  MODELS.fallen = (v, sd) => { const [m] = of(v), s = [];
    for (let k = 0; k < 14; k++){ const x = .2 + hh(k, sd, 1)*1.6, y = .2 + hh(k, sd, 2)*1.6, w = .14 + hh(k, sd, 3)*.22, z = hh(k, sd, 4) < .4 ? 3 : 0; s.push(box(x, y, z, x + w, y + w*.8, z + 2 + hh(k, sd, 5)*3, m)); }      // dressed blocks among the rubble
    s.push(rod([.2, .3, 2], [1.7, 1.4, 7], 3.4, m), rod([1.7, 1.4, 7], [1.9, 1.7, 2], 3, m));      // a vault rib come down across it
    for (let k = 0; k < 10; k++) s.push(sph(.1 + hh(k, sd, 6)*1.8, .1 + hh(k, sd, 7)*1.8, .8, 1 + hh(k, sd, 8)*1.6, 'dark'));
    return {w: 2, h: 2, solids: s}; };
  return DUN_LONG; }
