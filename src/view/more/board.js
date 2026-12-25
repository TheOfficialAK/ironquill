/* The rooms people eat and drink in (437): their pieces' 3D models (the data in src/world/more/board.js). Built facing +y
   (the back to y 0), a hero 25 px. The bar's board stands at 14.6 (longprops.js barcounter), a table's at 10.6, a stool at
   the bar at 9.4, a bench at 6 to 7. */
import { WOODS } from '../longprops.js';
export function boardModels(MODELS, MAT, P){
  const {box, cyl, ell, rod, sph, hh} = P, NL = {noLine: true}, NN = {noLine: true, noShadow: true};
  const W = v => WOODS[(v >> 4) & 7] || 'oak', TRIM = v => ({oak: 'wood', wood: 'oak', fw_pale: 'oak', fw_soot: 'fw_red', fw_red: 'fw_soot'})[W(v)];
  const candle = (s, x, y, z, h) => s.push(cyl(x, y, .07, z, z + .5, 'iron', NL), cyl(x, y, .028, z + .5, z + h, 'cream'), box(x - .015, y - .015, z + h, x + .015, y + .015, z + h + 1.7, 'fire', NN));
  const mug = (s, x, y, z, m, a) => s.push(cyl(x, y, .06, z, z + 2.8, m), cyl(x, y, .045, z + 2.8, z + 3.1, 'cream', NN), rod([x + Math.cos(a)*.06, y + Math.sin(a)*.06, z + .8], [x + Math.cos(a)*.1, y + Math.sin(a)*.1, z + 2], .5, m, NL));      // a tankard with its head of foam
  /* the back of a bar: two casks on their sides with brass taps below, the shelves over them with bottles by the dozen,
     tankards hung from the lowest, a carved cornice */
  const backbar = n => (v, sd) => { const m = W(v), t = TRIM(v), s = [], G = ['green', 'crimson', 'ochre', 'teal', 'russet', 'navy'];
    s.push(box(.03, .02, 0, n - .03, .1, 30.5, m), box(.02, .02, 30.5, n - .02, .5, 32, t), box(.05, .04, 32, n - .05, .4, 32.8, m));      // the back board and the cornice
    for (let x = 0; x <= n; x += n/Math.ceil(n/1.5)) s.push(box(Math.min(n - .1, Math.max(.02, x - .04)), .06, 0, Math.min(n - .02, Math.max(.1, x + .04)), .44, 30.5, m));
    s.push(box(.04, .06, 11.4, n - .04, .62, 12.6, t), box(.06, .08, 0, n - .06, .56, 1.2, m));      // the shelf the glasses are drawn at, the plinth
    for (const z of [19, 25]) s.push(box(.08, .08, z, n - .08, .38, z + .8, t));
    for (let k = 0; k < n*2; k++){ const x = .28 + k*(n - .56)/(n*2 - 1);      // the casks end on, their taps over a drip pail
      s.push(rod([x, .12, 6.2], [x, .56, 6.2], 4.6, k % 2 ? 'wood' : 'oak'), rod([x, .5, 6.2], [x, .565, 6.2], 4.75, 'iron', NL), rod([x, .54, 6.2], [x, .58, 6.2], 3.9, k % 2 ? 'wood' : 'oak', NL), rod([x, .58, 3.6], [x, .68, 3.4], .9, 'gold', NL)); }
    for (let k = 0; k < n*3; k++){ const x = .2 + k*(n - .4)/(n*3 - 1); if (hh(k, sd, 31) < .86) mug(s, x, .3, 12.6, k % 3 === 1 ? 'pale' : k % 3 ? 'iron' : 'clay', 1.2); }
    for (let r = 0; r < 2; r++) for (let k = 0; k < n*5; k++){ const q = hh(k, r, sd); if (q < .12) continue; const x = .16 + k*(n - .32)/(n*5 - 1), z = r ? 25.8 : 19.8, h = 2.4 + q*1.2, c = G[Math.floor(hh(Math.floor(k/2), r + 3, sd)*6)];      // the bottles
      s.push(cyl(x, .24, .055, z, z + h, c), cyl(x, .24, .022, z + h, z + h + 1.3, c, NL)); }
    if (n >= 3) candle(s, n - .18, .5, 12.6, 3);
    return {w: n, h: 1, solids: s, dims: {counter: 12.6}}; };
  MODELS.bx_backbar2 = backbar(2); MODELS.bx_backbar3 = backbar(3);
  MODELS.bx_barstool = (v) => { const m = W(v), s = [cyl(.5, .5, .2, 8.2, 9.4, (v & 1) ? 'leather' : m)];      // four raked legs, a foot rail round them, a round seat
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) s.push(rod([.5 + a*.21, .5 + b*.21, 0], [.5 + a*.1, .5 + b*.1, 8.4], 1.05, m));
    for (const [a, b, c, d] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) s.push(rod([.5 + a*.17, .5 + b*.17, 3], [.5 + c*.17, .5 + d*.17, 3], .7, m, NL));
    return {w: 1, h: 1, solids: s, dims: {seat: 9.4}}; };
  /* a small round table: a thick pale top on a turned post and four feet; on it, by the look: 0 mugs and a candle, 1 a jug,
     bread and cheese, 2 cards and coins, 3 a plate scraped clean and a mug left */
  MODELS.bx_pubtable = (v, sd) => { const m = W(v), T = 10.6, k = v & 3, s = [];
    for (const a of [.8, 2.37, 3.94, 5.5]) s.push(rod([.5 + Math.cos(a)*.08, .5 + Math.sin(a)*.08, 2.6], [.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, .5], 1.1, m));
    s.push(cyl(.5, .5, .075, 1, T - 1.8, m), cyl(.5, .5, .11, 4.6, 6, m, NL), cyl(.5, .5, .43, T - 1.8, T - 1.2, m), cyl(.5, .5, .45, T - 1.2, T, 'scrub'));
    const a0 = hh(sd, 7, 2)*6.28, at = (a, r) => [.5 + Math.cos(a0 + a)*r, .5 + Math.sin(a0 + a)*r], put = (f, a, r) => f(...at(a, r));
    if (k === 0){ candle(s, .5, .5, T, 3.4); for (const a of [.3, 2.2, 4.1]) put((x, y) => mug(s, x, y, T, a > 4 ? 'iron' : 'clay', a), a, .27); }
    else if (k === 1){ put((x, y) => s.push(cyl(x, y, .085, T, T + 3.8, 'clay'), cyl(x, y, .055, T + 3.8, T + 5, 'clay', NL)), .2, .18);
      put((x, y) => s.push(box(x - .15, y - .09, T, x + .15, y + .09, T + .5, 'oak'), ell(x - .03, y, T + 1.7, .1, .06, 1.4, 'bread'), box(x + .06, y - .05, T + .5, x + .14, y + .05, T + 1.6, 'ochre', NL)), 2.6, .2); put((x, y) => mug(s, x, y, T, 'iron', 4.6), 4.6, .28); }
    else if (k === 2){ for (let j = 0; j < 4; j++) put((x, y) => s.push(box(x - .05, y - .035, T, x + .05, y + .035, T + .25, j % 2 ? 'cream' : 'red', NN)), .5 + j*1.5, .16 + (j % 2)*.1); for (let j = 0; j < 3; j++) s.push(cyl(.5 + j*.05, .47 + (j % 2)*.05, .03, T, T + .5 + j*.3, 'gold', NL)); put((x, y) => mug(s, x, y, T, 'clay', 3), 3, .3); candle(s, ...at(5.4, .22), T, 2.6); }
    else { put((x, y) => s.push(cyl(x, y, .13, T, T + .5, 'pale', NL), ell(x + .02, y, T + .8, .04, .03, .5, 'bread', NL)), 1, .2); put((x, y) => mug(s, x, y, T, 'clay', 3.6), 3.6, .24); }
    return {w: 1, h: 1, solids: s, dims: {top: T}}; };
  /* a booth's settle: its high panelled back to the wall, a wing at either end shaped down to the arm, a long cushion */
  MODELS.bx_booth = (v) => { const m = W(v), t = TRIM(v), c = ['crimson', 'green', 'navy', 'russet'][v & 3], s = [box(.03, .08, 0, 1.97, .2, 17.2, m), box(0, .05, 17.2, 2, .26, 18.5, t), box(.1, .2, 0, 1.9, .74, 5.6, m), box(.08, .2, 5.6, 1.92, .78, 6.2, t), box(.12, .22, 6.2, 1.88, .74, 7, c)];
    for (let k = 0; k < 4; k++) s.push(box(.15 + k*.435, .2, 8.4, .5 + k*.435, .225, 16, t, NL), box(.19 + k*.435, .225, 9.2, .46 + k*.435, .235, 15.2, m, NN));      // the back's panels
    for (const x of [0, 1.9]){ s.push(box(x, .08, 0, x + .1, .84, 11.4, m), box(x, .08, 11.4, x + .1, .56, 14.4, m), box(x, .08, 14.4, x + .1, .34, 17.2, m), box(x - .01, .5, 11.4, x + .11, .86, 12.2, t, NL)); }      // the wings, stepping down
    return {w: 2, h: 1, solids: s, dims: {seat: 7}}; };
  /* the mess hall's serving counter: a boarded front, a scrubbed top; two great pots with their ladles, a bread board,
     bowls in stacks, a jar of spoons; the cook's side (the back) an open shelf of more bowls. Look 1: a rail over it hung
     with ladles and a ham (a grown mess hall's) */
  MODELS.bx_servery = (v, sd) => { const m = W(v), t = TRIM(v), T = 12.4, z = T + 1.2, n = 3, s = [box(.05, .62, 0, n - .05, .72, T, m), box(.05, .2, 0, .13, .7, T, m), box(n - .13, .2, 0, n - .05, .7, T, m), box(.08, .24, 5.4, n - .08, .64, 6.2, t), box(.01, .14, T, n - .01, .84, z, 'scrub')];
    for (let k = 0; k < 9; k++) s.push(box(.1 + k*.315, .72, 1, .38 + k*.315, .735, T - 1.4, k % 3 === 1 ? t : m, NL));      // the front's upright boards
    s.push(box(.04, .72, 0, n - .04, .76, 1.2, 'dark', NL), box(.03, .8, 8.6, n - .03, .92, 9.4, t)); for (const x of [.3, 1.5, 2.7]) s.push(box(x - .04, .72, 7.4, x + .04, .9, 8.6, m, NL));      // the rail trays are slid along
    for (let k = 0; k < 8; k++) if (hh(k, sd, 11) < .8) s.push(cyl(.3 + k*.34, .42, .1, 6.2, 7.8, k % 2 ? 'clay' : 'pale'));
    for (const [x, c, f] of [[.52, 'iron', 'russet'], [1.18, 'hx_copper', 'hx_herb']]) s.push(cyl(x, .46, .23, z, z + 4.6, c, {cut: [cyl(x, .46, .19, z + 3.8, z + 8, c)]}), cyl(x, .46, .19, z + 3.2, z + 3.9, f, NL), cyl(x, .46, .245, z + 3.6, z + 4.2, c, NL), rod([x + .06, .4, z + 3.8], [x + .2, .3, z + 8.4], .6, 'wood', NL));      // the pots, what is in them, their ladles
    s.push(box(1.62, .28, z, 2.12, .68, z + .6, 'oak')); for (const [x, y, k] of [[1.76, .4, 0], [1.98, .42, 1], [1.86, .58, 2]]) s.push(ell(x, y, z + 1.8, .11, .075, 1.6, 'bread')); s.push(ell(1.88, .47, z + 3.4, .1, .07, 1.4, 'bread'));      // the loaves, heaped
    for (const [x, y, h] of [[2.34, .34, 5], [2.34, .62, 3.6], [2.6, .46, 4.4]]) for (let k = 0; k < h; k += 1.1) s.push(cyl(x, y, .105 + (k > h - 1.2 ? .012 : 0), z + k, z + k + .9, k % 2.2 < 1 ? 'pale' : 'clay'));      // bowls in stacks
    s.push(cyl(2.84, .4, .06, z, z + 2.6, 'clay')); for (let k = 0; k < 4; k++) s.push(rod([2.84, .4, z + 2], [2.8 + k*.03, .36 + (k % 2)*.08, z + 4.4], .4, 'wood', NL));
    if (v & 1){ for (const x of [.08, n - .08]) s.push(box(x - .04, .2, z, x + .04, .28, 27, m)); s.push(box(.02, .19, 25.6, n - .02, .29, 27, t)); for (const [x, c, L] of [[.6, 'iron', 6], [.86, 'hx_copper', 5], [2.2, 'iron', 6.4], [2.44, 'hx_copper', 4.6]]) s.push(rod([x, .24, 25.6], [x, .24, 25.6 - L], .4, c, NL), sph(x, .24, 25 - L, 1.2, c)); s.push(ell(1.5, .24, 21.8, .1, .08, 3, 'russet'), rod([1.5, .24, 24.4], [1.5, .24, 25.8], .35, 'rope', NL)); }
    return {w: n, h: 1, solids: s, dims: {counter: z}}; };
  /* the washing-up: a tub on a stand, a heap of used bowls beside it on the shelf, a cloth over its edge */
  MODELS.bx_washup = (v, sd) => { const m = W(v), s = [box(.08, .2, 6.4, .92, .84, 7.4, m)]; for (const x of [.14, .86]) for (const y of [.26, .78]) s.push(box(x - .05, y - .05, 0, x + .05, y + .05, 6.4, m));
    s.push(box(.12, .24, 2, .88, .8, 2.8, m), cyl(.36, .52, .24, 7.4, 12.4, 'wood', {cut: [cyl(.36, .52, .2, 11, 15, 'wood')]}), cyl(.36, .52, .2, 10.6, 11.4, 'water', NL), cyl(.36, .52, .25, 8.4, 9, 'iron', NL));
    for (let k = 0; k < 4; k++) s.push(cyl(.74 + (hh(k, sd, 5) - .5)*.04, .5, .11, 7.4 + k*1.1, 8.3 + k*1.1, k % 2 ? 'clay' : 'pale')); for (let k = 0; k < 3; k++) s.push(cyl(.3 + k*.2, .5, .1, 2.8, 4.4, k % 2 ? 'pale' : 'clay'));
    s.push(box(.2, .74, 7.6, .46, .8, 12.6, 'cream', NL)); return {w: 1, h: 1, solids: s, dims: {top: 7.4}}; };
}
