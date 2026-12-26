/* Furniture that spans cells (U9, R1; the user: "if it's a seat it should be a bench, not 2 single chairs; if a counter
   should be continuous it should be, not multiple cubes of table"). One piece made whole for a line the World Builder
   used to fill with one-cell cubes, each in lengths of 2, 3 and 4, with its ends drawn as ends. Built along x, one cell
   deep, its front (where it is sat at, served across or taken from) towards +y; the placer turns it (catalogue turn: 4,
   lit after the turn like everything else). Registered into propart's MODELS by longProps (called at its end), so this
   file imports nothing of it. A person stands 25 to 30 units here; the board of a counter at the belt and a bit, a
   seat at the hip.
     backbench   a bench with a high back and carved arms (the long settle), in place of chairs or settles in a row
     pew         the chapel's pew for three and four (the two-seat pew is propart's own)
     logseat     a camp's long log for three and four (the two-cell log is propart's own)
     barcounter  an inn's bar: panelled front, a brass foot rail, the lift flap at one end, a keg, tankards
     shopcounter a shop's counter: a panelled front, the scales, a ledger and the shop's goods on its top
     countdesk   a counting house's long desk: a sloped top, a rail of pigeonholes, ledgers, ink and a candle
     bookcase    a bookcase of four shelves, its books in runs of colour, one leaning, the uprights carved
     longshelf   a trader's long shelf of goods: pots and jars, rope and cloth, lanterns and crates
     armsrack    an armoury's long rack: swords, spears and an axe standing in it, a shield hung on its end
     workbench   a joiner's bench: a thick top, a vice at one end, tools on it, planks on the stretcher below */
export const LONG = {backbench: [2, 4], pew: [3, 4], logseat: [3, 4], barcounter: [2, 4], shopcounter: [2, 4], countdesk: [2, 4], bookcase: [2, 4], longshelf: [2, 4], armsrack: [2, 4], workbench: [2, 4]};
export const LONG_IDS = Object.entries(LONG).flatMap(([k, [a, b]]) => { const L = []; for (let n = a; n <= b; n++) L.push(k + n); return L; });
/* the wood by the place's own style (look bits 4 to 6, world/place.js spanRuns o.wood): the town's oak, a village's light
   wood, a port's limed pale, a mining town's soot-dark, a northern hold's red deal */
export const WOODS = ['oak', 'wood', 'fw_pale', 'fw_soot', 'fw_red'];
export const woodOfStyle = st => ({port: 2, mining: 3, hold: 4, village: 1, stilt: 1, fells: 1, wealdedge: 1})[st] || 0;
export function longProps(MODELS, P){ const {box, cyl, ell, rod, sph, hh, MAT, R5} = P;
  MAT.fw_pale = {r: R5('#e2d2b4', '#ccb894', '#ae9a76', '#8a785a', '#5c4e3a'), tex: 'grain'}; MAT.fw_soot = {r: R5('#7a6656', '#5e4c40', '#46382e', '#30261e', '#1e1612'), tex: 'grain'};
  MAT.fw_red = {r: R5('#c48a62', '#a86c48', '#8a5236', '#683a26', '#422416'), tex: 'grain'};
  const W = v => WOODS[(v >> 4) & 7] || 'oak', W2 = v => (v >> 4) & 7 ? WOODS[(v >> 4) & 7] : 'wood';      // (the main wood, its trim)
  /* a back that reads as built (the coordinator, 1 Dec): boards upright with their seams, a frame round them and a crossbar,
     on the face at y (side -1 the -y face, +1 the +y face) from z0 to z1 */
  const backBoards = (n, y, side, z0, z1, m, s) => { const t = .03, y0 = side < 0 ? y - t : y, y1 = side < 0 ? y : y + t;
    for (let x = .2; x < n - .1; x += .2) s.push(box(x - .008, y0 - side*.004, z0 + .4, x + .008, y1 - side*.004, z1 - .4, 'soot', {noLine: true, noShadow: true}));      // the seams between the boards
    s.push(box(.04, y0, z0, n - .04, y1, z0 + 1.2, m), box(.04, y0, z1 - 1.2, n - .04, y1, z1, m), box(.04, y0, (z0 + z1)/2 - .6, n - .04, y1, (z0 + z1)/2 + .6, m));
    for (const x of [.04, n - .12]) s.push(box(x, y0, z0, x + .08, y1, z1, m)); };
  const posts = n => { const L = [.08]; for (let x = 1; x < n; x++) L.push(x); L.push(n - .08); return L; };
  const books = (x0, x1, y0, y1, z, hgt, sd, s, k) => { const C = ['red', 'navy', 'green', 'russet', 'ochre', 'crimson', 'teal', 'leather', 'purple', 'cream'];      // a shelf's books: runs of one colour, gaps, a book lying, one leaning
    let x = x0 + .02, i = 0; while (x < x1 - .05){ const r = hh(i, sd, k), w = .035 + r*.035, h = hgt*(.62 + hh(i, k, sd)*.34), m = C[Math.floor(hh(Math.floor(i/3), sd, k + 7)*C.length)];
      if (r < .07 && x < x1 - .2){ s.push(box(x, y0 + .02, z, x + .16, y1 - .02, z + 1.2, m)); x += .19; i++; continue; }
      if (r > .94 && x < x1 - .12){ s.push(rod([x + .02, (y0 + y1)/2, z], [x + .1, (y0 + y1)/2, z + h*.95], 2.2, m)); x += .13; i++; continue; }
      if (r > .86){ x += .06; i++; continue; }      // a gap
      s.push(box(x, y0 + (r > .5 ? .01 : .03), z, x + w, y1 - .01, z + h, m)); x += w + .006; i++; } };
  /* seats */
  const backbench = (n, v) => { const m = (v >> 4) & 7 ? W(v) : v & 1 ? 'wood' : 'oak', s = [];
    for (let k = 0; k < n; k++) s.push(box(k + (k ? .01 : .06), .3, 5.8, k + 1 - (k < n - 1 ? .01 : .06), .66, 7, m));      // the seat's boards, a cell each, a hair apart
    s.push(box(.06, .62, 7, n - .06, .7, 16.5, m), box(.04, .6, 16.5, n - .04, .73, 17.6, m));      // the back and its capping rail
    if (v & 2) s.push(box(.12, .32, 7, n - .12, .62, 7.7, (v & 4) ? 'green' : 'red', {noLine: true}));      // a long cushion
    for (const x of [.02, n - .1]) s.push(box(x, .26, 0, x + .08, .74, 11, m), box(x - .01, .24, 11, x + .09, .74, 12, m));      // the carved ends with their arms
    for (const x of posts(n).slice(1, -1)) s.push(box(x - .04, .34, 0, x + .04, .62, 5.8, m));
    s.push(rod([.1, .5, 1.6], [n - .1, .5, 1.6], 1, m, {noLine: true})); backBoards(n, .7, 1, 7, 16.5, m, s);
    return {w: n, h: 1, solids: s, dims: {seat: 7}}; };
  const pew = (n, v) => { const m = (v >> 4) & 7 ? W(v) : v % 2 ? 'wood' : 'oak', s = [box(.06, .3, 5.8, n - .06, .66, 7, m), box(.06, .62, 7, n - .06, .7, 17, m), box(.06, .6, 16.4, n - .06, .74, 17.6, m),
    box(.02, .26, 0, .1, .74, 12.5, m), box(n - .1, .26, 0, n - .02, .74, 12.5, m), box(.1, .3, 0, n - .1, .34, 5.8, m, {noLine: true}), box(.12, .06, 0, n - .12, .18, 1.6, v % 3 === 1 ? 'red' : 'leather')];
    for (let x = 1; x < n; x++) s.push(box(x - .03, .3, 0, x + .03, .68, 5.8, m, {noLine: true}));
    if (n >= 3) s.push(box(n/2 - .3, .64, 13.6, n/2 + .3, .71, 15.4, m));      // a carved boss mid-back
    backBoards(n, .74, 1, 7, 17, m, s);
    return {w: n, h: 1, solids: s, dims: {seat: 7}}; };
  const logseat = (n, v, sd) => { const bend = (hh(n, sd, 3) - .5)*.12, s = [rod([.1, .5 + bend, 3.6], [n/2, .5 - bend, 3.8], 3.6, 'bark'), rod([n/2, .5 - bend, 3.8], [n - .1, .5 + bend*.6, 3.4], 3.3, 'bark')];
    s.push(ell(.08, .5 + bend, 3.6, .03, .17, 3.3, 'wood', {noLine: true}), ell(n - .08, .5 + bend*.6, 3.4, .03, .15, 3.1, 'wood', {noLine: true}));
    for (let k = 1; k < n; k++) s.push(rod([k + .2, .44, 5.6], [k + .32, .2 + hh(k, sd, 4)*.1, 7.4], 1, 'bark'));      // stubs of branches
    if (v % 2) for (let k = 0; k < n - 1; k++) s.push(sph(k + .7, .62, 6.6, 1.2, 'turf', {noLine: true}));
    s.push(sph(.4, .3, 1, 1.4, 'bark'), sph(n - .5, .74, 1, 1.2, 'bark'));      // the chocks it rests on
    return {w: n, h: 1, solids: s, dims: {seat: 7}}; };
  /* counters */
  const panels = (n, y, z0, z1, m, s) => { for (let k = 0; k < n; k++){ s.push(box(k + .12, y, z0, k + .48, y + .02, z1, m, {noLine: true}), box(k + .54, y, z0, k + .88, y + .02, z1, m, {noLine: true})); } };
  const barcounter = (n, v, sd) => { const T = 13, m = W(v), m2 = W2(v), s = [box(.04, .3, 0, n - .04, .72, T, m), box(.02, .26, T, n - .02, .76, T + 1.6, m2)];
    panels(n, .72, 2.4, T - 1.6, m2, s); backBoards(n, .3, -1, .2, T, m, s);
    s.push(box(.1, .2, 6.4, n - .1, .3, 7, m2)); for (let k = 0; k < n*3; k++) if (hh(k, sd, 23) < .55) s.push(cyl(.25 + k*(n - .5)/(n*3), .25, .045, 7, 8.8, k % 3 ? 'pale' : 'clay'));      // the barkeep's shelf under the counter, its mugs
    s.push(box(.02, .72, 0, n - .02, .76, 1.2, 'dark', {noLine: true}));      // the kick plinth
    s.push(rod([.14, .9, 2], [n - .14, .9, 2], 1, 'gold')); for (const x of posts(n)) s.push(rod([x, .76, 2], [x, .9, 2], .8, 'gold', {noLine: true}));      // the brass foot rail on its brackets
    s.push(box(n - .9, .27, T + 1.6, n - .06, .75, T + 2, m), cyl(n - .9, .3, .03, T + 1.3, T + 2.1, 'iron', {noLine: true}), cyl(n - .9, .7, .03, T + 1.3, T + 2.1, 'iron', {noLine: true}));      // the lift flap at the end, on its hinges
    s.push(cyl(.4, .46, .17, T + 1.6, T + 6.4, 'oak'), cyl(.4, .46, .18, T + 2.4, T + 3.1, 'iron', {noLine: true}), cyl(.4, .46, .18, T + 5, T + 5.7, 'iron', {noLine: true}), box(.36, .6, T + 2.6, .44, .66, T + 3.6, 'gold'));      // a keg on its cradle, its tap
    for (let k = 1; k < n; k++){ const x = k + .2 + hh(k, sd, 21)*.5, t = hh(k, sd, 22); if (t < .25) continue; s.push(cyl(x, .48, .06, T + 1.6, T + 4.4, t < .6 ? 'pale' : 'clay'), rod([x + .06, .48, T + 2.4], [x + .1, .48, T + 3.8], .6, t < .6 ? 'pale' : 'clay', {noLine: true})); }
    if (n >= 3) s.push(box(1.4, .36, T + 1.6, 1.62, .58, T + 2.2, 'cream', {noLine: true}));      // a cloth folded on it
    if (n >= 3){ const x = n/2 + .3; s.push(box(x - .3, .42, T + 4, x + .3, .54, T + 5, 'gold')); for (const d of [-.2, 0, .2]) s.push(rod([x + d, .48, T + 5], [x + d, .48, T + 6.9], .7, d ? 'oak' : 'cream'), rod([x + d, .54, T + 4.4], [x + d, .62, T + 3.4], .5, 'gold', {noLine: true})); for (const d of [-.24, .24]) s.push(cyl(x + d, .48, .035, T + 1.6, T + 4, 'gold')); }      // the ale taps on their brass pillars (437)
    return {w: n, h: 1, solids: s, dims: {counter: T + 1.6}}; };
  const shopcounter = (n, v, sd) => { const T = 12, m = (v >> 4) & 7 ? W(v) : v & 1 ? 'wood' : 'oak', m2 = W2(v), s = [box(.04, .28, 0, n - .04, .74, T, m), box(.02, .24, T, n - .02, .78, T + 1.4, m2)];
    panels(n, .74, 1.6, T - 1.4, m2, s); s.push(box(.02, .74, T - 1.2, n - .02, .78, T - .6, m2, {noLine: true})); backBoards(n, .28, -1, .2, T, m, s);
    const z = T + 1.4; s.push(box(.3, .34, z, .7, .62, z + .6, 'leather'), box(.32, .36, z + .6, .68, .6, z + .9, 'cream', {noLine: true}));      // the day book, open
    const sx = n - .6; s.push(cyl(sx, .5, .03, z, z + 6, 'gold'), rod([sx - .28, .5, z + 6], [sx + .28, .5, z + 6], .6, 'gold'));      // the scales
    for (const dx of [-.26, .26]){ s.push(rod([sx + dx, .5, z + 6], [sx + dx, .5, z + 3.6], .3, 'gold', {noLine: true}), cyl(sx + dx, .5, .1, z + 3.2, z + 3.6, 'gold')); }
    for (let k = 1; k < n - 1; k++){ const t = hh(k, sd, 31); if (t < .35) s.push(box(k + .2, .34, z, k + .5, .6, z + 2, 'red'), box(k + .22, .36, z + 2, k + .48, .58, z + 3.6, 'cream'));
      else if (t < .7) for (let j = 0; j < 3; j++) s.push(cyl(k + .25 + j*.2, .48, .06, z, z + 2.6, ['clay', 'pale', 'green'][j]));
      else s.push(box(k + .2, .3, z, k + .8, .66, z + .6, 'cloth', {noLine: true}), box(k + .26, .34, z + .6, k + .74, .62, z + 1.2, 'blue', {noLine: true})); }
    return {w: n, h: 1, solids: s, dims: {counter: T + 1.4}}; };
  const countdesk = (n, v, sd) => { const T = 11, m = W(v), s = [box(.04, .2, T - 1.4, n - .04, .86, T, m)];
    for (const x of posts(n)) for (const y of [.26, .8]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, T - 1.4, m));
    s.push(rod([.1, .53, 2.4], [n - .1, .53, 2.4], 1, m, {noLine: true}), box(.04, .6, T, n - .04, .86, T + 1.4, m), box(.06, .22, T, n - .06, .6, T + .4, 'green', {noLine: true}));      // the baize where the coin is counted
    s.push(box(.04, .76, T + 1.4, n - .04, .86, T + 9, m)); for (let k = 0; k < n*3; k++){ const x = .04 + k*(n - .08)/(n*3); s.push(box(x, .74, T + 1.4, x + .02, .86, T + 9, m, {noLine: true})); }      // the pigeonholes
    s.push(box(.04, .74, T + 5, n - .04, .86, T + 5.4, m, {noLine: true})); backBoards(n, .86, 1, T + 1.4, T + 9, m, s);
    for (let k = 0; k < n*3; k++){ const x = .04 + (k + .5)*(n - .08)/(n*3); if (hh(k, sd, 41) < .6) s.push(box(x - .05, .78, T + 1.6, x + .05, .84, T + 3.4, 'cream', {noLine: true})); }
    for (let k = 0; k < n; k++){ const x = k + .5; s.push(box(x - .22, .3, T + .4, x + .08, .54, T + 1.1, k % 2 ? 'leather' : 'red'), cyl(x + .22, .42, .04, T + .4, T + 1.4, 'black'));
      if (hh(k, sd, 42) < .5) for (let j = 0; j < 3; j++) s.push(cyl(x + .18 + j*.06, .28, .04, T + .4, T + .4 + (1 + j)*.7, 'gold')); }
    s.push(cyl(n - .3, .46, .04, T + .4, T + 3.6, 'cream'), box(n - .315, .445, T + 3.6, n - .285, .475, T + 4.8, 'fire', {noShadow: true, noLine: true}));
    return {w: n, h: 1, solids: s, dims: {top: T}}; };
  /* shelves (their backs to the wall at -y, open to +y) */
  const frame = (n, zs, m, s) => { const top = zs[zs.length - 1] + 1.4; s.push(box(.04, .04, 0, n - .04, .1, top, m));
    for (const x of posts(n)) s.push(box(x - .05, .04, 0, x + .05, .46, top, m));
    for (const z of zs) s.push(box(.04, .08, z, n - .04, .46, z + 1.4, m)); s.push(box(.02, .02, top, n - .02, .5, top + 1.6, m)); backBoards(n, .04, -1, 0, top, m, s); return top; };      // the cornice over it
  const bookcase = (n, v, sd) => { const m = (v >> 4) & 7 ? W(v) : v & 1 ? 'wood' : 'oak', zs = [1, 10, 19, 28], s = []; frame(n, zs, m, s);
    for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++) books(k + .1, k + .92, .12, .42, zs[j] + 1.4, 7.6, sd + k*7, s, j*11 + 3);
    return {w: n, h: 1, solids: s}; };
  const longshelf = (n, v, sd) => { const m = W2(v), zs = [1, 12, 23], s = []; frame(n, zs, m, s);
    for (let k = 0; k < n; k++) for (let j = 0; j < 3; j++){ const z = zs[j] + 1.4, t = Math.floor(hh(k, j + v, sd)*3), x0 = k + .14;
      if (t === 0) for (const dx of [0, .22, .44, .62]) s.push(sph(x0 + dx + .06, .26, z + 2.4, 2.4, 'clay'), cyl(x0 + dx + .06, .26, .03, z + 4.4, z + 5.4, 'clay', {noLine: true}));
      else if (t === 1){ s.push(cyl(x0 + .12, .26, .09, z, z + 2.4, 'rope'), box(x0 + .34, .14, z, x0 + .7, .4, z + 1.6, 'red'), box(x0 + .36, .15, z + 1.6, x0 + .68, .39, z + 3.2, 'cream')); }
      else { s.push(box(x0 + .02, .18, z, x0 + .16, .34, z + 4.6, 'iron'), box(x0 + .035, .19, z + .8, x0 + .145, .33, z + 3.8, 'lampglass', {noLine: true}), box(x0 + .32, .14, z, x0 + .72, .42, z + 5.6, 'wood'), box(x0 + .31, .13, z + 2.6, x0 + .73, .43, z + 3, 'oak', {noLine: true})); } }
    return {w: n, h: 1, solids: s}; };
  // (iq-m5-403: the rack at a man's chin, its swords 1.2 m and its spears 2.4 m; they stood 1.8 m and 3.2 m)
  const armsrack = (n, v, sd) => { const m = W(v), s = [box(.04, .34, 0, n - .04, .66, 2, m), box(.04, .4, 17.6, n - .04, .6, 20, m), box(.06, .42, 6, n - .06, .58, 7.4, m)];
    for (const x of posts(n)) s.push(box(x - .05, .38, 2, x + .05, .62, 20, m));
    const sword = x => s.push(box(x - .025, .49, 2, x + .025, .51, 14, 'steel'), box(x - .09, .48, 14, x + .09, .52, 15.2, 'iron'), cyl(x, .5, .025, 15.2, 18.2, 'leather'), sph(x, .5, 19, 1.1, 'gold'));
    const spear = x => s.push(rod([x, .53, 2], [x, .47, 31], .8, m), P.cone(x, .47, .035, 0, 31, 35, 'steel'));
    for (let k = 0; k < n; k++){ const t = Math.floor(hh(k, sd, 61 + v)*3); for (const dx of [.25, .5, .75]){ const x = k + dx; if (t === 0) sword(x); else if (t === 1) spear(x); else if (dx === .5) s.push(rod([x, .5, 2], [x, .5, 22], .9, m), box(x - .02, .44, 17.4, x + .16, .56, 22, 'steel')); else sword(x); } }
    s.push(cyl(n - .02, .5, .3, 10, 10.6, (v & 1) ? 'red' : 'blue'), cyl(n + .01, .5, .08, 10.6, 11, 'iron'));      // a round shield hung on its end
    return {w: n, h: 1, solids: s}; };
  const workbench = (n, v, sd) => { const T = 10, m = W(v), m2 = W2(v), s = [box(.04, .2, T - 2.4, n - .04, .84, T, m)];
    for (const x of posts(n)) for (const y of [.26, .78]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, T - 2.4, m));
    s.push(box(.1, .22, 2.2, n - .1, .82, 3, m2));      // the shelf below, planks laid on it
    for (let j = 0; j < 3; j++) s.push(box(.2, .26 + j*.18, 3, n - .3 - j*.4, .4 + j*.18, 3.8, m2));
    s.push(box(.02, .66, T - 3, .3, .9, T + 1.2, m), rod([.16, .9, T - 1], [.16, 1.06, T - 1], 1, 'iron'), rod([.04, 1.06, T - 1], [.28, 1.06, T - 1], .6, m2));      // the vice and its screw
    s.push(rod([.6, .42, T + .9], [1.06, .5, T + .9], 1, m2), box(1.04, .36, T, 1.3, .62, T + 2.4, 'oak'));      // a mallet, its head a fist's size
    s.push(box(n - 1.5, .3, T, n - .7, .4, T + .5, 'steel'), box(n - .72, .27, T, n - .5, .43, T + 1.6, m2));      // a saw, its blade bright
    for (let k = 0; k < 7; k++) s.push(box(n - 1.48 + k*.11, .4, T, n - 1.44 + k*.11, .43, T + .35, 'steel', {noLine: true}));      // its teeth
    s.push(box(1.5, .62, T, 1.86, .74, T + 1.4, m2), box(1.58, .6, T + 1.4, 1.66, .76, T + 2.2, m2), box(1.52, .64, T, 1.84, .72, T + .3, 'iron', {noLine: true}));      // a plane
    for (const [x, y] of [[.5, .66], [.62, .68]]) s.push(rod([x, y, T + .3], [x + .26, y + .02, T + .3], .45, 'steel'), rod([x + .26, y + .02, T + .3], [x + .38, y + .03, T + .3], .7, m2));      // chisels
    for (let k = 0; k < n*3; k++) if (hh(k, sd, 71) < .5) s.push(ell(.2 + k*(n - .4)/(n*3), .56 + hh(k, sd, 72)*.16, T + .4, .09, .05, .9, 'cream', {noLine: true}));      // curls of shavings
    if (n >= 3) s.push(box(2.1, .5, T, 2.8, .7, T + 1.2, m2));
    return {w: n, h: 1, solids: s, dims: {top: T}}; };
  const B = {backbench, pew, logseat, barcounter, shopcounter, countdesk, bookcase, longshelf, armsrack, workbench};
  for (const [k, [a, b]] of Object.entries(LONG)) for (let n = a; n <= b; n++) MODELS[k + n] = (v, sd) => B[k](n, v | 0, sd | 0);
  return LONG_IDS; }
