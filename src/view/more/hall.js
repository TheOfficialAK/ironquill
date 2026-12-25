/* Twice the art: the hall zone's new 3D pieces (their data in src/world/more/hall.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y (its back to y 0, its working face at y h), painted once and cached (one
   picture per prop and variant). Edges of anything natural or broken are ragged, never straight cut.
   The Guild Quarter (the user, 15 Dec): the great hall's heart a grand hearth that people use and hang about; the feast
   hall, the estate's rooms and yard, the staff's rooms (kitchen, laundry, cellar, bathhouse), the lodge; and the other
   guilds' halls, whose cloth is drawn in 'red' and 'gold' (their livery where they stand). Heights in px (a hero 25 px =
   175 cm, so 1 px = 7 cm): a seat 7, a table 11, a door 30, the great hall's beams about 56. */
export function hallModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, pent, prismN, obox, wedge, R5, hh, K} = P, E = P.easeNext || (() => ({}));      // (each creature at its ease, view/propart.js easeNext)
  if (P.easeLive) for (const id of ['hx_beastpen', 'hx_hawkperch', 'hx_pigsty']) P.easeLive(id);
  Object.assign(MAT, {
    hx_fur: {r: R5('#9a7656', '#7c5c40', '#62462e', '#483220', '#2c1e12'), tex: 'grain'},      // a bear's pelt
    hx_pelt: {r: R5('#e8dcc4', '#cdbd9e', '#ae9c7c', '#86765c', '#5c503e')},                     // a pale fleece or a wolf's
    hx_pewter: {r: R5('#e2e6e8', '#bcc2c6', '#949ba0', '#6e757a', '#4a5054')},
    hx_copper: {r: R5('#f6bc90', '#dc9060', '#b46a40', '#884a2a', '#5a2e1a')},
    hx_linen: {r: R5('#f6f2e8', '#e6dfcf', '#cdc4ae', '#aaa08a', '#7e7666')},
    hx_wine: {r: R5('#b84a5a', '#902e42', '#6a1e30', '#481222', '#2a0a14')},
    hx_paper: {r: R5('#fcf6e2', '#efe4c4', '#d9caa2', '#b5a47e', '#87775b')},
    hx_herb: {r: R5('#b8d47c', '#94b45a', '#729042', '#566e30', '#384a20')},
    hx_tilebath: {r: R5('#cfeee8', '#a2d6ce', '#72b4ac', '#4c8a84', '#2e5e5a'), tex: 'bands'},
    hx_hotwater: {r: R5('#d8f2f4', '#a8dce2', '#7cc0ca', '#5498a4', '#326e7a')},
    hx_hood: {r: R5('#ece0c8', '#d4c4a4', '#b4a282', '#8c7c60', '#625642')}                    // the hearth's carved freestone
  });
  const NL = {noLine: true}, NN = {noLine: true, noShadow: true};
  const CL = ['crimson', 'green', 'navy', 'russet'], BK = ['red', 'navy', 'green', 'ochre', 'purple', 'russet', 'crimson', 'teal', 'leather'];
  /* ---- the toolkit: parts, never noise */
  const legs = (s, x0, y0, x1, y1, h, m, r) => { r = r || .05; for (const x of [x0 + r, x1 - r]) for (const y of [y0 + r, y1 - r]) s.push(box(x - r, y - r, 0, x + r, y + r, h, m || 'oak', NL)); };
  const table = (s, x0, y0, x1, y1, h, m, top) => { s.push(box(x0, y0, h - 1.2, x1, y1, h, top || m || 'oak')); legs(s, x0 + .04, y0 + .04, x1 - .04, y1 - .04, h - 1.2, m || 'oak'); s.push(box(x0 + .08, y0 + .08, h - 3, x1 - .08, y1 - .08, h - 1.2, m || 'oak', NL)); };
  const books = (s, x0, x1, y0, y1, z, hgt, seed, lean) => { let x = x0, k = 0; while (x < x1 - .03){ const w = .035 + .03*hh(seed, k, 1), h = hgt*(.7 + .3*hh(seed, k, 2)); if (x + w > x1) break;
      if (hh(seed, k, 4) < .06 && lean){ x += w; k++; continue; } s.push(box(x, y0 + .02*hh(seed, k, 3), z, x + w - .004, y1, z + h, BK[(k*7 + (seed | 0)) % BK.length], k % 3 ? NL : {})); x += w; k++; } };
  const casec = (s, x0, y0, x1, y1, H, n, m) => { m = m || 'oak'; s.push(box(x0, y0, 0, x1, y0 + .06, H, m), box(x0, y0, 0, x0 + .06, y1, H, m), box(x1 - .06, y0, 0, x1, y1, H, m), box(x0 - .02, y0, H, x1 + .02, y1 + .03, H + 1.4, m));
    for (let k = 0; k < n; k++) s.push(box(x0 + .06, y0 + .06, k*H/n, x1 - .06, y1, k*H/n + .9, m, NL)); return k => k*H/n + .9; };
  const candle = (s, x, y, z, h) => { h = h || 3; s.push(cyl(x, y, .025, z, z + h, 'cream', NL), sph(x, y, z + h + .7, .55, 'fire', NN)); };
  const stick = (s, x, y, z) => { s.push(cyl(x, y, .05, z, z + .5, 'gold', NL), cyl(x, y, .018, z + .5, z + 3, 'gold', NL)); candle(s, x, y, z + 3, 2.4); };
  const plate = (s, x, y, z, r, m) => s.push(cyl(x, y, r || .08, z, z + .4, m || 'hx_pewter', NL));
  const tank = (s, x, y, z, m) => s.push(cyl(x, y, .04, z, z + 1.8, m || 'hx_pewter', NL), rod([x + .04, y, z + .5], [x + .07, y, z + 1.4], .3, m || 'hx_pewter', NL));
  const jar = (s, x, y, z, r, h, m) => s.push(cyl(x, y, r, z, z + h, m || 'clay', NL), cyl(x, y, r*.6, z + h, z + h + .6, m || 'clay', NL));
  const caskUp = (s, x, y, z, r, h) => { s.push(cyl(x, y, r, z, z + h, 'oak'), cyl(x, y, r*1.05, z + h*.18, z + h*.18 + .9, 'iron', NL), cyl(x, y, r*1.05, z + h*.78, z + h*.78 + .9, 'iron', NL)); };
  const cushion = (s, x0, y0, x1, y1, z, m) => s.push(box(x0, y0, z, x1, y1, z + 1.2, m), ell((x0 + x1)/2, (y0 + y1)/2, z + 1.2, (x1 - x0)/2*.9, (y1 - y0)/2*.85, .7, m, NL));
  const flames = (s, x0, x1, y, z, H, seed) => { const n = Math.max(3, Math.round((x1 - x0)*6));
    s.push(ell((x0 + x1)/2, y, z, (x1 - x0)/2, .14, 1.2, 'ember', NN));
    for (let k = 0; k < n; k++){ const t = (k + .5)/n, x = x0 + (x1 - x0)*t, h = H*(.45 + .55*Math.sin(Math.PI*t))*(.75 + .35*hh(seed, k, 1)), r = .06 + .05*hh(seed, k, 2);
      s.push(cone(x, y + (hh(seed, k, 3) - .5)*.08, r, .01, z, z + h, 'fire', NN)); if (k % 2) s.push(cone(x + .03, y + .05, r*.6, .01, z + h*.4, z + h*1.12, 'fire', NN)); } };
  const firedogs = (s, x, y0, y1, z) => s.push(box(x - .04, y0, z, x + .04, y1, z + 1.4, 'iron', NL), rod([x, y1 - .02, z], [x, y1 - .02, z + 4.4], .45, 'iron', NL), sph(x, y1 - .02, z + 4.8, .75, 'gold', NL));
  const seatBox = (s, x0, x1, y0, y1, Z, m, c) => { s.push(box(x0, y0, Z - 1.4, x1, y1, Z, m)); if (c) cushion(s, x0 + .04, y0 + .04, x1 - .04, y1 - .03, Z, c); };
  const stoolAt = (s, x, y, h, m) => { s.push(cyl(x, y, .15, h - 1, h, m || 'oak')); for (const a of [0, 2.1, 4.2]) s.push(rod([x + Math.cos(a)*.1, y + Math.sin(a)*.1, h - 1], [x + Math.cos(a)*.16, y + Math.sin(a)*.16, 0], .45, m || 'oak', NL)); };
  const chairAt = (s, x, y, dir, m, c) => { const bx = dir < 0 ? y + .17 : y - .17; s.push(box(x - .2, y - .2, 5.8, x + .2, y + .2, 7, m || 'oak')); legs(s, x - .19, y - .19, x + .19, y + .19, 5.8, m || 'oak', .03);
    s.push(box(x - .2, bx - .03, 7, x + .2, bx + .03, 14, m || 'oak')); if (c) s.push(box(x - .17, y - .17, 7, x + .17, y + .17, 7.8, c, NL)); };
  const heap = (s, x0, y0, x1, y1, h, m, seed, n, z) => { n = n || 6; z = z || 0; for (let k = 0; k < n; k++){ const x = x0 + (x1 - x0)*hh(seed, k, 1), y = y0 + (y1 - y0)*hh(seed, k, 2); s.push(ell(x, y, z + h*.3*hh(seed, k, 4), .1 + .08*hh(seed, k, 3), .09 + .07*hh(seed, k, 5), h*(.5 + .5*hh(seed, k, 6)), m, k ? NL : {})); } };
  const logpile = (s, x0, x1, y0, y1, rows, seed, m) => { for (let r = 0; r < rows; r++){ const n = Math.max(1, Math.floor((y1 - y0)/.16) - (r & 1)); for (let k = 0; k < n; k++){ const y = y0 + .09 + (r & 1)*.08 + k*.16, z = 1.1 + r*2;
      const a = x0 + .03*hh(seed, k + r*9, 1), b = x1 - .05*hh(seed, k + r*9, 2); s.push(rod([a, y, z], [b, y, z], 1.1, m || 'bark', k % 2 ? NL : {}), rod([b - .01, y, z], [b + .01, y, z], .9, 'newwood', NN)); } } };
  const A = 'red', G = 'gold';      // a rival guild's livery (recoloured where its hall stands)

  /* =================== the great hall: the hearth and its people =================== */
  // the grand hearth (the user, 15 Dec: "the hearth ... in the big hall is TINY ... should be grand"): a chimney breast three
  // cells wide to the beams, a deep mouth with a log fire roaring on its firedogs, a carved freestone hood on corbels with a
  // frieze of bosses and the guild's shield, a mantel shelf with candlesticks and pewter, a brass fender before it
  MODELS.grandhearth = (lk, sd) => { const s = [], H = 58;
    s.push(box(.02, .35, 0, 2.98, 1, 1.1, 'dark'), box(.06, .4, 1.1, 2.94, .98, 1.4, 'slate', NL));                // the hearthstone, out into the room
    s.push(box(0, 0, 0, 3, .42, 18, 'hallstone'));                                                                       // the breast's back
    for (const [a, b] of [[0, .62], [2.38, 3]]){ s.push(box(a, .3, 0, b, .78, 18, 'hx_hood'));                        // the jambs, stopped and moulded
      s.push(box(a - .02, .28, 0, b + .02, .8, 1.6, 'pale'), box(a - .03, .27, 15.4, b + .03, .82, 18, 'pale')); }
    s.push(box(.62, .3, 1.1, 2.38, .44, 16, 'soot', NL), box(.62, .44, 15, 2.38, .76, 18, 'soot', NL));                    // the sooted back of the mouth and its throat
    s.push(box(.9, .32, 2, 2.1, .36, 8, 'ember', NN));                                                                  // the fireback glowing
    for (const x of [.05, 2.6]) for (let k = 0; k < 3; k++) s.push(box(x + .04*k, .3 + .02*k, 18 + k*1.2, x + .35 - .04*k, .9 - .06*k, 19.2 + k*1.2, 'hx_hood', k ? NL : {}));      // the corbels
    s.push(box(-.04, .28, 21, 3.04, .94, 24.5, 'hx_hood'), box(-.06, .26, 24.5, 3.06, 1, 25.6, 'pale'));                   // the mantel beam and its shelf
    for (let k = 0; k < 9; k++) s.push(sph(.2 + k*.325, .95, 22.8, .7, 'hx_hood', NL));                                   // the frieze's bosses
    s.push(box(.1, .2, 25.6, 2.9, .72, 34, 'hx_hood'), box(.25, .16, 34, 2.75, .62, 40, 'hx_hood'), box(.5, .1, 40, 2.5, .52, 48, 'hallstone'), box(.75, .05, 48, 2.25, .45, H, 'hallstone'));
    s.push(box(.08, .7, 33.4, 2.92, .74, 34.4, 'pale', NL), box(.23, .6, 39.4, 2.77, .64, 40.4, 'pale', NL));            // the hood's string courses
    // the guild's shield on the hood, a crest over it and a carved swag of leaves either side
    s.push(box(1.18, .72, 26.6, 1.82, .76, 32.8, 'gold', NL), box(1.24, .74, 27.2, 1.76, .78, 32.4, lk & 1 ? 'navy' : 'crimson', NL), cone(1.5, .76, .32, .02, 24.6, 27.2, 'gold', NL));
    s.push(rod([1.5, .79, 28.4], [1.5, .79, 31.6], .5, 'gold', NN), rod([1.3, .79, 30.2], [1.7, .79, 30.2], .5, 'gold', NN), sph(1.5, .66, 36.5, 1.6, 'gold', NL));
    for (const x of [.55, 2.45]) for (let k = 0; k < 4; k++) s.push(sph(x + (x < 1.5 ? 1 : -1)*k*.13, .74, 30 - Math.sin(k/3*Math.PI)*2.4, .9, 'hx_herb', NN));
    // on the mantel: candlesticks, pewter and a tankard
    for (const x of [.25, 2.75]) stick(s, x, .82, 25.6); plate(s, .9, .78, 25.6, .12); plate(s, 2.1, .78, 25.6, .12); tank(s, 1.0, .85, 25.6); s.push(cyl(2.0, .85, .06, 25.6, 28.4, 'hx_copper', NL));
    // the fire: firedogs, a bed of embers, the logs across them and the flames roaring
    firedogs(s, .95, .4, .85, 1.1); firedogs(s, 2.05, .4, .85, 1.1);
    s.push(rod([.82, .62, 3], [2.18, .6, 3.2], 1.7, 'bark'), rod([.9, .5, 5.2], [2.1, .56, 5], 1.5, 'char'), rod([1.15, .72, 2.4], [1.9, .44, 6.4], 1.3, 'bark', NL));
    flames(s, .78, 2.22, .58, 2, 13, (sd | 0) + 3);
    // the brass fender, and the fire irons stood by the jamb
    s.push(rod([.66, .96, 1.6], [2.34, .96, 1.6], .45, 'brass', NL)); for (const x of [.66, 2.34]) s.push(rod([x, .96, 1], [x, .96, 2], .5, 'brass', NL));
    s.push(rod([2.5, .92, 1.1], [2.56, .9, 9], .3, 'iron', NN), rod([2.58, .92, 1.1], [2.62, .9, 8.6], .3, 'iron', NN), sph(2.56, .9, 9.2, .5, 'brass', NN));
    return {w: 3, h: 1, solids: s}; };
  /* the inglenook's two settles (413; the owner, 20 Dec, of the settles by the great hearth: they "don't really look like
     something people use"): built as a joiner builds a settle, never a chest with a cushion on it. Open underneath on
     square legs with a stretcher, so the floor shows through; a seat of two planks on its rails at a sitter's hip (6 px,
     the feast benches' height) with two squab cushions, a dip between them where two sit; arms on turned posts with a
     knob at the front; a fur thrown over one end and down the front, a bolster at the other; the back of upright boards
     between rails, each board its own part so the joints show. hx_inglesettle (the far side of the fire) high-backed to a
     sitter's crown, with wings against the draught and a carved cresting; hx_firesettle (the eye's side, 412: a high back
     there hid the fire's mouth) the same settle with a low back of spaced slats, the fire seen between them over it */
  const settle = (lk, hi) => { const s = [], c = CL[lk & 3], m = 'oak', bd = 'wood', fur = lk & 2 ? 'hx_pelt' : 'hx_fur', SEAT = 5.2, TOP = hi ? 20.4 : 11.6;
    // legs and their stretchers: the back legs run up as the back's posts; a middle pair under the joint of the two cushions
    for (const x of [.04, .98, 1.88]) s.push(box(x, .82, 0, x + .08, .9, SEAT - .9, m));                                                        // front legs
    for (const x of [.04, 1.88]) s.push(rod([x + .04, .2, 1.3], [x + .04, .86, 1.3], .7, m, NL));                                              // side stretchers
    s.push(rod([.12, .86, 1.5], [1.88, .86, 1.5], .7, m, NL), rod([.12, .2, 1.5], [1.88, .2, 1.5], .7, m, NL));                                 // the long stretchers, front and back
    // the seat: its front rail with a shaped lower edge, two planks along it, their joint showing
    s.push(box(.04, .84, SEAT - 1.6, 1.96, .92, SEAT - .6, m));
    for (let k = 0; k < 7; k++) s.push(ell(.18 + k*.27, .9, SEAT - 1.65, .1, .02, .35, m, NN));                                                 // the rail's scalloped edge (never straight cut)
    s.push(box(.06, .24, SEAT - .6, 1.94, .56, SEAT, bd), box(.06, .565, SEAT - .6, 1.94, .9, SEAT - .05, bd));                                  // two planks, the front one a shade lower
    // the back's posts and finials
    for (const x of [.02, .98, 1.88]){ const top = x === .98 ? TOP - 1 : TOP + .6; s.push(box(x, .1, 0, x + .1, .26, top, m)); if (x !== .98) s.push(sph(x + .05, .18, top + .7, .75, m)); }
    s.push(box(.06, .12, SEAT, 1.94, .26, SEAT + 1.2, m), box(.02, .08, TOP - 1.2, 1.98, .28, TOP, m));                                        // the bottom rail and the top rail
    if (hi){ s.push(box(.06, .12, 12.4, 1.94, .25, 13.4, m));                                                                                    // the middle rail
      // upright boards between the rails, each a part: a board a hair proud of the next, so every joint shows
      for (const [a, b] of [[.12, .98], [1.08, 1.88]]){ const n = 4, w = (b - a)/n; for (let k = 0; k < n; k++){ const y0 = .14 + (k & 1)*.012;
        s.push(box(a + k*w + .005, y0, SEAT + 1.2, a + (k + 1)*w - .005, y0 + .07, 12.4, bd, k ? NL : {}), box(a + k*w + .005, y0, 13.4, a + (k + 1)*w - .005, y0 + .07, TOP - 1.2, bd, k ? NL : {})); } }
      // a carved cresting along the top rail, an arch over each sitter, and the wings against the draught, rounded over
      for (const x of [.5, 1.5]){ for (let k = 0; k < 5; k++){ const t = (k - 2)/2; s.push(ell(x + t*.32, .18, TOP + .3 + (1 - t*t)*1.1, .1, .06, .7, m, k === 2 ? {} : NL)); } }
      for (const x of [.01, 1.89]){ s.push(box(x, .1, 9.6, x + .1, .46, 15.6, m), ell(x + .05, .28, 15.6, .05, .18, 1.6, m)); } }
    else { // a low back of spaced slats under its rail: the fire is seen between them and over it
      for (let k = 0; k < 9; k++){ const x = .22 + k*.2; if (Math.abs(x - 1.03) < .1) continue; s.push(box(x - .04, .15, SEAT + 1.2, x + .04, .21, TOP - 1.2, bd, NL)); } }
    // the arms on turned posts, a knob at the front of each; a wing's front post under its arm
    for (const x of [.01, 1.89]){ s.push(box(x, .1, 9.2, x + .1, .9, 9.9, m), cyl(x + .05, .86, .04, SEAT, 9.2, m, NL), sph(x + .05, .87, 10.1, .75, m)); }
    // two squab cushions, plumped (a dip between them where two sit), a bolster at one end, a fur over the other and down the front
    for (const [a, b] of [[.12, 1.0], [1.02, 1.9]]) s.push(box(a, .28, SEAT, b, .86, SEAT + .6, c), ell((a + b)/2, .57, SEAT + .6, (b - a)/2*.92, .27, .42, c, NL));
    s.push(ell(.3, .36, SEAT + 2.1, .16, .1, 1.5, c, NL), sph(.15, .36, SEAT + 2.1, .6, 'gold', NN));
    s.push(ell(1.52, .6, SEAT + .95, .32, .3, .32, fur), box(1.28, .88, SEAT - 2.6, 1.76, .93, SEAT + .7, fur, NL));
    for (let k = 0; k < 4; k++) s.push(ell(1.33 + k*.13, .905, SEAT - 2.6, .07, .03, .5 + .3*(k & 1), fur, NN));                                // the fur's ragged edge
    // a tankard left on the arm
    if (hi) s.push(cyl(.06, .7, .04, 9.9, 11.5, 'hx_pewter', NL), rod([.1, .7, 10.3], [.12, .7, 11.1], .3, 'hx_pewter', NN));
    return {w: 2, h: 1, solids: s, dims: {seat: SEAT + .8}}; };
  MODELS.hx_inglesettle = (lk) => settle(lk, true);
  MODELS.hx_firesettle = (lk) => settle(lk, false);
  // a bearskin before the fire (2x2): the pelt laid flat, its head and paws, the claws
  MODELS.hx_bearrug = (lk) => { const s = [], m = lk & 1 ? 'hx_pelt' : 'hx_fur';
    s.push(ell(1, 1.05, .1, .62, .72, .5, m), ell(1, 1.5, .1, .45, .32, .45, m, NL));
    for (const [x, y, a] of [[.36, .66, -1], [1.64, .66, 1], [.4, 1.5, -1], [1.6, 1.5, 1]]){ s.push(ell(x, y, .1, .22, .14, .4, m, NL)); for (let k = 0; k < 3; k++) s.push(sph(x + a*.18, y - .06 + k*.06, .4, .25, 'pale', NN)); }
    s.push(ell(1, .3, 1.2, .24, .2, 1.4, m), ell(1, .14, .9, .1, .1, .8, m, NL), sph(1, .06, 1.1, .35, 'black', NN), sph(.88, .24, 2.1, .4, m, NL), sph(1.12, .24, 2.1, .4, m, NL), sph(.93, .2, 1.6, .2, 'black', NN), sph(1.07, .2, 1.6, .2, 'black', NN));
    return {w: 2, h: 2, solids: s}; };
  // a log basket of withies, split logs in it and a hatchet laid across
  MODELS.hx_logbasket = (lk, sd) => { const s = [];
    s.push(cyl(.5, .5, .36, 0, 5, 'osier', {cut: [cyl(.5, .5, .3, 1, 9, 'osier')]}), cyl(.5, .5, .37, 4.4, 5, 'oak', NL));
    for (let k = 0; k < 7; k++){ const a = k*.9, r = .16*hh(sd, k, 1); s.push(rod([.5 + Math.cos(a)*r - .15, .5 + Math.sin(a)*r, 4 + k*.4], [.5 + Math.cos(a)*r + .16, .5 + Math.sin(a)*r + .05, 5.4 + k*.5], 1.2, k % 2 ? 'bark' : 'newwood', k ? NL : {})); }
    if (!(lk & 1)) s.push(rod([.2, .78, 6.8], [.72, .7, 6], .4, 'oak', NL), box(.68, .64, 5.4, .8, .76, 6.8, 'iron', NL));
    return {w: 1, h: 1, solids: s}; };
  // the fire irons on their stand, the bellows hung on it
  MODELS.hx_fireirons = () => { const s = [cyl(.5, .5, .14, 0, .6, 'iron'), cyl(.5, .5, .03, .6, 10, 'iron', NL), sph(.5, .5, 10.3, .6, 'brass', NL)];
    for (const [a, sh] of [[0, 0], [2.1, 0], [4.2, 1]]){ const x = .5 + Math.cos(a)*.12, y = .5 + Math.sin(a)*.12; s.push(rod([x, y, .8], [x, y, 9.4], .3, 'iron', NL)); if (sh) s.push(box(x - .06, y - .02, .6, x + .06, y + .02, 2, 'iron', NL)); }
    s.push(box(.62, .38, 3, .66, .62, 6.6, 'leather'), rod([.64, .5, 6.6], [.64, .5, 8.4], .3, 'oak', NL));
    return {w: 1, h: 1, solids: s}; };
  // a hearth stool, three-legged, a sheepskin on it
  MODELS.hx_hearthstool = (lk) => { const s = []; stoolAt(s, .5, .5, 6); s.push(ell(.5, .5, 6.3, .2, .19, .8, lk & 1 ? 'hx_fur' : 'hx_pelt'));
    return {w: 1, h: 1, solids: s, dims: {seat: 6.6}}; };
  // a wing chair of the great hall, its back high and studded, a fleece thrown over its arm
  MODELS.hx_greatchair = (lk) => { const c = CL[lk & 3], s = [];
    for (const x of [.16, .76]) for (const y of [.26, .74]) s.push(box(x, y, 0, x + .08, y + .08, 3.2, 'oak', NL));
    s.push(box(.12, .22, 3.2, .88, .86, 6.4, c), box(.18, .32, 6.4, .82, .84, 7.4, c));
    s.push(box(.12, .14, 6.4, .88, .3, 18, c), ell(.5, .22, 18, .38, .09, 2, c), sph(.5, .2, 20.3, .7, 'gold', NL));
    for (const x of [.1, .78]) s.push(box(x, .14, 6.4, x + .12, .86, 10.4, c), box(x - .01, .16, 10, x + .13, .4, 15, c));
    for (const x of [.2, .35, .5, .65, .8]) s.push(sph(x, .87, 5.2, .35, 'gold', NN));
    if (lk & 2) s.push(ell(.18, .5, 10.6, .1, .32, .8, 'hx_pelt', NL));
    return {w: 1, h: 1, solids: s, dims: {seat: 7.4}}; };
  // a hearth bench (2x1): a long cushioned form without a back, for those who come to warm their hands
  MODELS.hx_hearthbench = (lk) => { const s = [], c = CL[(lk + 1) & 3]; s.push(box(.06, .3, 5, 1.94, .7, 6.2, 'oak'));
    for (const x of [.12, 1.78]) s.push(box(x, .32, 0, x + .1, .68, 5, 'oak'), box(x - .02, .3, 0, x + .12, .7, .8, 'oak', NL)); s.push(rod([.2, .5, 1.8], [1.8, .5, 1.8], .6, 'oak', NL)); cushion(s, .1, .32, 1.9, .68, 6.2, c);
    return {w: 2, h: 1, solids: s, dims: {seat: 7.4}}; };
  // a fire screen of brass and painted leather (a stag's head in gold), on its feet
  MODELS.hx_firescreen = (lk) => { const s = [box(.12, .44, 0, .88, .56, .6, 'brass')];
    s.push(box(.16, .47, 1, .84, .53, 12, lk & 1 ? 'navy' : 'crimson'), box(.12, .46, .6, .16, .54, 13, 'brass'), box(.84, .46, .6, .88, .54, 13, 'brass'), box(.12, .46, 12, .88, .54, 13, 'brass'), sph(.5, .5, 13.8, .7, 'brass'));
    s.push(ell(.5, .54, 6.4, .14, .02, 2.4, 'gold', NN), rod([.44, .55, 8.6], [.36, .55, 10.6], .25, 'gold', NN), rod([.56, .55, 8.6], [.64, .55, 10.6], .25, 'gold', NN));
    return {w: 1, h: 1, solids: s}; };

  /* =================== the great hall's show: gallery, trophies, dresser, shrine, tables =================== */
  // the minstrels' gallery front (4x1): a raised loft on posts against the wall, its turned balustrade, a harp and a drum
  // up there, a ladder up its end, a banner hung from its rail
  MODELS.hx_gallery = (lk) => { const s = [], Z = 26;
    s.push(box(0, 0, Z - 2, 4, .9, Z, 'oak'), box(0, 0, Z - 3, 4, .14, Z - 2, 'oak', NL));                                                  // the floor of the loft
    for (const x of [.1, 1.36, 2.64, 3.9]) s.push(box(x - .08, .74, 0, x + .08, .9, Z - 2, 'oak'), box(x - .1, .72, 0, x + .1, .92, 1.2, 'stone', NL), wedge(x, .82, .3, -1.6, 1.6, Z - 5, Z - 2, 'oak', NL));
    s.push(box(0, .82, Z, 4, .92, Z + .9, 'oak'), box(0, .8, Z + 7.6, 4, .94, Z + 8.8, 'oak'));                                            // the balustrade's rails
    for (let k = 0; k < 20; k++){ const x = .1 + k*.2; s.push(cyl(x, .87, .03, Z + .9, Z + 7.6, 'oak', NL), sph(x, .87, Z + 4.2, .55, 'oak', NN)); }
    s.push(box(1.5, .92, Z - 8, 2.5, .96, Z + 8, lk & 1 ? 'navy' : 'crimson'), box(1.5, .93, Z - 8.6, 2.5, .97, Z - 8, 'gold', NL), cone(2, .96, .2, .01, Z - 1, Z + 3, 'gold', NN));        // the banner from the rail
    s.push(rod([.7, .4, Z], [.7, .4, Z + 9], .6, 'gold'), rod([.7, .4, Z + 9], [1.1, .4, Z + 4], .6, 'gold'), rod([1.1, .4, Z + 4], [.74, .4, Z + .4], .5, 'oak', NL));
    for (let k = 0; k < 5; k++) s.push(rod([.74 + k*.06, .4, Z + .6 + k*.5], [.74 + k*.06, .4, Z + 8.4 - k*.9], .12, 'cream', NN));
    s.push(cyl(3.1, .4, .2, Z, Z + 3.4, 'russet'), cyl(3.1, .4, .21, Z + 3.4, Z + 3.7, 'cream', NL), cyl(2.6, .3, .13, Z, Z + 4, 'oak'));
    for (const y of [.25, .6]) s.push(rod([3.9, y, 0], [3.9, y, Z], .5, 'oak')); for (let z = 3; z < Z; z += 3.5) s.push(rod([3.9, .25, z], [3.9, .6, z], .35, 'oak', NL));
    return {w: 4, h: 1, solids: s}; };
  // a trophy wall of arms (3x1): an oak board against the wall, a targe at its middle with swords and spears fanned
  // round it, axes crossed either side, a pair of horns over all, on a low chest
  MODELS.hx_armswall = (lk) => { const s = [];
    s.push(box(.04, .05, 0, 2.96, .62, 8, 'oak'), box(.02, .04, 8, 2.98, .66, 8.8, 'oak'));
    for (let k = 0; k < 3; k++) s.push(box(.12 + k*.95, .62, 1.5, .98 + k*.95, .64, 6.8, 'oak', NL), sph(.55 + k*.95, .66, 4.2, .4, 'brass', NN));
    s.push(box(.1, 0, 8.8, 2.9, .1, 34, 'oak'), box(.08, .0, 33.4, 2.92, .14, 35, 'oak', NL));                                                   // the board
    s.push(ell(1.5, .16, 21, .4, .06, 7, lk & 1 ? 'navy' : 'crimson'), sph(1.5, .2, 21, 1.2, 'brass'));                                         // the targe
    for (let k = 0; k < 7; k++){ const a = Math.PI*(.15 + .7*k/6), x = 1.5 + Math.cos(a)*1.05, z = 21 + Math.sin(a)*10;
      s.push(rod([1.5 + Math.cos(a)*.42, .14, 21 + Math.sin(a)*4], [x, .14, z], .35, k % 2 ? 'steel' : 'oak', NL)); if (k % 2 === 0) s.push(cone(x, .14, .04, .005, z - .4, z + 2.2, 'steel', NN)); }
    for (const [x, d] of [[.45, 1], [2.55, -1]]){ s.push(rod([x - .22*d, .12, 12], [x + .22*d, .12, 28], .4, 'oak', NL), rod([x + .22*d, .12, 12], [x - .22*d, .12, 28], .4, 'oak', NL));
      s.push(ell(x + .26*d, .14, 26.6, .12, .04, 2.4, 'steel', NN), ell(x - .26*d, .14, 26.6, .12, .04, 2.4, 'steel', NN)); }
    s.push(rod([1.5, .14, 32], [.9, .2, 35], .7, 'pale', NL), rod([1.5, .14, 32], [2.1, .2, 35], .7, 'pale', NL), ell(1.5, .16, 31.5, .14, .08, 1.4, 'pale', NL));
    return {w: 3, h: 1, solids: s}; };
  // the long dresser of plates (3x1): a dresser of oak, its cupboards below, its open racks above set with pewter and
  // copper plates, jugs on the lower shelf, a ham on the board
  MODELS.hx_longdresser = () => { const s = [];
    s.push(box(.04, .1, 0, 2.96, .72, 10.6, 'oak'), box(0, .06, 10.6, 3, .78, 11.6, 'oak'));
    for (let k = 0; k < 4; k++){ s.push(box(.12 + k*.71, .72, 1, .76 + k*.71, .74, 9.6, 'oak', NL), sph(.68 + k*.71, .76, 5.4, .35, 'brass', NN)); }
    s.push(box(.04, .06, 11.6, 2.96, .14, 30, 'oak'), box(.04, .06, 11.6, .12, .4, 30, 'oak'), box(2.88, .06, 11.6, 2.96, .4, 30, 'oak'), box(0, .04, 30, 3, .44, 31.6, 'oak'));
    for (const z of [17, 23.4]) s.push(box(.12, .14, z, 2.88, .38, z + .8, 'oak', NL), box(.12, .34, z + .8, 2.88, .38, z + 1.6, 'oak', NN));
    for (const z of [17.8, 24.2]) for (let k = 0; k < 7; k++){ const m = k % 3 === 1 ? 'hx_copper' : 'hx_pewter'; s.push(ell(.3 + k*.4, .21, z + 2.2, .15, .04, 1.9, m, NL)); }
    for (let k = 0; k < 6; k++){ const x = .32 + k*.47; s.push(cyl(x, .2, .08, 12.4 + (k % 2), 15.6, k % 2 ? 'cream' : 'clay', NL)); }
    s.push(ell(2.4, .5, 12.4, .22, .14, 1.4, 'russet'), cyl(1.4, .5, .08, 11.6, 14.2, 'hx_copper', NL)); plate(s, .7, .5, 11.6, .16);
    return {w: 3, h: 1, solids: s}; };
  // a trophy plinth: a stone pedestal, on it by look a crowned helm, a beast's skull, a golden cup or a bust
  MODELS.hx_plinth = (lk) => { const s = [prismN(.5, .5, .36, 0, 1.4, 'marble', 4), prismN(.5, .5, .28, 1.4, 11, 'marble', 4), prismN(.5, .5, .36, 11, 12.4, 'marble', 4)], k = lk & 3;
    if (k === 0){ s.push(ell(.5, .5, 15, .2, .22, 3.4, 'steel'), box(.32, .55, 13.6, .68, .64, 16, 'steel', NL), cone(.5, .5, .16, .12, 18, 19.4, 'gold', NL)); for (let i = 0; i < 5; i++) s.push(cone(.38 + i*.06, .5, .025, .004, 19.4, 20.8, 'gold', NN)); }
    else if (k === 1){ s.push(ell(.5, .46, 14.6, .2, .26, 2.6, 'pale'), ell(.5, .68, 13.4, .1, .14, 1.2, 'pale'), rod([.36, .4, 15.6], [.14, .3, 20], .9, 'pale', NL), rod([.64, .4, 15.6], [.86, .3, 20], .9, 'pale', NL), sph(.42, .64, 14.4, .4, 'black', NN), sph(.58, .64, 14.4, .4, 'black', NN)); }
    else if (k === 2){ s.push(cone(.5, .5, .12, .04, 12.4, 13.4, 'gold'), cyl(.5, .5, .03, 13.4, 15, 'gold', NL), cone(.5, .5, .06, .17, 15, 18.6, 'gold'), sph(.5, .5, 19.2, .6, 'glint', NN)); for (const x of [.3, .7]) s.push(rod([x, .5, 17.8], [x + (x < .5 ? -.06 : .06), .5, 16], .4, 'gold', NL)); }
    else { s.push(box(.3, .38, 12.4, .7, .62, 15.4, 'marble'), ell(.5, .5, 18, .14, .14, 3, 'marble'), ell(.5, .5, 21, .09, .1, 1.6, 'marble', NL)); }
    return {w: 1, h: 1, solids: s}; };
  // the guild's shrine (2x1): an altar of stone under a carved oak canopy, the guild's cloth behind, the founders' book open
  // on it between candlesticks, votive lights before it
  MODELS.hx_guildshrine = (lk, sd) => { const s = [];
    s.push(box(.0, .55, 0, 2, 1, 1.4, 'marble'), box(.15, .2, 0, 1.85, .72, 10, 'marble'), box(.1, .15, 10, 1.9, .78, 11, 'pale'));
    s.push(box(.25, .72, 2, 1.75, .74, 9, lk & 1 ? 'navy' : 'crimson', NL), box(.85, .73, 3, 1.15, .76, 8, 'gold', NN));
    for (const x of [.08, 1.92]) s.push(box(x - .06, .08, 0, x + .06, .2, 30, 'oak'), sph(x, .14, 30.8, .8, 'gold', NL));
    s.push(box(0, .02, 28, 2, .5, 30, 'oak'), gable(0, .02, 2, .5, 30, 34, 'x', 'oak'), box(.12, .03, 12, 1.88, .07, 28, lk & 1 ? 'navy' : 'crimson'), ell(1, .08, 19, .26, .02, 3.6, 'gold', NN));
    s.push(box(.75, .4, 11, 1.25, .62, 11.4, 'leather', NL), box(.78, .4, 11.4, 1.0, .6, 11.8, 'hx_paper', NL), box(1.0, .4, 11.4, 1.22, .6, 11.8, 'hx_paper', NL));
    stick(s, .35, .45, 11); stick(s, 1.65, .45, 11);
    for (let k = 0; k < 7; k++) candle(s, .2 + k*.27, .86, 1.4, 1 + 1.4*hh(sd, k, 1));
    return {w: 2, h: 1, solids: s}; };
  // the war room's map table (3x2): a broad table with the realm's map pinned on it, markers and pins, a candlestick at its
  // head, a chart rolled at its end, four high-backed chairs drawn up
  MODELS.hx_maptable = (lk, sd) => { const s = [];
    table(s, .45, .45, 2.55, 1.55, 11, 'oak'); s.push(box(.55, .55, 11, 2.45, 1.45, 11.3, 'hx_paper', NL), box(.9, .7, 11.3, 1.6, 1.2, 11.4, 'hx_herb', NN), box(1.7, .8, 11.3, 2.2, 1.3, 11.4, 'ochre', NN));
    for (let k = 0; k < 9; k++) s.push(cone(.7 + 1.6*hh(sd, k, 1), .65 + .7*hh(sd, k, 2), .04, .02, 11.3, 12.6, k % 3 ? 'crimson' : 'navy', NN));
    s.push(rod([2.35, .6, 11.9], [2.35, 1.4, 11.9], 1.1, 'hx_paper', NL)); stick(s, .7, 1.3, 11);
    for (const [x, y, d] of [[1.1, .18, 1], [1.9, .18, 1], [1.1, 1.82, -1], [1.9, 1.82, -1]]) chairAt(s, x, y, d, 'oak', 'crimson');
    return {w: 3, h: 2, solids: s}; };
  // a gaming table (2x2): a round table, a board of draughts and its men, dice and a cup, coins, two stools
  MODELS.hx_gametable = (lk, sd) => { const s = [];
    s.push(cyl(1, 1, .5, 9.8, 11, 'oak'), cyl(1, 1, .08, 1, 9.8, 'oak'), cyl(1, 1, .3, 0, 1, 'oak'), box(.68, .72, 11, 1.32, 1.28, 11.3, 'cream', NL));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) & 1) s.push(box(.68 + i*.16, .72 + j*.14, 11.3, .84 + i*.16, .86 + j*.14, 11.4, 'black', NN));
    for (let k = 0; k < 8; k++) s.push(cyl(.74 + .5*hh(sd, k, 1), .78 + .44*hh(sd, k, 2), .03, 11.4, 12, k < 4 ? 'cream' : 'crimson', NN));
    s.push(cyl(1.38, .9, .05, 11, 12.2, 'leather', NL), box(1.3, 1.16, 11, 1.34, 1.2, 11.4, 'cream', NN)); for (let k = 0; k < 5; k++) s.push(cyl(.6 + k*.03, 1.3, .03, 11 + k*.15, 11.15 + k*.15, 'gold', NN));
    for (const [x, y] of [[.3, .45], [1.7, 1.55]]) stoolAt(s, x, y, 6.4);
    tank(s, .58, 1.06, 11);
    return {w: 2, h: 2, solids: s}; };
  // a cask of ale on its cradle, a tap and a drip bucket, a tankard by it
  MODELS.hx_alecask = () => { const s = [box(.12, .2, 0, .22, .8, 4, 'oak'), box(.78, .2, 0, .88, .8, 4, 'oak')];
    s.push(rod([.5, .06, 8.4], [.5, .9, 8.4], 5, 'oak')); for (const y of [.18, .78]) s.push(rod([.5, y - .02, 8.4], [.5, y + .02, 8.4], 5.4, 'iron', NL)); s.push(rod([.5, .9, 8.4], [.5, .92, 8.4], 4.4, 'wood', NL));
    s.push(rod([.5, .92, 6], [.5, .98, 6], .5, 'brass', NN), cyl(.5, .94, .1, 0, 2, 'oak', NL)); tank(s, .2, .92, 0); return {w: 1, h: 1, solids: s}; };
  // the buffet (3x1): a long side table under a white cloth, a roast on its board, a pie, loaves, a fruit bowl, a jug of ale
  // and a flagon of wine, candlesticks
  MODELS.hx_buffet = () => { const s = []; table(s, .05, .15, 2.95, .85, 11, 'oak', 'hx_linen'); s.push(box(.05, .84, 6.4, 2.95, .87, 11, 'hx_linen', NL));
    s.push(ell(.6, .5, 11.4, .34, .22, .5, 'hx_pewter', NL), ell(.6, .5, 12.6, .22, .14, 1.8, 'russet'), rod([.8, .5, 13], [.95, .55, 13.6], .3, 'pale', NN));
    s.push(cyl(1.4, .45, .18, 11, 13, 'bread'), cyl(1.4, .45, .17, 13, 13.4, 'ochre', NL)); for (let k = 0; k < 3; k++) s.push(ell(1.85 + k*.16, .62, 11.6, .1, .06, .9, 'bread', NL));
    s.push(cyl(2.4, .4, .16, 11, 12, 'clay'), sph(2.36, .4, 12.6, .6, 'apple', NL), sph(2.46, .36, 12.7, .6, 'cabbage', NL), sph(2.42, .46, 13.2, .6, 'apple', NL));
    s.push(cyl(1.0, .72, .06, 11, 13.6, 'cream', NL), cyl(2.0, .3, .06, 11, 14, 'hx_wine', NL), cyl(2.0, .3, .03, 14, 15, 'hx_wine', NL)); stick(s, .2, .3, 11); stick(s, 2.8, .3, 11);
    return {w: 3, h: 1, solids: s}; };
  // the guild's roll: the great book of its members chained open on a carved lectern, a quill and ink beside it
  MODELS.hx_rolllectern = () => { const s = [box(.3, .3, 0, .7, .7, 1, 'oak'), cyl(.5, .5, .1, 1, 10, 'oak'), box(.25, .3, 10, .75, .7, 11, 'oak')];
    s.push(obox([.5, .5, 12.2], [1, 0, 0], [0, .94, .34], [0, -.34, .94], .3*K, .22*K, .6, 'leather'), obox([.38, .5, 12.9], [1, 0, 0], [0, .94, .34], [0, -.34, .94], .14*K, .2*K, .3, 'hx_paper', NL), obox([.62, .5, 12.9], [1, 0, 0], [0, .94, .34], [0, -.34, .94], .14*K, .2*K, .3, 'hx_paper', NL));
    s.push(rod([.22, .5, 11], [.24, .5, 4], .2, 'iron', NN), cyl(.74, .62, .04, 11, 11.6, 'black', NN), rod([.74, .62, 11.6], [.82, .6, 14], .15, 'cream', NN));
    return {w: 1, h: 1, solids: s}; };
  // an iron candle tree: a tripod foot, a tall stem, three rings of candles
  MODELS.hx_candletree = (lk, sd) => { const s = []; for (const a of [0, 2.1, 4.2]) s.push(rod([.5, .5, 3], [.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 0], .5, 'iron', NL)); s.push(cyl(.5, .5, .04, 0, 30, 'iron'));
    for (const [z, r, n] of [[16, .3, 6], [22, .22, 5], [28, .13, 3]]){ s.push(cyl(.5, .5, r, z, z + .5, 'iron', NL)); for (let k = 0; k < n; k++){ const a = k/n*6.283 + z; candle(s, .5 + Math.cos(a)*r, .5 + Math.sin(a)*r, z + .5, 2 + hh(sd, k, z)); } }
    candle(s, .5, .5, 30, 2.6); return {w: 1, h: 1, solids: s}; };
  // two suits of plate on a long plinth (2x1), the guild's tabard on one, a great helm on the other
  MODELS.hx_harnesspair = (lk) => { const s = [box(.06, .2, 0, 1.94, .8, 2, 'marble'), box(.02, .16, 2, 1.98, .84, 2.6, 'pale', NL)];
    for (const [x, tab] of [[.5, 1], [1.5, 0]]){ const z = 2.6; s.push(rod([x - .1, .5, z], [x - .1, .5, z + 10], 1.5, 'steel'), rod([x + .1, .5, z], [x + .1, .5, z + 10], 1.5, 'steel'));
      s.push(ell(x, .5, z + 15, .26, .17, 5.4, 'steel'), ell(x, .5, z + 11, .22, .15, 2, 'steel', NL), sph(x - .3, .5, z + 19, 2.2, 'steel'), sph(x + .3, .5, z + 19, 2.2, 'steel'));
      s.push(rod([x - .34, .5, z + 18], [x - .36, .54, z + 11], 1.2, 'steel', NL), rod([x + .34, .5, z + 18], [x + .36, .54, z + 11], 1.2, 'steel', NL));
      if (tab) s.push(box(x - .2, .66, z + 8, x + .2, .69, z + 19, lk & 1 ? 'navy' : 'crimson', NL), box(x - .05, .69, z + 12, x + .05, .7, z + 16, 'gold', NN), cyl(x, .5, .17, z + 20, z + 24, 'steel'));
      else s.push(cyl(x, .5, .19, z + 20, z + 25, 'steel'), box(x - .16, .66, z + 22.4, x + .16, .69, z + 22.8, 'black', NN), cone(x, .5, .19, .1, z + 25, z + 26, 'steel', NL)); }
    return {w: 2, h: 1, solids: s}; };
  // a harp by its stool, for the minstrel at the high table
  MODELS.hx_harp = () => { const s = []; stoolAt(s, .3, .5, 6); s.push(box(.42, .3, 0, .9, .7, 1.4, 'oak'), rod([.5, .5, 1.4], [.62, .5, 20], 1.1, 'gold'), rod([.62, .5, 20], [.9, .5, 13], 1, 'gold'), rod([.9, .5, 13], [.86, .5, 1.4], 1.4, 'oak'));
    for (let k = 0; k < 7; k++){ const t = (k + .5)/7, x = .52 + t*.36; s.push(rod([x, .5, 1.6 + t*1], [x, .5, 19 - t*6.6], .12, 'cream', NN)); }
    return {w: 1, h: 1, solids: s}; };
  // the hall's standard: the guild's banner on a pole, its foot weighted in an iron tripod
  MODELS.hx_standard = (lk) => { const s = [], c = ['crimson', 'navy', 'green', 'purple'][lk & 3]; for (const a of [0, 2.1, 4.2]) s.push(rod([.5, .5, 4], [.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 0], .55, 'iron', NL));
    s.push(cyl(.5, .5, .04, 0, 38, 'oak'), cone(.5, .5, .05, .005, 38, 41, 'gold', NL), rod([.2, .5, 36.5], [.8, .5, 36.5], .4, 'gold', NL));
    s.push(box(.24, .48, 22, .76, .52, 36, c), wedge(.37, .5, .14, 1.2, 1.9, 19, 22, c, NL), wedge(.63, .5, .14, 1.2, 1.9, 19, 22, c, NL), box(.38, .52, 27, .62, .54, 33, 'gold', NN));
    return {w: 1, h: 1, solids: s}; };

  /* =================== the library and the archive, the map room, the observatory =================== */
  // a library bay (3x1): tall cases, books in their rows, a brass rail and a library ladder on it
  MODELS.hx_librarybay = (lk, sd) => { const s = [], H = 34;
    for (let b = 0; b < 3; b++){ const zf = casec(s, b + .03, .04, b + .97, .7, H, 6, 'oak'); for (let k = 0; k < 6; k++) books(s, b + .1, b + .9, .1, .64, zf(k), H/6 - 1.6, (sd | 0) + b*17 + k, true); }
    s.push(box(0, .74, 16, 3, .78, 16.5, 'brass', NL)); for (const x of [.2, 1.5, 2.8]) s.push(rod([x, .7, 16.2], [x, .77, 16.2], .3, 'brass', NN));
    s.push(rod([1.95, .78, 16.2], [1.95, .98, 0], .55, 'oak'), rod([2.35, .78, 16.2], [2.35, .98, 0], .55, 'oak')); for (let k = 1; k < 7; k++){ const t = k/7; s.push(rod([1.95, .78 + .2*t, 16.2*(1 - t)], [2.35, .78 + .2*t, 16.2*(1 - t)], .35, 'oak', NL)); }
    return {w: 3, h: 1, solids: s}; };
  // a double reading desk (2x1): sloped desks back to back, books open on them, a candle and a stack between
  MODELS.hx_readingdesk = () => { const s = []; legs(s, .1, .25, 1.9, .75, 9, 'oak', .05); s.push(box(.08, .22, 9, 1.92, .78, 10, 'oak'));
    for (const y of [.25, .75]){ const sg = y < .5 ? -1 : 1; s.push(obox([1, .5 + sg*.14, 11.3], [1, 0, 0], [0, .9, -sg*.44], [0, sg*.44, .9], .9*K, .16*K, .4, 'oak'));
      for (const x of [.5, 1.5]) s.push(obox([x - .1, .5 + sg*.16, 11.9], [1, 0, 0], [0, .9, -sg*.44], [0, sg*.44, .9], .1*K, .1*K, .2, 'hx_paper', NL), obox([x + .1, .5 + sg*.16, 11.9], [1, 0, 0], [0, .9, -sg*.44], [0, sg*.44, .9], .1*K, .1*K, .2, 'hx_paper', NL)); }
    s.push(box(.9, .45, 10, 1.1, .55, 13.4, 'oak')); candle(s, 1, .5, 13.4, 2.2); for (let k = 0; k < 3; k++) s.push(box(.12, .42, 10 + k*.7, .4, .58, 10.6 + k*.7, BK[k], NL));
    return {w: 2, h: 1, solids: s}; };
  // a rack of scrolls: pigeonholes, the rolls in them, a few tied with red tape
  MODELS.hx_scrollrack = (lk, sd) => { const s = []; s.push(box(.08, .1, 0, .92, .6, 24, 'oak'), box(.04, .06, 24, .96, .64, 25.2, 'oak'));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++){ const x = .17 + i*.22, z = 2.4 + j*4.4; s.push(rod([x, .2, z], [x, .66, z], 1.3, 'hx_paper', NL)); if (hh(sd, i, j) < .3) s.push(rod([x, .5, z], [x, .53, z], 1.5, 'crimson', NN)); }
    return {w: 1, h: 1, solids: s}; };
  // a plan chest (2x1): shallow drawers for the charts, brass pulls, maps unrolled on its top under weights
  MODELS.hx_planchest = () => { const s = [box(.06, .12, 0, 1.94, .9, 9.6, 'oak'), box(.02, .08, 9.6, 1.98, .94, 10.4, 'oak')];
    for (let k = 0; k < 5; k++){ s.push(box(.12, .9, .6 + k*1.8, 1.88, .92, 2.2 + k*1.8, 'oak', NL)); for (const x of [.5, 1.5]) s.push(box(x - .1, .92, 1.2 + k*1.8, x + .1, .94, 1.6 + k*1.8, 'brass', NN)); }
    s.push(box(.2, .2, 10.4, 1.6, .86, 10.6, 'hx_paper', NL), box(.5, .3, 10.6, 1.1, .7, 10.7, 'hx_herb', NN), sph(.3, .3, 11, .8, 'iron', NL), sph(1.5, .8, 11, .8, 'brass', NL), rod([1.7, .3, 11.4], [1.7, .8, 11.4], 1.2, 'hx_paper', NL));
    return {w: 2, h: 1, solids: s}; };
  // a brass orrery on a round stand: the rings and the wandering stars about a golden sun
  MODELS.hx_orrery = () => { const s = [cyl(.5, .5, .32, 0, 1, 'oak'), cyl(.5, .5, .06, 1, 10, 'oak'), cyl(.5, .5, .38, 10, 11, 'oak'), cyl(.5, .5, .02, 11, 15, 'brass', NL), sph(.5, .5, 15, 1.4, 'gold')];
    for (const [r, z, m] of [[.15, 15.4, 'steel'], [.25, 14.6, 'hx_copper'], [.34, 15.8, 'navy']]){ for (let k = 0; k < 12; k++){ const a0 = k/12*6.283, a1 = (k + 1)/12*6.283; s.push(rod([.5 + Math.cos(a0)*r, .5 + Math.sin(a0)*r*.8, z], [.5 + Math.cos(a1)*r, .5 + Math.sin(a1)*r*.8, z], .14, 'brass', NN)); }
      s.push(sph(.5 + r, .5, z, .65, m, NL)); }
    return {w: 1, h: 1, solids: s}; };
  // a great telescope on its tripod, aimed at the sky
  MODELS.hx_telescope = () => { const s = []; for (const a of [.5, 2.6, 4.7]) s.push(rod([.5, .5, 12], [.5 + Math.cos(a)*.36, .5 + Math.sin(a)*.36, 0], .6, 'oak'));
    s.push(rod([.2, .76, 8], [.86, .2, 22], 1.5, 'brass'), rod([.24, .73, 8.6], [.36, .63, 11], 1.7, 'brass', NL), rod([.82, .24, 21], [.88, .18, 22.6], 2, 'brass', NL), sph(.5, .5, 13, .9, 'iron', NL));
    return {w: 1, h: 1, solids: s}; };
  // a cart of books on wheels, half unloaded
  MODELS.hx_bookcart = (lk, sd) => { const s = [box(.12, .2, 3, .88, .8, 4, 'oak'), box(.12, .2, 4, .16, .8, 10, 'oak'), box(.84, .2, 4, .88, .8, 10, 'oak'), box(.12, .2, 7, .88, .8, 7.6, 'oak', NL)];
    for (const [x, y] of [[.2, .25], [.8, .25], [.2, .75], [.8, .75]]) s.push(rod([x, y - .02, 1.2], [x, y + .02, 1.2], 1.2, 'iron'), box(x - .02, y - .02, 1.2, x + .02, y + .02, 3, 'iron', NL));
    books(s, .18, .82, .24, .76, 4, 2.8, sd, true); books(s, .18, .7, .24, .76, 7.6, 2.4, (sd | 0) + 5, true); return {w: 1, h: 1, solids: s}; };
  // a chart table (2x2): a sloped drafting table with charts, dividers and a candle, a high stool at it
  MODELS.hx_charttable = () => { const s = []; legs(s, .2, .3, 1.8, 1.2, 10, 'oak', .06);
    s.push(obox([1, .75, 12], [1, 0, 0], [0, .94, .34], [0, -.34, .94], .85*K, .5*K, .7, 'oak'), obox([1, .78, 12.8], [1, 0, 0], [0, .94, .34], [0, -.34, .94], .7*K, .4*K, .2, 'hx_paper', NL));
    s.push(rod([.9, .8, 13.2], [1.1, .6, 14.2], .15, 'brass', NN), rod([1.1, .6, 14.2], [1.25, .82, 13.2], .15, 'brass', NN)); stick(s, .3, .4, 12.4);
    stoolAt(s, 1, 1.6, 8.4); return {w: 2, h: 2, solids: s}; };

  /* =================== the kitchen, the cellar and the staff's table =================== */
  // the kitchen range (3x1): a brick hearth with the fire under a hob, a pot crane swung over it with the great pot, a bread
  // oven's mouth at one end, a hood over all, and the ladles and pans hung from its beam
  MODELS.hx_range = (lk, sd) => { const s = [];
    s.push(box(0, .1, 0, 3, .85, 7, 'brick'), box(-.02, .08, 7, 3.02, .88, 8, 'dark'));                                                      // the hob
    s.push(box(.9, .5, 1, 2.1, .86, 6.4, 'soot', NL)); flames(s, 1.0, 2.0, .7, 1.4, 5, sd);                                                     // the fire's mouth under it
    s.push(box(2.25, .5, 1, 2.85, .86, 5.4, 'soot', NL), box(2.3, .84, 0, 2.8, .9, 1, 'dark', NL));                                             // the oven's mouth
    s.push(box(.05, 0, 8, 2.95, .3, 34, 'brick'), pent(0, 0, 3, .72, 30, 23, 'y', 'plaster'), box(0, .5, 22, 3, .78, 23.4, 'oak'));               // the breast and the hood
    s.push(rod([.3, .2, 8], [.3, .2, 20], .8, 'iron'), rod([.3, .2, 19], [1.4, .6, 19], .6, 'iron'), rod([1.4, .6, 19], [1.4, .6, 13], .3, 'iron', NL), cyl(1.4, .6, .26, 8, 13, 'black'), cyl(1.4, .6, .28, 12.4, 13, 'black', NL));     // the pot crane and its pot
    s.push(cyl(2.3, .5, .2, 8, 10.4, 'hx_copper'), rod([2.3, .5, 10], [2.55, .7, 10.4], .4, 'hx_copper', NL), cyl(.6, .55, .18, 8, 9.2, 'black'));
    for (let k = 0; k < 5; k++){ const x = .5 + k*.5; s.push(rod([x, .92, 21], [x, .94, 17 - (k % 2)*2], .2, 'iron', NN)); s.push(k % 2 ? cyl(x, .94, .09, 14.6, 15.2, 'hx_copper', NN) : ell(x, .94, 16.2, .06, .02, 1.2, 'iron', NN)); }
    return {w: 3, h: 1, solids: s}; };
  // the bake oven (2x1): a domed clay oven on a stone plinth, its iron door ajar, the peel against it, loaves cooling
  MODELS.hx_bakeoven = () => { const s = [box(.05, .05, 0, 1.95, .95, 7, 'stone'), box(.02, .02, 7, 1.98, .98, 8, 'pale')];
    s.push(ell(1, .45, 8, .85, .42, 10, 'clay'), cyl(1.6, .25, .14, 14, 22, 'brick'), box(.75, .82, 8.4, 1.25, .88, 12.4, 'soot', NL), box(.7, .86, 8.4, .76, .9, 12.4, 'iron', NN));
    s.push(rod([1.85, .9, 0], [1.6, .4, 17], .5, 'oak'), box(1.7, .86, 0, 1.98, .94, 3, 'oak', NL));
    for (let k = 0; k < 4; k++) s.push(ell(.2 + k*.16, .85, 8.8, .08, .07, 1, 'bread', NL));
    return {w: 2, h: 1, solids: s}; };
  // the cook's work table (2x1): a scrubbed board, a joint on it with the cleaver, onions and roots, a pot, a bowl
  MODELS.hx_kitchentable = (lk, sd) => { const s = []; table(s, .05, .12, 1.95, .88, 11, 'wood', 'newwood'); s.push(rod([.15, .5, 2], [1.85, .5, 2], .7, 'wood', NL));
    s.push(box(.2, .3, 11, .9, .75, 11.8, 'oak'), ell(.55, .52, 12.6, .22, .14, 1.4, 'russet'), box(.75, .3, 11.8, .9, .4, 12.1, 'steel', NN), rod([.85, .35, 12], [.98, .4, 12.2], .3, 'oak', NN));
    for (let k = 0; k < 5; k++) s.push(sph(1.1 + .3*hh(sd, k, 1), .3 + .4*hh(sd, k, 2), 11.5, .55, k % 2 ? 'ochre' : 'cream', NL));
    s.push(cyl(1.7, .4, .14, 11, 12.4, 'clay', {cut: [cyl(1.7, .4, .1, 11.6, 13, 'clay')]}), cyl(1.6, .7, .16, 11, 12.2, 'hx_copper'));
    return {w: 2, h: 1, solids: s}; };
  // a pot rack: a frame hung with pans and a skillet over a shelf of pots
  MODELS.hx_potrack = () => { const s = [box(.06, .1, 0, .14, .9, 24, 'oak'), box(.86, .1, 0, .94, .9, 24, 'oak'), box(.06, .1, 22, .94, .9, 23.4, 'oak'), box(.1, .14, 6, .9, .86, 6.8, 'oak')];
    for (const [x, m] of [[.25, 'hx_copper'], [.5, 'iron'], [.75, 'hx_copper']]){ s.push(rod([x, .5, 22], [x, .5, 18], .2, 'iron', NN), cyl(x, .5, .13, 15, 17, m), rod([x, .5, 17], [x, .5, 18], .4, m, NL)); }
    for (const x of [.3, .6]) s.push(cyl(x, .5, .14, 6.8, 9, x < .5 ? 'black' : 'clay')); s.push(cyl(.8, .5, .1, 0, 3, 'clay'));
    return {w: 1, h: 1, solids: s}; };
  // the spit before the fire (2x1): a low fire in an iron basket, a spit across it on its dogs, a joint on it, the dripping
  // tray, the crank at its end
  MODELS.hx_spit = (lk, sd) => { const s = [box(.3, .3, 0, 1.7, .7, 2, 'iron', {cut: [box(.36, .36, 1, 1.64, .64, 3, 'iron')]})]; flames(s, .4, 1.6, .5, 1.6, 4.4, sd);
    for (const x of [.15, 1.85]) s.push(box(x - .04, .44, 0, x + .04, .56, 9, 'iron'), sph(x, .5, 9.2, .5, 'iron', NL));
    s.push(rod([.05, .5, 8.6], [1.95, .5, 8.6], .35, 'iron', NL), ell(1, .5, 8.6, .4, .17, 2.2, lk & 1 ? 'bread' : 'russet'), box(.5, .74, 0, 1.5, .96, .8, 'iron', NL));
    s.push(rod([1.95, .5, 8.6], [1.95, .5, 6], .4, 'iron', NL), rod([1.95, .45, 6], [1.95, .7, 6], .4, 'oak', NN));
    return {w: 2, h: 1, solids: s}; };
  // the scullery sink (2x1): a stone trough on piers with its pump at one end, a bucket under, pots stacked to drain
  MODELS.hx_sink = () => { const s = [box(.05, .1, 7, 1.95, .8, 10.4, 'stone', {cut: [box(.15, .2, 8, 1.4, .7, 12, 'stone')]}), box(.15, .2, 8, 1.4, .7, 9.4, 'water', NL)];
    for (const x of [.1, 1.8]) s.push(box(x, .15, 0, x + .14, .75, 7, 'stone'));
    s.push(box(1.55, .15, 10.4, 1.85, .45, 18, 'oak'), rod([1.7, .45, 16], [1.7, .65, 15], .5, 'iron', NL), rod([1.7, .3, 18], [1.4, .3, 20], .5, 'iron', NL), cyl(.8, .45, .15, 0, 3, 'oak'));
    s.push(cyl(1.6, .6, .15, 10.4, 11.4, 'hx_copper'), cyl(1.6, .6, .13, 11.4, 12.2, 'black'));
    return {w: 2, h: 1, solids: s}; };
  // the meal ark: a lidded flour chest, a sack slumped on it, a scoop
  MODELS.hx_flourbin = () => { const s = [box(.1, .15, 0, .9, .85, 8, 'wood'), gable(.06, .1, .94, .9, 8, 9.6, 'x', 'wood')]; for (const x of [.12, .84]) s.push(box(x, .15, 0, x + .04, .85, 8.4, 'oak', NL));
    s.push(ell(.6, .5, 12, .2, .18, 2.8, 'sackcloth'), ell(.6, .5, 14.6, .08, .07, .9, 'sackcloth', NL), cyl(.25, .6, .07, 9.4, 10, 'cream', NL));
    return {w: 1, h: 1, solids: s}; };
  // the smoke rack: hams, sausages and flitches hung from a frame over a salting trough
  MODELS.hx_hamrack = () => { const s = [box(.08, .44, 0, .16, .56, 24, 'oak'), box(.84, .44, 0, .92, .56, 24, 'oak'), box(.06, .42, 22, .94, .58, 23.2, 'oak')];
    for (let k = 0; k < 4; k++){ const x = .26 + k*.16; s.push(rod([x, .5, 22], [x, .5, 19], .15, 'rope', NN)); s.push(k % 2 ? rod([x, .5, 19], [x, .5, 13], 1, 'russet') : ell(x, .5, 15, .08, .09, 3.6, 'russet')); }
    s.push(box(.2, .3, 0, .8, .7, 3, 'oak')); return {w: 1, h: 1, solids: s}; };
  // the cellar's racked casks (3x1): a heavy cradle of beams, three great tuns on their sides, chalked, a spigot each,
  // two more casks atop, a jug on the floor
  MODELS.hx_caskrack = () => { const s = [];
    for (const y of [.18, .82]) s.push(box(0, y - .07, 0, 3, y + .07, 2.4, 'oak'));
    for (let k = 0; k < 3; k++){ const x = .5 + k; s.push(rod([x, .04, 7.4], [x, .94, 7.4], 6.4, 'oak')); for (const y of [.14, .82]) s.push(rod([x, y - .02, 7.4], [x, y + .02, 7.4], 6.8, 'iron', NL));
      s.push(rod([x, .94, 7.4], [x, .96, 7.4], 5.2, 'wood', NL), rod([x, .96, 4], [x, 1.0, 4], .4, 'brass', NN), box(x - .12, .965, 8.4, x + .12, .97, 9.6, 'cream', NN)); }
    s.push(rod([1, .1, 17], [1, .9, 17], 4, 'oak'), rod([1, .88, 17], [1, .91, 17], 3.6, 'wood', NL), rod([2, .1, 16.4], [2, .9, 16.4], 3.6, 'oak'), cyl(.2, .9, .07, 0, 2.2, 'clay', NL));
    return {w: 3, h: 1, solids: s}; };
  // a rack of bottles: a lattice of oak, the bottles' ends dark green and red
  MODELS.hx_winerack = (lk, sd) => { const s = [box(.06, .1, 0, .94, .7, 24, 'oak', {cut: [box(.12, .16, .8, .88, .8, 23, 'oak')]})];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++){ const x = .2 + i*.2, z = 2 + j*3.6; if (hh(sd, i, j) < .82) s.push(rod([x, .2, z], [x, .66, z], 1.1, hh(sd, j, i) < .5 ? 'green' : 'hx_wine', NL), rod([x, .66, z], [x, .72, z], .4, 'cream', NN)); }
    return {w: 1, h: 1, solids: s}; };
  // the bar (3x1): a counter of oak with a brass foot rail, its taps, tankards and a cloth on it, a cask at its end
  MODELS.hx_barcounter = () => { const s = [box(0, .2, 0, 3, .85, 10.6, 'oak'), box(-.02, .18, 10.6, 3.02, .9, 11.8, 'oak')];
    for (let k = 0; k < 4; k++) s.push(box(.1 + k*.72, .85, 1, .72 + k*.72, .87, 9.6, 'oak', NL)); s.push(rod([0, .98, 1.4], [3, .98, 1.4], .4, 'brass', NL));
    for (const x of [.7, 1.2, 1.7]) s.push(box(x - .05, .3, 11.8, x + .05, .4, 15, 'brass'), rod([x, .4, 14.4], [x, .56, 13.4], .3, 'brass', NN));
    for (let k = 0; k < 4; k++) tank(s, .3 + k*.18 + (k > 1 ? 1.8 : 0), .7, 11.8); s.push(box(2.1, .4, 11.8, 2.5, .7, 12, 'hx_linen', NL));
    caskUp(s, .3, .1, 11.8, .14, 4); return {w: 3, h: 1, solids: s}; };
  // the staff's dining table (3x2): a long scrubbed table with its forms built on, bowls, a loaf, a jug, a pot of stew
  MODELS.hx_staffboard = () => { const s = []; table(s, .1, .6, 2.9, 1.4, 11, 'wood', 'newwood');
    for (const y of [.25, 1.75]){ s.push(box(.15, y - .17, 5.8, 2.85, y + .17, 7, 'wood')); for (const x of [.3, 2.6]) s.push(box(x, y - .14, 0, x + .1, y + .14, 5.8, 'wood', NL)); }
    for (let k = 0; k < 5; k++){ const x = .45 + k*.52; s.push(cyl(x, .78, .1, 11, 11.8, 'wood', NL), cyl(x + .1, 1.22, .1, 11, 11.8, 'wood', NL)); }
    s.push(cyl(1.5, 1, .2, 11, 13, 'black'), cyl(1.5, 1, .19, 12.6, 13, 'ochre', NL), ell(.9, 1, 11.8, .18, .1, 1.2, 'bread'), cyl(2.3, 1, .07, 11, 13.6, 'clay'));
    return {w: 3, h: 2, solids: s}; };
  // the cheese press: a frame and screw over the vat, rounds of cheese on the shelf below
  MODELS.hx_cheesepress = () => { const s = [box(.1, .3, 0, .9, .7, 7, 'oak'), box(.1, .3, 0, .18, .7, 22, 'oak'), box(.82, .3, 0, .9, .7, 22, 'oak'), box(.1, .3, 20, .9, .7, 22, 'oak')];
    s.push(rod([.5, .5, 20], [.5, .5, 12], .8, 'iron'), rod([.3, .5, 20.6], [.7, .5, 20.6], .4, 'oak', NL), cyl(.5, .5, .22, 7, 10, 'oak'), cyl(.5, .5, .2, 10, 12, 'oak', NL));
    for (const x of [.3, .7]) s.push(cyl(x, .5, .13, 1, 3, 'saffron'));
    return {w: 1, h: 1, solids: s}; };
  // the chopping block: a round of elm, the cleaver bitten in, a basket of roots by it
  MODELS.hx_choppingblock = () => { const s = [cyl(.42, .5, .3, 0, 10, 'wood'), cyl(.42, .5, .31, 9.6, 10, 'newwood', NL), box(.26, .49, 10, .58, .51, 13.4, 'steel', NL), rod([.42, .5, 13.2], [.42, .5, 16], .5, 'oak', NL)];
    s.push(cyl(.82, .8, .15, 0, 3, 'osier')); for (let k = 0; k < 3; k++) s.push(sph(.78 + k*.04, .76 + k*.03, 3.4, .5, 'ochre', NL));
    return {w: 1, h: 1, solids: s}; };

  /* =================== the laundry and the staff's rooms =================== */
  // the wash copper: a brick boiler with its fire door, the copper's lid and the stirring stick, its flue
  MODELS.hx_washcopper = (lk, sd) => { const s = [cyl(.5, .5, .4, 0, 9, 'brick'), cyl(.5, .5, .32, 9, 10.4, 'hx_copper'), cyl(.5, .5, .3, 10.4, 10.8, 'hx_copper', NL), box(.38, .84, 1, .62, .9, 4, 'iron', NL)];
    flames(s, .42, .58, .88, 1, 2.4, sd); s.push(rod([.4, .5, 10.8], [.25, .3, 18], .5, 'wood'), cyl(.5, .2, .1, 9, 26, 'brick'));
    return {w: 1, h: 1, solids: s}; };
  // the mangle: an iron frame, two rollers, the crank wheel, a basket of wet linen under it
  MODELS.hx_mangle = () => { const s = []; for (const x of [.15, .85]) s.push(box(x - .05, .3, 0, x + .05, .7, 13, 'iron'), box(x - .07, .26, 0, x + .07, .74, 1, 'iron', NL));
    for (const z of [9, 11.4]) s.push(rod([.15, .5, z], [.85, .5, z], 1.2, 'wood')); s.push(rod([.85, .5, 12], [.95, .5, 12], .4, 'iron', NL));
    for (let k = 0; k < 8; k++){ const a = k/8*6.283; s.push(rod([.97, .5 + Math.cos(a)*.16, 12 + Math.sin(a)*2.6], [.97, .5 + Math.cos(a + .79)*.16, 12 + Math.sin(a + .79)*2.6], .25, 'iron', NN)); }
    s.push(cyl(.5, .5, .25, 0, 3, 'osier'), ell(.5, .5, 3.4, .22, .22, 1.2, 'hx_linen', NL)); return {w: 1, h: 1, solids: s}; };
  // the drying horse (2x1): a clothes horse of laths, sheets and shirts over its rails
  MODELS.hx_dryinghorse = (lk) => { const s = []; for (const x of [.08, .98, 1.92]) for (const y of [.3, .7]) s.push(rod([x, .5, 18], [x, y, 0], .45, 'wood', NL));
    for (const z of [8, 13, 18]) s.push(rod([.08, .5, z], [1.92, .5, z], .4, 'wood', NL));
    s.push(box(.15, .46, 7, .9, .54, 18.2, 'hx_linen'), box(1.05, .48, 10.5, 1.5, .52, 18.2, lk & 1 ? 'navy' : 'cream'), box(1.55, .47, 12, 1.85, .53, 18.2, 'hx_linen'));
    return {w: 2, h: 1, solids: s}; };
  // the wash tubs (2x1): two tubs on a stand, a washboard in one, a dolly stick, the soap
  MODELS.hx_washtubs = () => { const s = [box(.05, .2, 0, 1.95, .8, 4.6, 'oak', {cut: [box(.2, .3, -1, 1.8, .7, 3.6, 'oak')]})];
    for (const x of [.5, 1.5]) s.push(cyl(x, .5, .34, 4.6, 9.6, 'oak', {cut: [cyl(x, .5, .29, 5.4, 11, 'oak')]}), cyl(x, .5, .29, 5.4, 8.6, 'hx_hotwater', NL), cyl(x, .5, .35, 8.4, 9.2, 'iron', NL));
    s.push(obox([.5, .4, 10], [1, 0, 0], [0, .9, .44], [0, -.44, .9], .2*K, .03*K, 4, 'wood', NL), rod([1.5, .5, 7], [1.6, .4, 16], .6, 'wood', NL), box(.8, .85, 0, .9, .95, .8, 'cream', NN));
    return {w: 2, h: 1, solids: s}; };
  // the pressing table (2x1): a long table padded with a blanket, an iron on it and another heating on its trivet stove,
  // folded linen
  MODELS.hx_pressingtable = (lk) => { const s = []; table(s, .05, .2, 1.95, .8, 11, 'wood', 'hx_linen');
    s.push(box(.2, .25, 11, 1.2, .75, 11.5, lk & 1 ? 'navy' : 'cream', NL), box(.58, .44, 11.5, .82, .56, 12.6, 'iron', NL), rod([.66, .5, 12.9], [.74, .5, 13.6], .3, 'iron', NN));
    for (let k = 0; k < 4; k++) s.push(box(1.4, .3, 11 + k*.7, 1.85, .7, 11.6 + k*.7, k % 2 ? 'hx_linen' : 'cream', NL));
    s.push(cyl(1.75, .1, .12, 0, 4, 'iron'), box(1.68, .05, 4, 1.82, .15, 4.6, 'iron', NL)); return {w: 2, h: 1, solids: s}; };
  // the linen press: a tall cupboard, its doors and the drawers under, a stack of sheets on top
  MODELS.hx_linenpress = () => { const s = [box(.08, .2, 0, .92, .76, 26, 'oak'), box(.04, .16, 26, .96, .8, 27.4, 'oak')];
    for (const x of [.12, .52]) s.push(box(x, .76, 10, x + .36, .78, 25, 'oak', NL), sph(x + (x < .5 ? .32 : .04), .79, 17, .35, 'brass', NN)); for (let k = 0; k < 2; k++) s.push(box(.12, .76, 1.5 + k*4, .88, .78, 4.8 + k*4, 'oak', NL), sph(.5, .79, 3.2 + k*4, .35, 'brass', NN));
    for (let k = 0; k < 3; k++) s.push(box(.2, .3, 27.4 + k*.8, .8, .66, 28.1 + k*.8, 'hx_linen', NL));
    return {w: 1, h: 1, solids: s}; };
  // a boot rack and cloak pegs: boots in pairs on the low shelf, cloaks hung above
  MODELS.hx_bootrack = () => { const s = [box(.05, .15, 0, .95, .5, 3, 'oak'), box(.05, .05, 0, .95, .12, 24, 'oak'), box(.05, .05, 20, .95, .2, 21, 'oak', NL)];
    for (let k = 0; k < 3; k++){ const x = .2 + k*.3; s.push(box(x - .06, .2, 3, x - .01, .42, 7, 'leather'), box(x + .01, .2, 3, x + .06, .42, 7, 'leather'));
      s.push(rod([x, .18, 20], [x, .26, 20], .3, 'iron', NN), ell(x, .22, 15, .11, .06, 5.6, [CL[k], 'cream', 'green'][k], NL)); }
    return {w: 1, h: 1, solids: s}; };

  /* =================== the bathhouse =================== */
  // the great tub (2x2): a copper bath on a tiled dais, a step up to it, hot water steaming, a stool and towels by it
  MODELS.hx_bathtub = () => { const s = [box(.1, .1, 0, 1.9, 1.9, 2, 'hx_tilebath'), box(.6, 1.9, 0, 1.4, 2, 1, 'hx_tilebath', NL)];
    s.push(cyl(1, .95, .7, 2, 6.6, 'hx_copper'), cyl(1, .95, .74, 6.6, 7.4, 'hx_copper', {cut: [cyl(1, .95, .64, 5, 9, 'hx_copper')]}), cyl(1, .95, .64, 6, 6.9, 'hx_hotwater', NL));
    for (const a of [0, 1.57, 3.14, 4.71]) s.push(sph(1 + Math.cos(a)*.6, .95 + Math.sin(a)*.6, 2.2, .9, 'brass', NN));
    for (let k = 0; k < 3; k++) s.push(sph(.7 + k*.3, .95, 7 + k*1.5, 1.2 - k*.2, 'hx_linen', NN));
    s.push(box(1.6, 1.5, 2, 1.85, 1.8, 3.4, 'oak'), box(1.62, 1.52, 3.4, 1.84, 1.78, 4.6, 'hx_linen', NL), box(.15, 1.5, 2, .45, 1.85, 2.8, 'oak', NL));
    return {w: 2, h: 2, solids: s}; };
  // the plunge pool (3x2): sunk in the floor, a rim of dressed stone, steps down at one end, the water clear and blue
  MODELS.hx_plungepool = () => { const s = [box(0, 0, 0, 3, 2, 1.8, 'marble', {cut: [box(.25, .25, -1, 2.75, 1.75, 3, 'marble')]}), box(.25, .25, 0, 2.75, 1.75, .8, 'hx_tilebath', NL), box(.25, .25, .8, 2.75, 1.75, 1.2, 'water', NN)];
    for (let k = 0; k < 2; k++) s.push(box(.25 + k*.22, .3, 0, .47 + k*.22, 1.7, 1.6 - k*.6, 'marble', NL));
    for (const [x, y] of [[.12, .12], [2.88, .12], [.12, 1.88], [2.88, 1.88]]) s.push(cyl(x, y, .09, 1.8, 3, 'pale', NL));
    return {w: 3, h: 2, solids: s}; };
  // the bath stove: an iron stove heaped with stones, a pail and ladle to throw water on them
  MODELS.hx_bathstove = (lk, sd) => { const s = [box(.15, .15, 0, .85, .85, 7, 'iron'), box(.38, .84, 1.4, .62, .88, 4, 'ember', NN), cyl(.5, .5, .05, 7, 30, 'iron')];
    heap(s, .2, .2, .8, .8, 3, 'rstone', sd, 9, 7);
    s.push(cyl(.15, .85, .1, 0, 2.4, 'oak'), rod([.15, .85, 2], [.3, .95, 5], .3, 'oak', NL)); return {w: 1, h: 1, solids: s}; };
  // the towel rail: a stand of laths with towels and robes, a basket of sponges under it
  MODELS.hx_towelrail = (lk) => { const s = []; for (const x of [.12, .88]) s.push(box(x - .04, .4, 0, x + .04, .6, 16, 'wood'), box(x - .06, .3, 0, x + .06, .7, .8, 'wood', NL));
    for (const z of [10, 15]) s.push(rod([.12, .5, z], [.88, .5, z], .4, 'wood', NL));
    s.push(box(.2, .46, 9, .5, .54, 15.4, 'hx_linen'), box(.55, .47, 6, .82, .53, 10.4, lk & 1 ? 'teal' : 'cream'), cyl(.5, .5, .16, 0, 2, 'osier'));
    return {w: 1, h: 1, solids: s}; };
  // the bath bench (2x1): slatted cedar on stone feet, a towel folded on it
  MODELS.hx_bathbench = () => { const s = []; for (const x of [.15, 1.85]) s.push(box(x - .1, .3, 0, x + .1, .7, 5.4, 'marble'));
    for (let k = 0; k < 4; k++) s.push(box(.06, .3 + k*.1, 5.4, 1.94, .38 + k*.1, 6.6, 'newwood', k ? NL : {})); s.push(box(1.4, .34, 6.6, 1.8, .66, 7.4, 'hx_linen', NL));
    return {w: 2, h: 1, solids: s, dims: {seat: 6.6}}; };

  /* =================== the infirmary, the chapel =================== */
  // the apothecary's table (2x1): mortar and pestle, jars, a scale, a book of simples, herbs drying from its edge
  MODELS.hx_herbtable = (lk, sd) => { const s = []; table(s, .05, .15, 1.95, .85, 11, 'oak');
    s.push(cyl(.4, .5, .14, 11, 12.6, 'marble', {cut: [cyl(.4, .5, .1, 12, 14, 'marble')]}), rod([.4, .5, 12], [.5, .6, 15], .5, 'marble', NL));
    for (let k = 0; k < 5; k++) jar(s, .8 + k*.2, .3 + .3*(k & 1), 11, .06, 1.6 + hh(sd, k, 1), k % 2 ? 'green' : 'clay');
    s.push(box(1.6, .5, 11, 1.7, .6, 14, 'brass'), rod([1.45, .55, 14], [1.85, .55, 14], .2, 'brass', NN), cyl(1.45, .55, .07, 12, 12.2, 'brass', NN), cyl(1.85, .55, .07, 12.6, 12.8, 'brass', NN));
    s.push(box(.7, .55, 11, 1.1, .8, 11.6, 'green', NL)); for (let k = 0; k < 4; k++) s.push(ell(.3 + k*.45, .82, 9, .08, .04, 1.6, 'hx_herb', NN));
    return {w: 2, h: 1, solids: s}; };
  // the still: a copper alembic over a small furnace, the pipe into a cooling tub, a flask catching the drops
  MODELS.hx_still = () => { const s = [box(.1, .2, 0, .55, .8, 5, 'brick'), box(.25, .78, 1, .4, .82, 3, 'ember', NN), ell(.33, .5, 8, .2, .2, 3.6, 'hx_copper'), cone(.33, .5, .1, .04, 11, 14, 'hx_copper', NL)];
    s.push(rod([.33, .5, 13.6], [.75, .5, 9], .5, 'hx_copper'), cyl(.75, .5, .16, 0, 8, 'oak'), cyl(.75, .5, .17, 6, 6.8, 'iron', NL), cyl(.8, .8, .07, 0, 2, 'lampglass', NL));
    return {w: 1, h: 1, solids: s}; };
  // the medicine chest: a cabinet of little drawers, labelled, its top with bandages and a basin
  MODELS.hx_medchest = () => { const s = [box(.1, .2, 0, .9, .7, 14, 'oak'), box(.06, .16, 14, .94, .74, 15, 'oak')];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) s.push(box(.14 + i*.19, .7, .8 + j*2.6, .3 + i*.19, .72, 3 + j*2.6, 'oak', NL), box(.19 + i*.19, .72, 2.2 + j*2.6, .25 + i*.19, .73, 2.6 + j*2.6, 'cream', NN));
    s.push(cyl(.35, .45, .16, 15, 16, 'hx_pewter'), cyl(.7, .45, .08, 15, 16.6, 'hx_linen'), cyl(.7, .45, .06, 16.6, 17.4, 'hx_linen', NL));
    return {w: 1, h: 1, solids: s}; };
  // a reliquary: a gilt casket on a draped stand, a candle either side
  MODELS.hx_reliquary = () => { const s = [box(.2, .2, 0, .8, .8, 10, 'crimson'), box(.18, .18, 10, .82, .82, 10.6, 'gold', NL)];
    s.push(box(.3, .35, 10.6, .7, .65, 13, 'gold'), gable(.28, .33, .72, .67, 13, 15, 'x', 'gold'), sph(.5, .5, 15.4, .6, 'glint', NN), sph(.4, .66, 11.8, .4, 'crimson', NN), sph(.6, .66, 11.8, .4, 'navy', NN));
    stick(s, .14, .5, 10); stick(s, .86, .5, 10); return {w: 1, h: 1, solids: s}; };
  // the votive stand (2x1): an iron frame in steps set thick with candles, a box for alms below
  MODELS.hx_votives = (lk, sd) => { const s = []; for (const x of [.08, 1.92]) s.push(box(x - .04, .2, 0, x + .04, .8, 11, 'iron'));
    for (let r = 0; r < 3; r++){ const y = .28 + r*.2, z = 10 - r*2.6; s.push(box(.06, y - .08, z - .6, 1.94, y + .08, z, 'iron')); for (let k = 0; k < 9; k++) if (hh(sd, r, k) < .8) candle(s, .16 + k*.21, y, z, 1 + 1.6*hh(sd, k, r)); }
    s.push(box(.8, .6, 0, 1.2, .9, 3, 'oak'), box(.95, .6, 3, 1.05, .9, 3.1, 'black', NN)); return {w: 2, h: 1, solids: s}; };
  // a prayer rail (2x1): a kneeling step, a rail cushioned in red, a candle at each end
  MODELS.hx_prayerrail = () => { const s = [box(.04, .55, 0, 1.96, .95, 1.6, 'oak'), box(.08, .58, 1.6, 1.92, .92, 2.2, 'crimson', NL)];
    for (const x of [.12, 1.88]) s.push(box(x - .05, .15, 0, x + .05, .3, 8, 'oak'), cyl(x, .22, .06, 8, 8.4, 'gold', NL)); s.push(box(.06, .12, 8, 1.94, .34, 9, 'oak'), box(.1, .14, 9, 1.9, .32, 9.4, 'crimson', NL));
    candle(s, .12, .22, 8.4); candle(s, 1.88, .22, 8.4); return {w: 2, h: 1, solids: s}; };
  // a font: an octagonal bowl of stone on a shaft, its water, a carved cover hung over it
  MODELS.hx_font = () => ({w: 1, h: 1, solids: [prismN(.5, .5, .4, 0, 1.4, 'marble', 8), prismN(.5, .5, .16, 1.4, 8, 'marble', 8), prismN(.5, .5, .4, 8, 12, 'marble', 8, {cut: [prismN(.5, .5, .32, 10, 14, 'marble', 8)]}), prismN(.5, .5, .32, 10, 11, 'water', 8, NL),
    rod([.5, .5, 12], [.5, .5, 22], .3, 'iron', NL), cone(.5, .5, .2, .02, 16, 21, 'oak'), sph(.5, .5, 21.4, .6, 'gold', NL)]});

  /* =================== the forge and the armoury =================== */
  // the armourer's bench (2x1): a heavy bench with a stake set in it, a helm being dressed on the stake, hammers in their
  // rack, a leather apron hung on its end
  MODELS.hx_armourer = () => { const s = []; table(s, .05, .2, 1.95, .8, 11, 'oak'); s.push(box(.1, .25, 0, 1.9, .75, 2, 'oak', NL));
    s.push(cyl(.55, .5, .06, 11, 14, 'iron'), ell(.55, .5, 15.4, .17, .18, 2.4, 'steel'), box(.42, .62, 14, .68, .66, 15.6, 'steel', NL));
    for (let k = 0; k < 4; k++){ const x = 1.1 + k*.18; s.push(rod([x, .3, 11], [x, .3, 14], .3, 'oak', NL), box(x - .04, .26, 14, x + .04, .34, 15, 'iron', NN)); }
    s.push(box(1.9, .35, 4, 1.96, .65, 11, 'leather', NL), box(.95, .55, 11, 1.25, .75, 11.4, 'steel', NL)); return {w: 2, h: 1, solids: s}; };
  // the tool wall (2x1): a board of the smith's tongs, hammers, files and swages, a bench below with a vice
  MODELS.hx_toolwall = (lk, sd) => { const s = [box(.04, .02, 0, 1.96, .14, 24, 'oak'), box(.06, .14, 9, 1.94, .7, 10.4, 'oak'), box(.1, .2, 0, .2, .66, 9, 'oak', NL), box(1.8, .2, 0, 1.9, .66, 9, 'oak', NL)];
    for (let k = 0; k < 9; k++){ const x = .2 + k*.2, L = 4 + 3*hh(sd, k, 1); s.push(rod([x, .16, 21], [x, .16, 21 - L], .35, 'iron', NN), box(x - .05, .14, 21 - L - 1.2, x + .05, .18, 21 - L, k % 3 ? 'iron' : 'oak', NN)); }
    s.push(box(1.5, .4, 10.4, 1.7, .66, 12.4, 'iron'), rod([1.6, .66, 12], [1.6, .8, 12], .4, 'iron', NN)); return {w: 2, h: 1, solids: s}; };
  // the sword rack (2x1): blades stood upright in a slotted stand, their hilts up
  MODELS.hx_swordrack = () => { const s = [box(.05, .3, 0, 1.95, .7, 3, 'oak'), box(.05, .4, 10, 1.95, .6, 11, 'oak')]; for (const x of [.08, 1.92]) s.push(box(x - .04, .4, 0, x + .04, .6, 12, 'oak'));
    for (let k = 0; k < 8; k++){ const x = .2 + k*.22; s.push(box(x - .025, .49, 1, x + .025, .51, 14, 'steel', NL), box(x - .1, .47, 14, x + .1, .53, 14.5, 'brass', NN), rod([x, .5, 14.5], [x, .5, 16.4], .4, 'leather', NN), sph(x, .5, 16.8, .45, 'brass', NN)); }
    return {w: 2, h: 1, solids: s}; };
  // a mail shirt on its stand, the coif over the head-block, a gambeson folded at its foot
  MODELS.hx_mailstand = () => { const s = [box(.3, .3, 0, .7, .7, 1, 'oak'), cyl(.5, .5, .04, 1, 18, 'oak'), rod([.2, .5, 17], [.8, .5, 17], .5, 'oak', NL)];
    s.push(cone(.5, .5, .26, .2, 7, 17.6, 'steel'), ell(.5, .5, 19.6, .12, .12, 2.2, 'steel'), rod([.24, .5, 17], [.18, .5, 11], 1.5, 'steel', NL), rod([.76, .5, 17], [.82, .5, 11], 1.5, 'steel', NL));
    s.push(box(.2, .62, 1, .8, .9, 2.4, 'cream', NL)); return {w: 1, h: 1, solids: s}; };
  // the arrow bins (2x1): sheaves of arrows in open crates, fletchings up, a bundle of bow staves leant by them
  MODELS.hx_arrowbins = (lk, sd) => { const s = [];
    for (const x0 of [.05, 1.05]){ s.push(box(x0, .2, 0, x0 + .9, .8, 5, 'wood', {cut: [box(x0 + .06, .26, 1, x0 + .84, .74, 6, 'wood')]}));
      for (let k = 0; k < 14; k++){ const x = x0 + .12 + .66*hh(sd, k, x0*7), y = .3 + .4*hh(sd, k, 3); s.push(rod([x, y, 1], [x + .02, y, 9.4], .2, 'wood', NN), box(x - .02, y - .005, 8, x + .02, y + .005, 9.4, k % 3 ? 'cream' : 'crimson', NN)); } }
    s.push(rod([1.92, .9, 0], [1.98, .15, 20], .7, 'newwood'), rod([1.86, .9, 0], [1.92, .2, 19], .7, 'newwood', NL)); return {w: 2, h: 1, solids: s}; };
  // a bow rack: strung bows upright on their pegs, quivers hung either side
  MODELS.hx_bowrack = () => { const s = [box(.06, .1, 0, .94, .26, 22, 'oak', {cut: [box(.12, .05, 2, .88, .3, 20, 'oak')]})];
    for (let k = 0; k < 3; k++){ const x = .25 + k*.25; for (let j = 0; j < 6; j++){ const z0 = 2 + j*3, z1 = z0 + 3; s.push(rod([x + Math.sin(j/6*Math.PI)*.12, .3, z0], [x + Math.sin((j + 1)/6*Math.PI)*.12, .3, z1], .45, 'wood', NN)); }
      s.push(rod([x, .3, 2], [x, .3, 20], .1, 'cream', NN)); }
    s.push(cyl(.86, .5, .08, 8, 16, 'leather'), cyl(.14, .5, .08, 6, 14, 'leather')); return {w: 1, h: 1, solids: s}; };

  /* =================== the treasury, the counting house, the trophies =================== */
  // the coffers (2x1): iron-bound chests in a pile, one open with its gold, a padlock on another
  MODELS.hx_coffers = (lk, sd) => { const s = [];
    for (const [x0, y0, z, w, d, h, m] of [[.05, .15, 0, .8, .7, 5, 'oak'], [.95, .1, 0, 1, .8, 6, 'russet'], [.15, .2, 5, .6, .55, 4, 'oak']]){ s.push(box(x0, y0, z, x0 + w, y0 + d, z + h, m)); for (const t of [.15, .85]) s.push(box(x0 + w*t - .03, y0 - .01, z, x0 + w*t + .03, y0 + d + .01, z + h + .3, 'iron', NL)); }
    s.push(box(1.0, .14, 6, 1.9, .86, 6.8, 'hoardgold', NL), obox([1.45, .1, 8.5], [1, 0, 0], [0, .3, .95], [0, -.95, .3], .5*K, .03*K, 2.6, 'russet', NL)); for (let k = 0; k < 6; k++) s.push(sph(1.1 + .7*hh(sd, k, 1), .2 + .6*hh(sd, k, 2), 7, .55, 'glint', NN));
    s.push(box(.4, .86, 2, .5, .88, 3.2, 'iron', NN)); return {w: 2, h: 1, solids: s}; };
  // the counting table (2x1): a green baize board, a scale, stacks of coin, the ledger and a candle, a stool before it
  MODELS.hx_countingtable = (lk, sd) => { const s = []; table(s, .05, .1, 1.95, .7, 11, 'oak', 'green');
    for (let k = 0; k < 6; k++){ const n = 2 + Math.floor(hh(sd, k, 1)*4); s.push(cyl(.25 + k*.12, .3 + (k & 1)*.15, .05, 11, 11 + n*.35, k % 3 ? 'gold' : 'steel', NL)); }
    s.push(box(1.2, .25, 11, 1.7, .6, 11.6, 'leather', NL), box(1.22, .27, 11.6, 1.68, .58, 11.8, 'hx_paper', NN), box(1.0, .4, 11, 1.06, .46, 14.6, 'brass', NL), rod([.8, .43, 14.6], [1.26, .43, 14.6], .2, 'brass', NN));
    stick(s, 1.85, .2, 11); stoolAt(s, 1, .88, 6.4); return {w: 2, h: 1, solids: s}; };
  // a great beast's skull (2x2) on a low stone dais: the jaw agape, its horns sweeping back, a brass plate
  MODELS.hx_beastskull = () => { const s = [box(.05, .05, 0, 1.95, 1.95, 2.2, 'marble'), box(0, 0, 0, 2, 2, .8, 'pale', NL)];
    s.push(ell(1, .9, 7.6, .52, .44, 5.4, 'pale'), ell(1, 1.48, 5.6, .26, .34, 3.2, 'pale'), ell(1, 1.4, 3.2, .22, .3, 1.2, 'pale', NL), sph(.78, 1.26, 7.8, 1.3, 'black', NN), sph(1.22, 1.26, 7.8, 1.3, 'black', NN));
    for (let k = 0; k < 5; k++) s.push(cone(.84 + k*.08, 1.68, .025, .005, 3.4, 5.2, 'cream', NN));
    for (const d of [-1, 1]) s.push(rod([1 + d*.38, .86, 10.6], [1 + d*.78, .5, 14], 2.2, 'cream'), rod([1 + d*.78, .5, 14], [1 + d*.86, .2, 18.6], 1.4, 'cream'), rod([1 + d*.86, .2, 18.6], [1 + d*.7, .14, 21], .7, 'cream', NL));
    s.push(box(.8, 1.95, .6, 1.2, 1.97, 1.6, 'brass', NN)); return {w: 2, h: 2, solids: s}; };
  // a trophy case (2x1): a glazed cabinet on turned legs, spoils of the Company's runs on its velvet
  MODELS.hx_trophycase = () => { const s = []; legs(s, .1, .2, 1.9, .8, 6, 'oak', .05); s.push(box(.06, .16, 6, 1.94, .84, 7, 'oak'), box(.1, .2, 7, 1.9, .8, 7.6, 'crimson', NL));
    s.push(box(.06, .16, 15.4, 1.94, .84, 16.4, 'oak')); for (const [x, y] of [[.08, .18], [1.92, .18], [.08, .82], [1.92, .82]]) s.push(box(x - .02, y - .02, 7, x + .02, y + .02, 15.4, 'oak', NL));
    s.push(ell(.45, .5, 8.6, .16, .1, 1, 'gold'), rod([.8, .4, 7.8], [1.3, .6, 7.8], .6, 'steel', NL), sph(1.6, .5, 8.6, 1, 'glint'), cone(1.0, .5, .08, .02, 7.6, 11, 'cream', NL), sph(.4, .5, 9.6, .5, 'crimson', NN));
    return {w: 2, h: 1, solids: s}; };
  // a horn stand: a great pair of antlers on a carved post, a hunting horn slung from it
  MODELS.hx_hornstand = () => { const s = [prismN(.5, .5, .3, 0, 1.2, 'oak', 6), cyl(.5, .5, .08, 1.2, 16, 'oak'), ell(.5, .5, 17, .14, .1, 1.6, 'oak')];
    for (const d of [-1, 1]){ s.push(rod([.5, .5, 18], [.5 + d*.3, .45, 24], .7, 'pale'), rod([.5 + d*.3, .45, 24], [.5 + d*.44, .4, 29], .5, 'pale', NL)); for (const t of [.3, .6]) s.push(rod([.5 + d*.3*t*1.6, .45, 18 + 6*t*1.6], [.5 + d*.3*t*1.6, .62, 20 + 6*t*1.6], .35, 'pale', NN)); }
    s.push(rod([.4, .6, 13], [.66, .62, 10], 1, 'cream', NL), cone(.68, .62, .02, .08, 9, 11, 'brass', NN)); return {w: 1, h: 1, solids: s}; };

  /* =================== the estate: the stables, the yard, the grounds =================== */
  // the saddle rack (2x1): saddles astride their rails, stirrups hung, a blanket over one
  MODELS.hx_saddlerack = (lk) => { const s = []; for (const x of [.1, 1, 1.9]) s.push(box(x - .05, .4, 0, x + .05, .6, 13, 'oak'));
    for (const z of [6, 12]) s.push(box(.05, .45, z - .8, 1.95, .55, z, 'oak', NL));
    for (const [x, z, m] of [[.55, 6, 'leather'], [1.45, 6, 'russet'], [.55, 12, 'russet'], [1.45, 12, 'leather']]){ s.push(ell(x, .5, z + .6, .3, .26, 1.8, m), ell(x - .2, .5, z + 1.8, .07, .16, 1, m, NL), box(x - .02, .2, z - 4, x + .02, .24, z, 'iron', NN)); }
    if (lk & 1) s.push(box(1.2, .24, 9, 1.7, .76, 12.6, 'navy', NL)); return {w: 2, h: 1, solids: s}; };
  // the tack chest: a chest of oiled leather and brass, a brush and a curry comb on its lid
  MODELS.hx_tackchest = () => { const s = [box(.1, .25, 0, .9, .75, 7, 'russet'), gable(.08, .23, .92, .77, 7, 8, 'x', 'leather')]; for (const x of [.2, .8]) s.push(box(x - .03, .24, 0, x + .03, .76, 7.6, 'brass', NL));
    s.push(box(.25, .4, 7.8, .45, .6, 8.6, 'oak', NL), box(.55, .35, 7.8, .75, .55, 8.4, 'iron', NL)); return {w: 1, h: 1, solids: s}; };
  // the woodshed (3x1): an open lean-to on posts, cordwood stacked to its eaves, a chopping block and axe before it
  MODELS.hx_woodshed = (lk, sd) => { const s = [];
    for (const x of [.08, 1.5, 2.92]) s.push(box(x - .06, .06, 0, x + .06, .18, 24, 'oak'), box(x - .06, .78, 0, x + .06, .9, 18, 'oak'));
    s.push(pent(-.05, -.02, 3.05, 1.0, 25, 18, 'y', 'shingle'));
    logpile(s, .15, 2.85, .1, .7, 7, sd); s.push(cyl(2.6, .93, .2, 0, 4, 'wood'), rod([2.6, .93, 4.4], [2.4, .98, 7], .4, 'oak', NL), box(2.55, .9, 3.6, 2.65, .97, 4.6, 'steel', NN));
    return {w: 3, h: 1, solids: s}; };
  // the well house (2x2): a round well of rough stone under a shingled roof on posts, the windlass and its bucket
  MODELS.hx_wellhouse = () => { const s = [cyl(1, 1, .6, 0, 7, 'rstone', {cut: [cyl(1, 1, .44, 1, 10, 'rstone')]}), cyl(1, 1, .44, 1, 2, 'dwater', NL), cyl(1, 1, .64, 6.6, 7.6, 'pale', NL)];
    for (const [x, y] of [[.35, .5], [1.65, .5], [.35, 1.5], [1.65, 1.5]]) s.push(box(x - .05, y - .05, 7, x + .05, y + .05, 22, 'oak'));
    s.push(gable(.1, .2, 1.9, 1.8, 21, 30, 'x', 'shingle'), rod([.3, 1, 15], [1.7, 1, 15], 1.4, 'oak'), rod([1.7, 1, 15], [1.85, 1, 12], .4, 'iron', NL), rod([1, 1, 15], [1, 1, 10], .15, 'rope', NN), cyl(1, 1, .14, 8, 10, 'oak'));
    return {w: 2, h: 2, solids: s}; };
  // a mounting block: stone steps up for a rider, worn in the middle, a ring for the rein
  MODELS.hx_mountblock = () => { const s = [box(.08, .15, 0, .92, .85, 3.2, 'rstone'), box(.12, .15, 3.2, .88, .5, 6.4, 'rstone'), box(.08, .48, 3, .92, .52, 3.4, 'rstone', NL)];
    s.push(ell(.5, .7, 3.2, .2, .1, .3, 'stone', NN), cyl(.92, .32, .06, 4, 4.4, 'iron', NN)); return {w: 1, h: 1, solids: s}; };
  // the pump and trough (2x1): an iron pump on its post over a long stone trough, a pail on the lip
  MODELS.hx_pumptrough = () => { const s = [box(.3, .2, 0, 1.95, .8, 6, 'stone', {cut: [box(.4, .3, 1.5, 1.85, .7, 8, 'stone')]}), box(.4, .3, 1.5, 1.85, .7, 5, 'water', NL)];
    s.push(box(.06, .35, 0, .3, .65, 14, 'oak'), cyl(.18, .5, .1, 14, 17, 'iron'), rod([.18, .5, 13], [.5, .5, 10], .6, 'iron', NL), rod([.18, .5, 17], [.0, .5, 20], .5, 'iron', NL), cyl(1.6, .5, .15, 6, 8.4, 'oak'));
    return {w: 2, h: 1, solids: s}; };
  // the bee skeps (2x1): straw skeps on a covered bench, a veil hung on the post
  MODELS.hx_skeps = () => { const s = []; for (const x of [.1, 1.9]) s.push(box(x - .05, .3, 0, x + .05, .7, 15, 'oak')); s.push(box(.05, .25, 5, 1.95, .75, 6, 'oak'), box(.02, .3, 15, 1.98, .7, 15.8, 'oak'));
    for (const x of [.4, 1, 1.6]){ s.push(cone(x, .5, .24, .05, 6, 12, 'straw')); for (let k = 0; k < 4; k++) s.push(cyl(x, .5, .24 - k*.045, 6.5 + k*1.4, 6.9 + k*1.4, 'hay', NN)); s.push(box(x - .04, .73, 6, x + .04, .75, 6.6, 'black', NN)); }
    s.push(box(1.88, .72, 8, 1.98, .76, 14, 'hx_linen', NL)); return {w: 2, h: 1, solids: s}; };
  // the garden seat (2x1): a carved oak seat with a slatted back and arms
  MODELS.hx_gardenseat = (lk) => { const s = [];
    for (const x of [.1, 1.82]) s.push(box(x, .3, 0, x + .08, .4, 6, 'oak'), box(x, .12, 0, x + .08, .2, 16, 'oak'), box(x, .12, 9, x + .08, .7, 10, 'oak', NL), box(x, .62, 6, x + .08, .7, 9, 'oak', NL));
    for (let k = 0; k < 4; k++) s.push(box(.12, .14 + k*.14, 6, 1.88, .26 + k*.14, 7, 'oak', k ? NL : {}));
    for (let k = 0; k < 3; k++) s.push(box(.18, .12, 8.4 + k*2.4, 1.82, .16, 9.6 + k*2.4, 'oak', NL)); s.push(ell(1, .14, 16, .8, .04, 1.4, 'oak'));
    if (lk & 1) s.push(box(.3, .2, 7, .9, .62, 7.8, 'crimson', NL));
    return {w: 2, h: 1, solids: s, dims: {seat: 7}}; };

  /* =================== the lodge, the guest rooms, the quarters =================== */
  // travelling trunks: a domed trunk on a flat one, a hatbox, straps
  MODELS.hx_trunks = (lk) => { const s = [box(.1, .2, 0, .9, .8, 5, lk & 1 ? 'navy' : 'leather'), box(.16, .26, 5, .84, .74, 8, 'russet'), gable(.16, .26, .84, .74, 8, 9.6, 'x', 'russet')];
    for (const x of [.3, .7]) s.push(box(x - .03, .19, 0, x + .03, .81, 5.2, 'brass', NL), box(x - .03, .25, 5, x + .03, .75, 9.4, 'leather', NL)); s.push(cyl(.75, .4, .12, 9.4, 11, 'cream'));
    return {w: 1, h: 1, solids: s}; };
  // a wash stand with its basin and ewer, a towel on its rail, a glass over it
  MODELS.hx_washbasin = () => { const s = [box(.15, .25, 0, .85, .75, 10, 'oak', {cut: [box(.2, .3, 1, .8, .8, 7, 'oak')]}), box(.12, .22, 10, .88, .78, 11, 'marble')];
    s.push(cyl(.45, .5, .2, 11, 12.4, 'hx_linen'), cyl(.7, .4, .07, 11, 13.6, 'hx_linen'), rod([.7, .4, 13.6], [.78, .4, 14.4], .3, 'hx_linen', NN), box(.25, .2, 11, .75, .26, 20, 'oak'), box(.3, .26, 12, .7, .27, 19, 'lampglass', NN));
    s.push(box(.12, .76, 6, .88, .8, 9.4, 'hx_linen', NL)); return {w: 1, h: 1, solids: s}; };
  // a writing desk (2x1): a bureau with its fall front down, pigeonholes, a quill and letters, a candle
  MODELS.hx_bureau = () => { const s = [box(.08, .15, 0, 1.92, .7, 10, 'oak'), box(.08, .15, 10, 1.92, .5, 18, 'oak'), box(.04, .12, 18, 1.96, .54, 19, 'oak')];
    for (let k = 0; k < 3; k++) s.push(box(.14, .7, 1 + k*3, 1.86, .72, 3.6 + k*3, 'oak', NL), sph(1, .73, 2.3 + k*3, .35, 'brass', NN));
    s.push(box(.12, .5, 10, 1.88, .95, 10.6, 'oak'), box(.4, .55, 10.6, .9, .9, 10.8, 'hx_paper', NN)); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) s.push(box(.16 + i*.28, .48, 11 + j*3.2, .4 + i*.28, .5, 13.6 + j*3.2, 'dark', NN));
    s.push(cyl(1.3, .7, .05, 10.6, 11.2, 'black', NN), rod([1.3, .7, 11.2], [1.4, .68, 13.6], .15, 'cream', NN)); stick(s, 1.7, .75, 10.6);
    return {w: 2, h: 1, solids: s}; };
  // a chest of drawers: four drawers, brass handles, a jug and a little casket on top
  MODELS.hx_drawers = () => { const s = [box(.1, .25, 0, .9, .75, 13, 'oak'), box(.06, .22, 13, .94, .78, 14, 'oak')];
    for (let k = 0; k < 4; k++){ s.push(box(.14, .75, .8 + k*3, .86, .77, 3.4 + k*3, 'oak', NL)); for (const x of [.3, .7]) s.push(box(x - .05, .77, 1.9 + k*3, x + .05, .78, 2.3 + k*3, 'brass', NN)); }
    s.push(cyl(.3, .5, .08, 14, 16, 'cream'), box(.55, .4, 14, .8, .6, 15.4, 'gold')); return {w: 1, h: 1, solids: s}; };

  /* =================== the other guilds' own (their cloth 'red' and 'gold') =================== */
  // a rival's high seat (2x1): a canopied chair of state on a step, its cloth of estate in the guild's colours
  MODELS.hx_rivalthrone = () => { const s = [box(0, .1, 0, 2, 1, 1.6, 'oak'), box(.05, .15, 1.6, 1.95, .95, 2, A, NL)];
    s.push(box(.6, .3, 2, 1.4, .8, 7.4, 'oak'), box(.62, .32, 7.4, 1.38, .78, 8.4, A, NL), box(.6, .1, 2, 1.4, .3, 22, 'oak'), box(.66, .29, 9, 1.34, .31, 20, A, NL), sph(1, .2, 23, 1.2, G));
    for (const x of [.55, 1.45]) s.push(box(x - .06, .3, 7.6, x + .06, .8, 11, 'oak'), sph(x, .76, 11.6, .7, G, NL));
    for (const x of [.08, 1.92]) s.push(box(x - .05, .1, 0, x + .05, .2, 32, G));
    s.push(box(0, 0, 30, 2, .9, 32, A), box(.02, .02, 2, 1.98, .08, 30, A), box(0, .86, 28.4, 2, .92, 30, G, NL));
    return {w: 2, h: 1, solids: s, dims: {seat: 8.4}}; };
  // a rival's livery chest: a coffer painted in its colours, its arms on the front
  MODELS.hx_liverychest = () => { const s = [box(.1, .2, 0, .9, .8, 6, A), gable(.08, .18, .92, .82, 6, 8, 'x', A)]; for (const x of [.15, .85]) s.push(box(x - .03, .19, 0, x + .03, .81, 7.4, G, NL));
    s.push(box(.4, .8, 2, .6, .82, 4.4, G, NN)); return {w: 1, h: 1, solids: s}; };
  // a rival's banner stand: its colours swallow-tailed from a crossbar, on a stone foot
  MODELS.hx_rivalbanner = () => { const s = [box(.3, .3, 0, .7, .7, 1.6, 'stone'), cyl(.5, .5, .05, 1.6, 36, 'oak'), sph(.5, .5, 36.8, 1, G), rod([.15, .5, 34], [.85, .5, 34], .45, G, NL)];
    s.push(box(.17, .48, 18, .83, .52, 34, A), wedge(.33, .5, .17, 1.2, 1.94, 14, 18, A, NL), wedge(.67, .5, .17, 1.2, 1.94, 14, 18, A, NL), box(.17, .52, 22, .83, .53, 24, G, NN), box(.4, .52, 26, .6, .53, 31, G, NN));
    return {w: 1, h: 1, solids: s}; };
  // a rival's dais (3x2): a carpeted dais up a step, a long table of state on it under its colours, its plate on it, a
  // standard at each end
  MODELS.hx_rivaldais = () => { const s = [box(0, 0, 0, 3, 2, 1.4, 'oak'), box(.1, .05, 1.4, 2.9, 1.6, 2.8, 'oak'), box(.2, .1, 2.8, 2.8, 1.5, 3, A, NL)];
    const T = []; table(T, .4, .45, 2.6, 1.05, 11, 'oak', A); for (const q of T){ q.bb[2] += 3; q.bb[5] += 3; for (const p of q.pl) if (p[2]) p[3] += p[2]*3; } s.push(...T);
    for (let k = 0; k < 5; k++) plate(s, .6 + k*.45, .8, 14, .1, k % 2 ? G : 'hx_pewter'); s.push(cyl(1.5, .7, .07, 14, 16.6, G, NL));
    for (const x of [.15, 2.85]) s.push(cyl(x, .2, .04, 2.8, 32, 'oak'), box(x - .2, .18, 20, x + .2, .22, 31, A), box(x - .05, .22, 24, x + .05, .23, 28, G, NN), sph(x, .2, 32.6, .7, G, NL));
    return {w: 3, h: 2, solids: s}; };
  // a rival's weapon stand: a rack of polearms with its pennons, a shield of its arms leaning at its foot
  MODELS.hx_rivalarms = () => { const s = [box(.1, .3, 0, .9, .7, 2, 'oak'), box(.1, .4, 14, .9, .6, 15, 'oak')];
    for (let k = 0; k < 4; k++){ const x = .2 + k*.2; s.push(rod([x, .5, 0], [x, .5, 30], .45, 'oak', NL), cone(x, .5, .04, .005, 30, 33, 'steel', NL)); if (k % 2) s.push(box(x - .1, .5, 26, x, .52, 29, A, NN)); }
    s.push(ell(.5, .84, 5, .3, .04, 4.6, A), ell(.5, .86, 5, .1, .02, 4, G, NN)); return {w: 1, h: 1, solids: s}; };
  // a rival's hearth (2x1): a hearth with a painted hood in its colours, its fire on iron dogs
  MODELS.hx_rivalhearth = (lk, sd) => { const s = [box(0, .3, 0, 2, 1, 1, 'dark'), box(0, 0, 0, 2, .38, 14, 'stone')];
    for (const [a, b] of [[0, .4], [1.6, 2]]) s.push(box(a, .3, 0, b, .7, 13, 'stone')); s.push(box(.4, .3, 1, 1.6, .4, 12, 'soot', NL));
    s.push(box(-.04, .26, 13, 2.04, .8, 15, 'pale'), pent(0, 0, 2, .78, 34, 15, 'y', A), box(.75, .6, 17, 1.25, .7, 24, G, NL)); firedogs(s, .7, .4, .75, 1); firedogs(s, 1.3, .4, .75, 1);
    s.push(rod([.6, .6, 2.6], [1.4, .55, 2.8], 1.3, 'bark')); flames(s, .55, 1.45, .55, 2, 9, sd);
    return {w: 2, h: 1, solids: s}; };
  // the board of quests (2x1): a notice board on posts under a little roof, pinned with bills
  MODELS.hx_questboard = (lk, sd) => { const s = []; for (const x of [.1, 1.9]) s.push(box(x - .06, .44, 0, x + .06, .56, 24, 'oak'));
    s.push(box(.1, .46, 9, 1.9, .54, 22, 'wood'), gable(-.05, .3, 2.05, .7, 23, 27, 'x', 'shingle'));
    for (let k = 0; k < 9; k++){ const x = .2 + 1.4*hh(sd, k, 1), z = 10 + 10*hh(sd, k, 2); s.push(box(x, .54, z, x + .22, .55, z + 2.8, k % 4 ? 'hx_paper' : 'ochre', NN), sph(x + .11, .56, z + 2.6, .3, 'crimson', NN)); }
    return {w: 2, h: 1, solids: s}; };

  /* =================== the second wave (15 Dec): the rest of the Quarter's rooms, the yards and the green =================== */
  Object.assign(MAT, {
    hx_wicker: {r: R5('#e0c48c', '#c6a46a', '#a6844e', '#806238', '#584226'), tex: 'straw'},
    hx_cheese: {r: R5('#fff0a8', '#f6d870', '#dcb44a', '#b08a30', '#7a5e1e')},
    hx_dough: {r: R5('#fff6e2', '#f2e4c4', '#dcc8a0', '#b8a07a', '#8a7658')},
    hx_bone: {r: R5('#f8f0dc', '#e6dabe', '#ccbc98', '#a69472', '#786a50')},
    hx_wyrm: {r: R5('#a6c48a', '#84a46a', '#628250', '#46603a', '#2c4026'), tex: 'rough'},     // a drake's scaled hide
    hx_rose: {r: R5('#ffc4d0', '#f28aa2', '#d0587a', '#a03a5a', '#6a2440')},
    hx_pig: {r: R5('#fcd8cc', '#f0b8a8', '#d49484', '#aa7062', '#7a4c42')},
    hx_sand: {r: R5('#f4e4b8', '#e2cc96', '#c8ae74', '#a48a56', '#76623c'), tex: 'soil'},
    hx_dung: {r: R5('#a08a5c', '#806a42', '#62502e', '#483a20', '#2e2414'), tex: 'soil'},
    hx_sawdust: {r: R5('#fcecc4', '#ecd6a2', '#d4b97e', '#ae955c', '#80703e'), tex: 'soil'}
  });
  const disc = (s, x, y, z, r, ax, th, m, o) => { const d = th/2; s.push(rod(ax === 'x' ? [x - d, y, z] : [x, y - d, z], ax === 'x' ? [x + d, y, z] : [x, y + d, z], r, m, o)); };      // a wheel or a dial stood on edge
  const arcRods = (s, cx, cz, y, ru, rz, a0, a1, n, r, m, o) => { for (let k = 0; k < n; k++){ const a = a0 + (a1 - a0)*k/n, b = a0 + (a1 - a0)*(k + 1)/n;
      s.push(rod([cx + Math.cos(a)*ru, y, cz + Math.sin(a)*rz], [cx + Math.cos(b)*ru, y, cz + Math.sin(b)*rz], r, m, o)); } };      // a curve in the x-z plane, as a run of short rods
  const lean = (s, x0, x1, yb, yt, zt, th, m, o) => { const dy = (yt - yb)*K, L = Math.hypot(dy, zt), v = [0, dy/L, zt/L], w = [0, zt/L, -dy/L];
    s.push(obox([(x0 + x1)/2, (yb + yt)/2, zt/2], [1, 0, 0], v, w, (x1 - x0)/2*K, L/2, th/2, m, o)); };      // a board stood leaning against the wall behind it
  const wheel = (s, x, y, z, r, m) => { disc(s, x, y, z, r, 'x', .06, m || 'oak'); disc(s, x, y, z, r*.3, 'x', .1, 'iron', NL); for (let k = 0; k < 6; k++){ const a = k*Math.PI/3; s.push(rod([x, y, z], [x, y + Math.cos(a)*r*.85/K, z + Math.sin(a)*r*.85], .3, m || 'oak', NN)); } };
  const hoopCask = (s, x, y, r0, r1, z0, z1, m) => { s.push(cone(x, y, r0, r1, z0, z1, m || 'oak')); for (const t of [.15, .85]) { const z = z0 + (z1 - z0)*t, r = r0 + (r1 - r0)*t; s.push(cyl(x, y, r + .012, z - .4, z + .4, 'iron', NL)); } };

  /* ---- the great hall: the laver, the wassail, the screens, the carver's table, the organ, the minstrels' dais, the boards put by */
  // the laver: a turned oak stand on three feet, a wide basin on it with a tall ewer standing in it, a towel on its rail
  MODELS.hx_ewerstand = (lk) => { const s = [], m = lk & 1 ? 'brass' : 'hx_pewter';
    for (const a of [.4, 2.5, 4.6]) s.push(rod([.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 0], [.5 + Math.cos(a)*.08, .5 + Math.sin(a)*.08, 3.4], .55, 'oak', NL));
    s.push(cyl(.5, .5, .07, 3, 11, 'oak'), cyl(.5, .5, .11, 6, 7, 'oak', NL), cyl(.5, .5, .1, 10.4, 11, 'oak', NL));
    s.push(cone(.5, .5, .12, .34, 11, 12.8, m, {cut: [cone(.5, .5, .08, .3, 11.8, 13.4, m)]}), cyl(.5, .5, .29, 12, 12.3, 'hx_hotwater', NN));
    s.push(cone(.58, .46, .1, .06, 12, 15.4, m), cone(.58, .46, .06, .09, 15.4, 16.8, m, NL), rod([.64, .46, 16.2], [.76, .46, 15.6], .35, m, NL), rod([.5, .46, 16.2], [.48, .46, 13.2], .45, m, NN));
    s.push(rod([.1, .5, 10], [.9, .5, 10], .35, 'oak', NL), box(.16, .46, 5.8, .34, .55, 10.2, 'hx_linen', NL), box(.18, .55, 6.6, .32, .56, 7.2, 'crimson', NN));
    return {w: 1, h: 1, solids: s}; };
  // the wassail bowl: a great turned bowl of maple on a squat foot, its ale steaming in it, cups hung round its rim, a
  // ladle across and a garland of holly about its belly
  MODELS.hx_wassailbowl = (lk, sd) => { const s = [];
    s.push(cyl(.5, .5, .24, 0, 1.2, 'oak'), cone(.5, .5, .15, .1, 1.2, 4, 'oak'), cone(.5, .5, .1, .22, 4, 5.6, 'oak', NL));
    s.push(ell(.5, .5, 9.6, .4, .4, 4.4, 'oak', {cut: [cyl(.5, .5, .36, 10.8, 16, 'oak')]}), cyl(.5, .5, .36, 10, 10.8, lk & 1 ? 'wine' : 'ochre', NN));
    for (let k = 0; k < 10; k++){ const a = k*Math.PI/5; s.push(sph(.5 + Math.cos(a)*.37, .5 + Math.sin(a)*.37, 8.2, .75, k % 3 ? 'hx_herb' : 'crimson', NN)); }
    for (const a of [.6, 2.2, 3.8, 5.4]){ const x = .5 + Math.cos(a)*.43, y = .5 + Math.sin(a)*.43; s.push(cyl(x, y, .055, 9.4, 11.2, 'hx_pewter', NL)); }
    s.push(rod([.32, .5, 10.4], [.86, .54, 13.4], .35, 'oak', NL), sph(.32, .5, 10.4, .9, 'oak', NL));
    return {w: 1, h: 1, solids: s}; };
  // the screens (3x1): a carved oak screen across the low end of the hall, a doorway through its middle bay under a
  // four-centred head, linenfold panels low and pierced tracery high, a cresting of leaves along its top
  MODELS.hx_speresscreen = (lk) => { const s = [], y0 = .3, y1 = .56, H = 26;
    s.push(box(0, y0 - .02, 0, 3, y1 + .02, 1, 'oak'));                                                                  // the sill
    for (const x of [0, .96, 2.04, 3]) s.push(box(Math.min(2.88, Math.max(0, x - .06)), y0 - .03, 0, Math.min(3, Math.max(.12, x + .06)), y1 + .03, H, 'oak'));      // the posts
    s.push(box(0, y0 - .03, H, 3, y1 + .03, H + 1.6, 'oak'), box(.04, y0, 11, .96, y1, 12, 'oak', NL), box(2.04, y0, 11, 2.96, y1, 12, 'oak', NL));
    for (const [a, b] of [[.06, .96], [2.04, 2.94]]){ s.push(box(a, y0 + .06, 1, b, y1 - .06, 11, 'oak'));                 // the linenfold below
      for (let k = 0; k < 5; k++){ const x = a + .09 + k*(b - a - .18)/4; s.push(cyl(x, y1 - .05, .03, 2, 10, 'oak', NN)); }
      s.push(box(a, y0 + .1, 12, b, y1 - .1, H, 'oak'));                                                                  // the tracery's back
      for (let k = 0; k < 3; k++){ const x = a + .15 + k*(b - a - .3)/2; s.push(box(x - .1, y1 - .1, 15, x + .1, y1 - .08, 22, 'soot', NN), ell(x, y1 - .09, 22, .1, .02, 2.4, 'soot', NN)); } }
    s.push(box(.96, y0, 19, 2.04, y1, H, 'oak'), gable(1.02, y0, 1.98, y1, 16.4, 19.4, 'x', 'oak'), box(1.02, y0 + .04, 15, 1.08, y1 - .04, 19, 'oak', NL), box(1.92, y0 + .04, 15, 1.98, y1 - .04, 19, 'oak', NL));      // the doorway's head
    s.push(box(1.38, y1, 21, 1.62, y1 + .03, 24.4, lk & 1 ? 'navy' : 'crimson', NL), box(1.36, y1 + .01, 20.6, 1.64, y1 + .04, 21, 'gold', NN));      // the guild's arms over it
    for (let k = 0; k < 15; k++) s.push(cone(.1 + k*.2, (y0 + y1)/2, .07, .01, H + 1.6, H + 3.4, 'oak', NL));            // the cresting
    return {w: 3, h: 1, solids: s}; };
  // the carver's table (2x1): a stout table by the high end where the joints are carved, a roast boar on its charger, the
  // great knife and fork, a bowl of sauce and a stack of trenchers
  MODELS.hx_carvingtable = (lk) => { const s = []; table(s, .05, .2, 1.95, .85, 11, 'oak');
    s.push(cyl(.8, .52, .4, 11, 11.6, 'hx_pewter'), ell(.8, .52, 13.4, .32, .2, 2.4, 'chestnut'), ell(.5, .52, 13.6, .1, .1, 1.4, 'chestnut', NL), sph(.42, .52, 13.4, .5, 'apple', NN));
    if (lk & 1) s.push(sph(1.05, .45, 12.4, .9, 'hx_herb', NN));
    s.push(box(1.3, .3, 11, 1.85, .44, 11.3, 'steel', NL), box(1.3, .3, 11, 1.48, .44, 11.6, 'oak', NL), rod([1.3, .62, 11.3], [1.8, .66, 11.3], .3, 'steel', NL));
    s.push(cyl(1.5, .7, .1, 11, 11.9, 'clay'), cyl(1.75, .72, .1, 11, 13, 'oak', NL));
    return {w: 2, h: 1, solids: s}; };
  // the hall's organ (2x1): a positive organ in its oak case against the wall, its pipes in three towers in tin and gilt,
  // the keyboard on its shelf and the bellows worked from its side
  MODELS.hx_hallorgan = (lk) => { const s = [];
    s.push(box(.2, .12, 0, 1.8, .6, 10, 'oak'), box(.16, .1, 10, 1.84, .62, 10.8, 'oak'), box(.3, .6, 9.4, 1.7, .86, 10.4, 'oak'), box(.36, .66, 10.4, 1.64, .82, 10.8, 'hx_bone', NL));
    for (let k = 0; k < 13; k++) s.push(box(.38 + k*.1, .7, 10.8, .43 + k*.1, .78, 11.1, 'black', NN));              // the keys
    s.push(box(.2, .1, 10.8, 1.8, .5, 14, 'oak'), box(.16, .08, 14, 1.84, .52, 15, 'oak', NL));
    const pipes = (cx, n, h0, h1, m) => { for (let k = 0; k < n; k++){ const t = Math.abs(k - (n - 1)/2)/((n - 1)/2 || 1), x = cx + (k - (n - 1)/2)*.09, h = h1 - (h1 - h0)*t;
        s.push(cyl(x, .32, .04, 15, 15 + h, m, k % 2 ? NL : {}), cone(x, .36, .035, .005, 15.6, 16.6, 'soot', NN)); } };
    pipes(.5, 5, 8, 12, 'hx_pewter'); pipes(1.5, 5, 8, 12, 'hx_pewter'); pipes(1, 5, 10, 17, lk & 1 ? 'gold' : 'hx_pewter');
    s.push(box(.24, .12, 15, .26, .5, 27, 'oak', NL), box(1.74, .12, 15, 1.76, .5, 27, 'oak', NL), box(.2, .1, 27, 1.8, .5, 28.2, 'oak'));
    for (const x of [.2, 1, 1.8]) s.push(cone(x, .3, .1, .02, 28.2, 30.6, 'gold', NL));
    s.push(wedge(1.94, .4, .3, -2.2, -1, 2, 7, 'leather'), rod([1.9, .3, 7.4], [1.96, .3, 12], .4, 'oak', NL));            // the bellows at its side
    return {w: 2, h: 1, solids: s}; };
  // the minstrels' dais (2x2): a low round stage on a step, two music stands, a tabor on its stand, a lute stood by its
  // stool and a horn hung from a peg-post
  MODELS.hx_minstreldais = (lk) => { const s = [], c = CL[lk & 3];
    s.push(prismN(1, 1, .98, 0, 1, 'oak', 10), prismN(1, 1, .9, 1, 1.8, 'oak', 10), cyl(1, 1, .82, 1.8, 2, c, NN));
    for (const [x, y] of [[.6, .7], [1.4, .62]]){ s.push(rod([x, y, 2], [x, y, 12], .35, 'iron', NL), obox([x, y + .06, 13.4], [1, 0, 0], [0, -.5, .866], [0, .866, .5], 3.8, 3, .3, 'oak', NL), box(x - .16, y + .02, 12.8, x + .16, y + .12, 14, 'hx_paper', NN)); }
    s.push(cyl(1.4, 1.35, .18, 6, 9, 'russet'), cyl(1.4, 1.35, .19, 8.6, 9.2, 'hx_paper', NL));
    for (const a of [0, 2.1, 4.2]) s.push(rod([1.4, 1.35, 6], [1.4 + Math.cos(a)*.18, 1.35 + Math.sin(a)*.18, 2], .3, 'oak', NL));
    stoolAt(s, .7, 1.35, 6.4); s.push(ell(.62, 1.6, 7.4, .12, .08, 3.6, 'chestnut'), rod([.62, 1.62, 10.6], [.58, 1.66, 15], .45, 'chestnut', NL), box(.53, 1.62, 15, .63, 1.7, 16.4, 'chestnut', NL));
    s.push(cyl(1.7, .9, .04, 2, 15, 'oak', NL), rod([1.7, .9, 13], [1.82, .9, 12.4], .3, 'oak', NL), cone(1.84, .92, .03, .08, 8, 12.4, 'hx_bone', NL));
    return {w: 2, h: 2, solids: s}; };
  // the boards put by (2x1): the feast's spare trestle boards stood leaning against the wall, their trestles before them
  MODELS.hx_trestlestack = (lk, sd) => { const s = [];
    for (let k = 0; k < 3; k++){ const x0 = .1 + k*.04, yb = .42 + k*.08, zt = 22 - k*1.5; lean(s, x0, x0 + 1.75, yb, .1 + k*.05, zt, 1.4, k % 2 ? 'wood' : 'oak'); }
    for (const x of [.45, 1.45]){ s.push(rod([x - .3, .78, 9], [x + .3, .78, 9], .9, 'oak'));
      for (const d of [-1, 1]) for (const e of [-1, 1]) s.push(rod([x + d*.22, .78, 9], [x + d*.3, .78 + e*.16, 0], .6, 'oak', NL)); }
    return {w: 2, h: 1, solids: s}; };

  /* ---- the tavern and its kitchen, the stores */
  // the brewing copper (2x1): a brick furnace against the wall with a copper set in its top, lid off and the wort
  // steaming, its fire door glowing, the mash tun beside it with its oar
  MODELS.hx_brewcopper = (lk, sd) => { const s = [];
    s.push(box(.06, .1, 0, 1.12, .92, 10.4, 'brick'), box(.02, .06, 10.4, 1.16, .96, 11.4, 'brick', NL), box(.1, .04, 0, .5, .3, 26, 'brick'), box(.06, 0, 26, .54, .34, 27, 'brick', NL));
    s.push(cyl(.6, .52, .34, 11.4, 12.8, 'hx_copper', {cut: [cyl(.6, .52, .29, 12.2, 14, 'hx_copper')]}), cyl(.6, .52, .29, 11.8, 12.2, 'ochre', NN));
    for (let k = 0; k < 3; k++) s.push(sph(.52 + .1*k, .5 + .04*k, 14 + k*1.4, .9 - k*.15, 'hx_linen', NN));
    s.push(box(.4, .92, 1.4, .8, .94, 4.4, 'iron', NL), box(.46, .93, 2, .74, .95, 4, 'ember', NN));                 // the fire door
    hoopCask(s, 1.5, .5, .36, .4, 0, 10.4); s.push(cyl(1.5, .5, .35, 10, 10.6, 'ochre', NN), rod([1.4, .4, 9.8], [1.64, .72, 17], .5, 'oak', NL), box(1.36, .34, 9, 1.44, .44, 11.4, 'oak', NL));
    s.push(rod([1.2, .3, 0], [1.2, .3, 3], .5, 'oak', NL), cyl(1.86, .84, .1, 0, 2.6, 'oak', NL));
    return {w: 2, h: 1, solids: s}; };
  // the kneading trough (2x1): a tapered dough trough on splayed legs, its lid stood up against it, the dough proving
  // under a cloth, a scraper and the flour dredger by it
  MODELS.hx_kneadtrough = (lk) => { const s = [];
    for (const x of [.2, 1.8]) for (const y of [.3, .7]) s.push(rod([x, y, 6], [x + (x < 1 ? -.08 : .08), y + (y < .5 ? -.06 : .06), 0], .7, 'oak', NL));
    s.push(box(.1, .22, 6, 1.9, .78, 7, 'oak'), box(.06, .18, 7, 1.94, .82, 10.6, 'oak', {cut: [box(.14, .26, 7.8, 1.86, .74, 12, 'oak')]}));
    s.push(ell(.75, .5, 8.6, .55, .22, 1.4, 'hx_dough'), box(1.2, .3, 8, 1.8, .7, 9.4, 'hx_linen', NL));
    lean(s, .12, 1.88, .98, .86, 13, .8, 'oak'); s.push(box(.9, .26, 10.6, 1.04, .32, 11.2, 'iron', NL), cyl(1.74, .5, .05, 10.6, 12, 'hx_pewter', NL));
    return {w: 2, h: 1, solids: s}; };
  // the meat safe: a tall cupboard on legs against the wall, its doors and sides of pierced tin to keep the flies off
  MODELS.hx_meatsafe = (lk) => { const s = []; legs(s, .14, .16, .86, .78, 3, 'oak', .04);
    s.push(box(.12, .14, 3, .88, .8, 21, 'oak'), box(.08, .1, 21, .92, .84, 22.4, 'oak'), box(.1, .12, 2.6, .9, .82, 3.4, 'oak', NL));
    for (const [a, b] of [[.18, .48], [.52, .82]]){ s.push(box(a, .8, 5, b, .82, 19, 'hx_pewter', NL));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 7; j++) s.push(box(a + .05 + i*.09, .82, 6.4 + j*1.8, a + .08 + i*.09, .83, 7.2 + j*1.8, 'soot', NN)); }
    s.push(sph(.46, .84, 12, .35, 'iron', NN), sph(.54, .84, 12, .35, 'iron', NN));
    return {w: 1, h: 1, solids: s}; };
  // the butter churn: a tall staved churn bound in hoops, its dasher up through the lid, a pail and a butter dish by it
  MODELS.hx_churn = (lk) => { const s = []; hoopCask(s, .45, .5, .26, .17, 0, 11); s.push(cyl(.45, .5, .19, 11, 11.8, 'oak', NL), rod([.45, .5, 11.8], [.45, .5, 17], .4, 'newwood', NL), rod([.38, .5, 16.6], [.52, .5, 16.6], .35, 'newwood', NN));
    s.push(cone(.8, .76, .1, .13, 0, 3.4, 'oak'), cyl(.8, .76, .12, 3, 3.4, 'iron', NL), cyl(.8, .76, .11, 3.2, 3.4, 'hx_linen', NN), rod([.68, .76, 3.4], [.92, .76, 3.4], .25, 'iron', NN));
    if (lk & 1) s.push(cyl(.78, .25, .12, 0, .8, 'clay'), ell(.78, .25, 1.2, .08, .06, .6, 'hx_cheese', NL));
    return {w: 1, h: 1, solids: s}; };
  // the tavern booth (2x2): two high-backed settles face to face across a narrow board, tankards and a candle on it
  MODELS.hx_boothsettle = (lk) => { const s = [], c = CL[(lk + 2) & 3];
    for (const [y0, y1, back, H] of [[.05, .55, .05, 18], [1.45, 1.95, 1.83, 8]]){      /* (the near settle low-backed, so its plain back never shuts the board off from the eye, 437) */ s.push(box(.06, y0, 0, 1.94, y1, 5.6, 'oak'), box(.08, y0 + .02, 5.6, 1.92, y1 - .02, 6.4, c, NL));
      s.push(box(.04, back, 0, 1.96, back + .12, H, 'oak'), box(.02, back - .02, H, 1.98, back + .14, H + 1, 'oak', NL));
      for (const x of [.04, 1.84]) if (H > 10) s.push(box(x, y0, 0, x + .12, y1, 10, 'oak'), sph(x + .06, y1 - .04, 10.4, .7, 'oak', NL)); }
    s.push(box(.24, .78, 10, 1.76, 1.22, 11, 'oak'), box(.9, .86, 0, 1.1, 1.14, 10, 'oak'), box(.6, .82, 0, 1.4, 1.18, 1, 'oak', NL));
    tank(s, .5, .9, 11); tank(s, 1.4, 1.1, 11); s.push(cyl(.95, 1, .08, 11, 11.8, 'hx_pewter', NL)); candle(s, 1.05, .98, 11.8, 2);
    return {w: 2, h: 2, solids: s, dims: {seat: 6.4}}; };
  // the cheese rack (2x1): open slatted shelves against the cold wall, whole cheeses ripening on them, a cheese iron hung
  MODELS.hx_cheeserack = (lk, sd) => { const s = [], zs = [1, 7, 13, 19];
    for (const x of [.08, .98, 1.88]) s.push(box(x, .1, 0, x + .06, .7, 24, 'oak'));
    for (const z of zs){ for (let k = 0; k < 5; k++) s.push(box(.1, .14 + k*.12, z, 1.92, .2 + k*.12, z + .6, 'oak', k ? NL : {}));
      for (let k = 0; k < 4; k++){ if (hh(sd, k, z) < .15) continue; const x = .3 + k*.45, big = hh(sd, k, z + 1) < .5; s.push(cyl(x, .42, big ? .19 : .14, z + .6, z + (big ? 3.4 : 4.2), 'hx_cheese'), cyl(x, .42, big ? .2 : .15, z + .6, z + 1, 'hx_cheese', NN)); } }
    s.push(box(.06, .08, 24, 1.94, .74, 25, 'oak'), rod([1.96, .76, 16], [1.96, .76, 22], .3, 'steel', NL));
    return {w: 2, h: 1, solids: s}; };
  // the apple store (2x1): a stack of shallow slatted trays in a frame against the wall, apples laid out in each so none
  // touch, a basket of windfalls on top
  MODELS.hx_applerack = (lk, sd) => { const s = [];
    for (const x of [.06, .96, 1.86]) s.push(box(x, .12, 0, x + .08, .82, 15, 'oak'));
    for (let k = 0; k < 6; k++){ const z = 1 + k*2.3, out = (k === 2 && lk & 1) ? .18 : 0; s.push(box(.12, .14 + out, z, 1.88, .8 + out, z + .5, 'newwood', NL), box(.12, .78 + out, z, 1.88, .82 + out, z + 1.2, 'newwood'));
      for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) if (hh(sd, i + k*9, j) > .2) s.push(sph(.24 + i*.24, .32 + j*.26 + out, z + 1, .8, hh(sd, i, k + j) < .7 ? 'apple' : 'hx_herb', NN)); }
    s.push(box(.04, .1, 15, 1.96, .84, 15.8, 'oak'), cone(1.4, .46, .2, .26, 15.8, 18.6, 'hx_wicker'));
    for (let k = 0; k < 4; k++) s.push(sph(1.32 + k*.06, .4 + (k & 1)*.1, 18.6, .9, 'apple', NN));
    return {w: 2, h: 1, solids: s}; };

  /* ---- the mess */
  // the mess table (3x2): a long scrubbed deal table with its forms fixed either side, bowls and spoons laid along it
  MODELS.hx_messboard = (lk, sd) => { const s = [];
    s.push(box(.05, .68, 10, 2.95, 1.32, 11, 'newwood'));
    for (const x of [.3, 1.5, 2.7]) s.push(box(x - .07, .9, 0, x + .07, 1.1, 10, 'oak'), box(x - .07, .16, 0, x + .07, 1.84, 1, 'oak'));      // the frames: a leg, a sole bar to both forms
    for (const [a, b] of [[.12, .46], [1.54, 1.88]]){ s.push(box(.08, a, 5.6, 2.92, b, 6.6, 'newwood')); for (const x of [.3, 1.5, 2.7]) s.push(box(x - .06, a + .1, 1, x + .06, b - .1, 5.6, 'oak', NL)); }
    for (let k = 0; k < 6; k++){ const x = .5 + (k % 3), y = k < 3 ? .82 : 1.18; s.push(cyl(x, y, .09, 11, 11.8, 'oak', NL)); if (hh(sd, k, 1) < .6) s.push(rod([x + .1, y, 11.4], [x + .2, y + (k < 3 ? -.06 : .06), 11.2], .25, 'hx_pewter', NN)); }
    s.push(cyl(1.5, 1, .14, 11, 13, 'clay'), cyl(1.5, 1, .1, 13, 13.6, 'clay', NL), box(2.2, .9, 11, 2.6, 1.1, 11.8, 'bread', NL));
    return {w: 3, h: 2, solids: s, dims: {seat: 6.6}}; };
  // the serving hatch (2x1): a counter against the kitchen wall with the hatch's frame over it, its shutter propped open,
  // a great pot and its ladle, a stack of bowls and a tray
  MODELS.hx_hatchcounter = (lk) => { const s = [];
    s.push(box(.04, .1, 0, 1.96, .78, 12.4, 'oak'), box(0, .08, 12.4, 2, .84, 13.4, 'newwood'), box(.06, .76, 1, 1.94, .78, 11.4, 'oak', NL));
    for (const x of [.04, 1.84]) s.push(box(x, .04, 13.4, x + .12, .2, 27, 'oak')); s.push(box(.04, .04, 27, 1.96, .2, 29, 'oak'), box(.16, .02, 13.4, 1.84, .06, 27, 'soot', NL));
    lean(s, .2, 1.8, .7, .2, 26, .9, 'wood'); s.push(rod([.4, .6, 13.4], [.4, .62, 19], .35, 'oak', NL));
    s.push(cyl(.5, .45, .22, 13.4, 16.4, 'iron'), cyl(.5, .45, .2, 16, 16.4, 'ochre', NN), rod([.5, .45, 15], [.72, .4, 19], .35, 'hx_pewter', NL));
    for (let k = 0; k < 5; k++) s.push(cone(1.2, .45, .1, .14, 13.4 + k*.9, 14.2 + k*.9, 'oak', k < 4 ? NL : {}));
    s.push(box(1.45, .3, 13.4, 1.85, .62, 13.8, 'wood', NL));
    return {w: 2, h: 1, solids: s}; };
  // the mess bell: a bell in a little timber frame on its own post and pent, its rope down to be rung for meals
  MODELS.hx_messbell = (lk) => { const s = [box(.3, .3, 0, .7, .7, 1.4, 'stone'), box(.44, .44, 1.4, .56, .56, 22, 'oak')];
    for (const x of [.2, .8]) s.push(box(x - .04, .46, 20, x + .04, .54, 30, 'oak'));
    s.push(box(.14, .44, 29, .86, .56, 30, 'oak'), gable(.08, .28, .92, .72, 30, 33, 'x', 'shingle'), cone(.5, .5, .16, .06, 24.4, 28.6, 'bronze'), sph(.5, .5, 28.6, .9, 'bronze', NL), sph(.5, .5, 24, .45, 'iron', NN));
    s.push(rod([.5, .58, 24], [.52, .62, 8], .22, 'rope', NN), box(.5, .58, 7, .56, .64, 8.4, 'rope', NN));
    return {w: 1, h: 1, solids: s}; };
  // the soup kettle: a great iron cauldron hung on its chain from a tripod of poles over a small fire, a ladle in it
  MODELS.hx_soupkettle = (lk, sd) => { const s = [];
    for (const a of [.5, 2.6, 4.7]) s.push(rod([.5 + Math.cos(a)*.44, .5 + Math.sin(a)*.44, 0], [.5, .5, 22], .55, 'oak', NL));
    s.push(rod([.5, .5, 21.4], [.5, .5, 12], .25, 'iron', NN), ell(.5, .5, 7.4, .3, .3, 3.6, 'iron', {cut: [cyl(.5, .5, .25, 9.6, 14, 'iron')]}), cyl(.5, .5, .25, 9, 9.6, lk & 1 ? 'cabbage' : 'ochre', NN), rod([.28, .5, 10.4], [.72, .5, 10.4], .3, 'iron', NN));
    s.push(rod([.6, .44, 9.2], [.74, .34, 13.6], .3, 'hx_pewter', NL));
    for (let k = 0; k < 5; k++){ const a = k*1.26 + .3; s.push(ell(.5 + Math.cos(a)*.28, .5 + Math.sin(a)*.28, .5, .1, .08, .6, k % 2 ? 'stone' : 'rstone', NL)); }
    s.push(rod([.36, .44, .9], [.64, .58, 1.1], 1, 'char', NL)); flames(s, .36, .64, .5, 1, 4, sd);
    return {w: 1, h: 1, solids: s}; };

  /* ---- the staff's house: sewing, ironing, the maids' truckle beds, the laundry's baskets, the boots mended */
  // the sewing table (2x1): a worktable spread with cloth being cut, a workbasket, the shears, a pincushion and a lamp
  MODELS.hx_sewingtable = (lk, sd) => { const s = [], c = CL[(lk + 3) & 3]; table(s, .08, .22, 1.92, .82, 10.6, 'oak');
    s.push(box(.2, .26, 10.6, 1.2, .8, 10.9, c, NL), box(.2, .78, 7.4, 1.2, .84, 10.9, c, NL), box(.5, .3, 10.9, .9, .6, 11.4, c, NN));
    s.push(cyl(1.5, .5, .2, 10.6, 12.4, 'hx_wicker'), ell(1.5, .5, 12.4, .17, .17, .7, 'hx_linen', NL), sph(1.44, .44, 13, .6, 'crimson', NN), sph(1.56, .54, 13, .55, 'navy', NN));
    s.push(rod([1.1, .62, 11], [1.3, .7, 11], .3, 'steel', NN), ell(1.82, .34, 11, .06, .06, .5, 'crimson', NL));
    stick(s, 1.82, .66, 10.6);
    return {w: 2, h: 1, solids: s}; };
  // the ironing stove: a squat iron stove with its flue up the wall, the flat irons heating on its top
  MODELS.hx_ironingstove = (lk) => { const s = []; for (const x of [.22, .78]) for (const y of [.26, .72]) s.push(box(x - .04, y - .04, 0, x + .04, y + .04, 1.4, 'iron', NL));
    s.push(box(.16, .2, 1.4, .84, .78, 9.4, 'iron'), box(.12, .16, 9.4, .88, .82, 10, 'iron'), box(.36, .78, 3, .64, .8, 6.4, 'soot', NL), box(.4, .79, 3.6, .6, .81, 5.8, 'ember', NN));
    s.push(cyl(.5, .3, .08, 10, 24, 'iron'), cyl(.5, .3, .1, 18, 18.8, 'iron', NL));
    for (const [x, y] of [[.3, .6], [.66, .62], [.72, .36]]){ s.push(wedge(x, y, .12, -2.6, -.5, 10, 11.4, 'iron', NL), rod([x - .06, y, 12.2], [x + .06, y, 12.2], .35, 'oak', NN)); }
    return {w: 1, h: 1, solids: s}; };
  // a truckle bed (2x1): a low bed on castors, pulled out at night: a straw tick, a blanket turned down and a bolster
  MODELS.hx_trucklebed = (lk) => { const s = [], c = CL[lk & 3];
    for (const x of [.12, 1.88]) for (const y of [.16, .84]) s.push(sph(x, y, .7, .7, 'iron', NL));
    s.push(box(.06, .1, 1.2, 1.94, .9, 3, 'oak'), box(.1, .14, 3, 1.9, .86, 4.6, 'straw'), box(.6, .12, 4.4, 1.92, .88, 5.2, c), box(.6, .12, 5.2, .74, .88, 5.6, 'hx_linen', NL));
    s.push(ell(.32, .5, 5.2, .18, .3, .9, 'hx_linen'), box(.02, .1, 1.2, .1, .9, 6.6, 'oak'));
    return {w: 2, h: 1, solids: s}; };
  // the laundry's baskets (2x1): two great wicker baskets, one heaped with washing to go out, one empty, a peg bag on top
  MODELS.hx_laundrybaskets = (lk, sd) => { const s = [];
    s.push(ell(.5, .5, 3, .42, .38, 3.6, 'hx_wicker', {cut: [box(-1, -1, 4.6, 2, 2, 9, 'hx_wicker')]}), ell(.5, .5, 4.6, .36, .32, 2.2, 'hx_linen'));
    for (let k = 0; k < 5; k++) s.push(ell(.5 + (hh(sd, k, 1) - .5)*.4, .5 + (hh(sd, k, 2) - .5)*.3, 5.6 + hh(sd, k, 3), .12, .09, .8, k % 2 ? 'hx_linen' : CL[k & 3], NL));
    s.push(cone(1.45, .5, .32, .4, 0, 5.4, 'hx_wicker', {cut: [cone(1.45, .5, .26, .34, 1, 7, 'hx_wicker')]}));
    for (const x of [1.04, 1.86]) s.push(rod([x, .5, 5], [x, .5, 6.4], .5, 'hx_wicker', NL));
    if (lk & 1) s.push(ell(1.45, .5, 6, .16, .12, 1.2, 'canvas', NL));
    return {w: 2, h: 1, solids: s}; };
  // the cobbler's horse (2x1): a low seat with a tray of lasts, awls and leather at its far end, a boot on the last
  MODELS.hx_cobblershorse = (lk) => { const s = [];
    for (const x of [.15, .9, 1.8]) for (const y of [.3, .7]) s.push(rod([x, y, 5], [x + (x < 1 ? -.04 : .04), y + (y < .5 ? -.06 : .06), 0], .6, 'oak', NL));
    s.push(box(.06, .24, 5, 1.94, .76, 6, 'oak'), box(.1, .28, 6, .7, .72, 6.6, 'leather', NL));
    s.push(box(1, .24, 6, 1.94, .3, 7.6, 'oak', NL), box(1, .7, 6, 1.94, .76, 7.6, 'oak', NL), box(1.88, .24, 6, 1.94, .76, 7.6, 'oak', NL));
    for (const [x, y] of [[1.2, .4], [1.4, .6], [1.65, .42]]) s.push(ell(x, y, 6.6, .1, .05, .6, 'wood', NL));
    s.push(cyl(.85, .5, .05, 6, 10, 'iron', NL), ell(.85, .55, 11, .07, .16, 1.2, 'leather'), cyl(.85, .5, .06, 11, 14, 'leather', NL));
    s.push(box(1.3, .5, 6.6, 1.8, .66, 6.9, 'chestnut', NN));
    return {w: 2, h: 1, solids: s, dims: {seat: 6.6}}; };

  /* ---- the archive and the library */
  // the chained desk (3x1): a long desk with a slope either side, its books chained to the rail along its top so they never
  // walk, a reader's light at its end
  MODELS.hx_chaineddesk = (lk, sd) => { const s = [];
    for (const x of [.12, 1.5, 2.88]) s.push(box(x - .06, .4, 0, x + .06, .6, 13, 'oak'), box(x - .1, .1, 0, x + .1, .9, 1, 'oak', NL));
    for (const [y, n] of [[.2, -1], [.8, 1]]) s.push(obox([1.5, y, 12], [1, 0, 0], [0, .87*n, -.5], [0, .5*n, .87], 28.6, 4, .6, 'oak'));
    s.push(box(.06, .42, 13, 2.94, .58, 14, 'oak'), box(.06, .47, 14, 2.94, .53, 18, 'oak', NL), rod([.06, .5, 18.2], [2.94, .5, 18.2], .5, 'iron'));
    for (let k = 0; k < 6; k++){ const x = .35 + k*.46, y = k % 2 ? .76 : .24, m = BK[(k + (sd | 0)) % BK.length]; s.push(box(x - .12, y - .08, 12.4, x + .12, y + .08, 13.4, m));
      s.push(rod([x, y, 13.2], [x + .05, .5, 18], .2, 'iron', NN)); if (hh(sd, k, 2) < .5) s.push(box(x - .1, y - .07, 13.4, x + .1, y + .07, 13.6, 'hx_paper', NN)); }
    stick(s, 2.94, .5, 18.6);
    return {w: 3, h: 1, solids: s}; };
  // the copying desk: a scribe's steep desk on a stout pedestal, a page pinned to its slope, the inkhorn and quills, a
  // weighted cord holding the leaf, a shelf below for exemplars
  MODELS.hx_copydesk = (lk) => { const s = [];
    s.push(box(.2, .2, 0, .8, .7, 1, 'oak'), box(.4, .3, 1, .6, .55, 13, 'oak'), box(.24, .22, 5, .76, .66, 6, 'oak', NL));
    books(s, .28, .72, .26, .6, 6, 3, 7, false);
    s.push(obox([.5, .56, 14.4], [1, 0, 0], [0, -.64, .77], [0, .77, .64], 8, 4.6, .6, 'oak'), obox([.5, .58, 14.8], [1, 0, 0], [0, -.64, .77], [0, .77, .64], 5, 3.4, .2, 'hx_paper', NN));
    s.push(box(.18, .2, 16.2, .82, .36, 16.8, 'oak', NL), cone(.24, .28, .05, .04, 16.8, 18, 'hx_bone', NL), rod([.24, .28, 17.6], [.3, .36, 20.4], .25, 'hx_linen', NN), sph(.66, .62, 14.6, .5, 'gold', NN));
    return {w: 1, h: 1, solids: s}; };
  // the binder's press: two stout posts and a crossbeam, the great wooden screw through it with its bar, the platen
  // pressing a stack of new-bound books between boards
  MODELS.hx_bookpress = (lk) => { const s = [box(.1, .25, 0, .9, .75, 6, 'oak')];
    for (const x of [.14, .86]) s.push(box(x - .06, .4, 6, x + .06, .6, 21, 'oak'));
    s.push(box(.06, .36, 19, .94, .64, 22, 'oak'), cyl(.5, .5, .08, 9.2, 24, 'newwood'), cyl(.5, .5, .12, 23, 24.6, 'oak', NL), rod([.2, .5, 24], [.8, .5, 24], .5, 'oak', NL));
    for (let k = 0; k < 14; k++) s.push(cyl(.5, .5, .085, 10 + k, 10.4 + k, 'oak', NN));
    s.push(box(.22, .3, 8.4, .78, .7, 9.2, 'oak'), box(.24, .32, 6, .76, .68, 6.4, 'oak', NL));
    for (let k = 0; k < 3; k++) s.push(box(.28, .34, 6.4 + k*.66, .72, .66, 6.9 + k*.66, BK[k + (lk & 3)], NL));
    return {w: 1, h: 1, solids: s}; };
  // the stacks (2x2): two tall cases set back to back out on the floor, full on both faces, an end panel carved, a
  // library ladder hooked on at one end
  MODELS.hx_archivestacks = (lk, sd) => { const s = [], H = 30;
    for (const [y0, y1, f] of [[.4, .98, 0], [1.02, 1.6, 1]]){ const yo = f ? y1 : y0;                                     // two cases back to back, each its own cornice
      s.push(box(.12, y0, 0, 1.88, y1, 1, 'oak'), box(.12, f ? y0 : y1 - .06, 1, 1.88, f ? y0 + .06 : y1, H, 'oak'));
      s.push(box(.06, y0 - (f ? 0 : .04), H, 1.94, y1 + (f ? .04 : 0), H + 1.1, 'oak'), box(.02, f ? y1 - .02 : y0 - .08, H + 1.1, 1.98, f ? y1 + .08 : y0 + .02, H + 1.8, 'oak', NL));
      for (let k = 0; k < 9; k++) s.push(cone(.18 + k*.205, yo + (f ? .03 : -.03), .05, .01, H + 1.1, H + 2.6 + (k % 2)*.8, 'oak', NN));
      for (let k = 0; k < 5; k++){ const z = 1 + k*5.8; s.push(box(.16, y0 + (f ? .06 : 0), z, 1.84, y1 - (f ? 0 : .06), z + .7, 'oak', NL)); books(s, .18, 1.82, f ? y0 + .08 : y0 + .02, f ? y1 - .02 : y1 - .08, z + .7, 4.4, (sd | 0) + k*7 + f*31, true); } }
    for (const x of [.06, 1.82]) s.push(box(x, .38, 0, x + .12, 1.62, H + 1, 'oak'), box(x - .02, .36, 0, x + .14, 1.64, 1, 'oak', NL), box(x - .005, .7, 10, x + .125, 1.3, 20, 'oak', NN));      // the carved end panels
    s.push(sph(.12, 1, H + 2.4, 1.2, 'oak', NL), sph(1.88, 1, H + 2.4, 1.2, 'oak', NL));
    for (const y of [1.06, 1.38]) s.push(rod([1.99, y, 0], [1.95, y, H - 1], .5, 'oak')); for (let z = 3; z < H - 2; z += 3.6) s.push(rod([1.98 - z*.0013, 1.06, z], [1.98 - z*.0013, 1.38, z], .35, 'oak', NL));      // the library ladder hooked on its end
    return {w: 2, h: 2, solids: s}; };
  // the muniment chest (2x1): a long oak chest bound in iron straps, three hasps for three keyholders, on stout feet
  MODELS.hx_deedchest = (lk) => { const s = [];
    for (const x of [.12, 1.88]) for (const y of [.24, .76]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, 1.2, 'oak', NL));
    s.push(box(.06, .18, 1.2, 1.94, .82, 7.4, 'oak'), gable(.04, .16, 1.96, .84, 7.4, 8.8, 'x', 'oak'));
    for (const x of [.12, .5, 1, 1.5, 1.88]) s.push(box(x - .03, .17, 1.2, x + .03, .83, 7.6, 'iron', NL));
    for (const x of [.5, 1, 1.5]) s.push(box(x + .05, .82, 5, x + .15, .84, 7.6, 'iron', NN), box(x + .07, .83, 4.4, x + .13, .86, 5.4, 'iron', NN));
    for (const x of [.06, 1.94]) s.push(rod([x, .45, 5.4], [x, .55, 5.4], .6, 'iron', NN));
    return {w: 2, h: 1, solids: s}; };
  // the reading carrel (2x1): a desk against the wall boxed in by high side panels and a shelf over it, a book open on it,
  // a light and a sand-glass
  MODELS.hx_readingcarrel = (lk, sd) => { const s = [];
    s.push(box(.1, .1, 10, 1.9, .8, 11, 'oak'), box(.12, .1, 0, 1.88, .24, 10, 'oak', NL));
    for (const x of [.06, 1.82]) s.push(box(x, .08, 0, x + .12, .84, 22, 'oak'), box(x - .02, .6, 0, x + .14, .86, 1, 'oak', NL));
    s.push(box(.06, .06, 0, 1.94, .14, 24, 'oak'), box(.18, .12, 17, 1.82, .42, 17.8, 'oak'), box(.04, .04, 24, 1.96, .3, 25.4, 'oak'));
    books(s, .22, 1.78, .14, .38, 17.8, 4.4, (sd | 0) + 5, true);
    s.push(obox([.9, .56, 11.6], [1, 0, 0], [0, -.9, .44], [0, .44, .9], 6, 3.4, .6, 'hx_paper'), box(.88, .4, 11.2, .92, .74, 12.6, BK[lk & 7], NN));
    s.push(cyl(1.5, .4, .06, 11, 11.4, 'oak', NL), cone(1.5, .4, .05, .01, 11.4, 12.6, 'lampglass', NN), cone(1.5, .4, .01, .05, 12.6, 13.8, 'lampglass', NN), cyl(1.5, .4, .06, 13.8, 14.2, 'oak', NL));
    stick(s, .3, .5, 11);
    return {w: 2, h: 1, solids: s}; };

  /* ---- the map room and the observatory */
  // the great astrolabe: a brass disc stood on edge in a ring on a tripod, its rete pierced over the plate, the sighting
  // rule across its face
  MODELS.hx_astrolabe = (lk) => { const s = [];
    for (const a of [.5, 2.6, 4.7]) s.push(rod([.5 + Math.cos(a)*.36, .5 + Math.sin(a)*.36, 0], [.5, .5, 7], .55, 'oak', NL));
    s.push(cyl(.5, .5, .05, 7, 10, 'brass'), sph(.5, .5, 10.4, .9, 'brass', NL));
    disc(s, .5, .5, 17, 6.6, 'y', .06, 'brass'); disc(s, .5, .53, 17, 5.6, 'y', .02, 'navy', NL); disc(s, .5, .55, 17, .7, 'y', .04, 'brass', NN);
    arcRods(s, .5, 17, .56, .22, 4.4, 0, Math.PI*2, 10, .25, 'gold', NN); s.push(rod([.5, .56, 17], [.72, .56, 19.2], .2, 'gold', NN), rod([.5, .56, 17], [.38, .56, 13.4], .2, 'gold', NN));
    s.push(rod([.24, .58, 15], [.76, .58, 19], .3, 'brass', NN), rod([.5, .5, 23.6], [.5, .5, 25.4], .4, 'brass', NL), sph(.5, .5, 25.8, .7, 'brass', NN));
    return {w: 1, h: 1, solids: s}; };
  // the mural quadrant (2x1): a great graduated quarter circle of brass fixed to a stone pier against the wall, its two
  // limbs and the sighting alidade swung on its centre, a stool for the observer at its foot
  MODELS.hx_muralquadrant = (lk) => { const s = [], cx = .2, cz = 4, ru = 1.55, rz = 28;
    s.push(box(.02, .04, 0, 1.98, .3, 2, 'stone'), box(.04, .06, 2, .4, .3, 34, 'stone'), box(0, .02, 34, .44, .34, 35.4, 'stone', NL));
    arcRods(s, cx, cz, .36, ru, rz, 0, Math.PI/2, 9, .8, 'brass'); arcRods(s, cx, cz, .37, ru - .12, rz - 2.2, 0, Math.PI/2, 9, .4, 'brass', NL);
    for (let k = 0; k <= 18; k++){ const a = k*Math.PI/36; s.push(rod([cx + Math.cos(a)*(ru - .1), .39, cz + Math.sin(a)*(rz - 1.8)], [cx + Math.cos(a)*(ru + .02), .39, cz + Math.sin(a)*(rz + .3)], .15, 'soot', NN)); }
    s.push(rod([cx, .36, cz], [cx + ru, .36, cz], .7, 'brass'), rod([cx, .36, cz], [cx, .36, cz + rz], .7, 'brass'), rod([cx, .38, cz], [cx + Math.cos(.6)*ru, .38, cz + Math.sin(.6)*rz], .45, 'gold', NL), sph(cx, .38, cz, .9, 'gold', NL));
    s.push(box(cx + Math.cos(.6)*ru - .04, .34, cz + Math.sin(.6)*rz - 1, cx + Math.cos(.6)*ru + .04, .42, cz + Math.sin(.6)*rz + 1, 'gold', NN));
    stoolAt(s, 1.4, .7, 5);
    return {w: 2, h: 1, solids: s}; };
  // the sand table (2x2): a framed table of sand moulded into the realm's hills and valleys, a river of blue cloth laid
  // through, little flags and coloured blocks for the Company and its foes, a pointer laid along its rim
  MODELS.hx_sandtable = (lk, sd) => { const s = []; legs(s, .12, .12, 1.88, 1.88, 9, 'oak', .07);
    s.push(box(.06, .06, 9, 1.94, 1.94, 10, 'oak'), box(.04, .04, 10, 1.96, .12, 11.6, 'oak'), box(.04, 1.88, 10, 1.96, 1.96, 11.6, 'oak'), box(.04, .12, 10, .12, 1.88, 11.6, 'oak'), box(1.88, .12, 10, 1.96, 1.88, 11.6, 'oak'));
    s.push(box(.12, .12, 10, 1.88, 1.88, 10.8, 'hx_sand', NL));
    for (let k = 0; k < 7; k++){ const x = .3 + 1.4*hh(sd, k, 1), y = .3 + 1.4*hh(sd, k, 2); s.push(ell(x, y, 10.8, .14 + .14*hh(sd, k, 3), .12 + .12*hh(sd, k, 4), .8 + 1.6*hh(sd, k, 5), k % 3 ? 'hx_sand' : 'turf', NL)); }
    for (let k = 0; k < 6; k++){ const t = k/5; s.push(box(.12 + t*1.6, .9 + Math.sin(t*5)*.22, 10.8, .44 + t*1.44, .98 + Math.sin(t*5)*.22, 11, 'blue', NN)); }
    for (let k = 0; k < 6; k++){ const x = .3 + 1.4*hh(sd, k, 7), y = .3 + 1.4*hh(sd, k, 8), m = k < 3 ? 'navy' : 'crimson';
      if (k % 2) s.push(box(x - .04, y - .04, 10.8, x + .04, y + .04, 11.8, m, NL)); else s.push(rod([x, y, 10.8], [x, y, 13.4], .15, 'oak', NN), box(x, y - .01, 12.4, x + .1, y + .01, 13.4, m, NN)); }
    s.push(rod([.2, 1.98, 11.8], [1.6, 1.98, 11.8], .3, 'oak', NL));
    return {w: 2, h: 2, solids: s}; };

  /* ---- the forge and the armoury */
  // the swage block: a heavy square iron block pierced with holes and grooves, on a short stump bound with an iron hoop
  MODELS.hx_swageblock = (lk) => { const s = [cyl(.5, .5, .32, 0, 5, 'bark'), cyl(.5, .5, .33, 3.6, 4.2, 'iron', NL), cyl(.5, .5, .3, 5, 5.2, 'newwood', NL)];
    s.push(box(.22, .26, 5.2, .78, .74, 8.6, 'iron'));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) s.push(box(.3 + i*.16, .34 + j*.12, 8.4, .36 + i*.16, .4 + j*.12, 8.7, 'soot', NN));
    for (let k = 0; k < 4; k++) s.push(box(.78, .3 + k*.1, 5.6 + k*.6, .79, .34 + k*.1, 6.4 + k*.6, 'soot', NN));
    s.push(rod([.7, .82, 0], [.86, .9, 6], .4, 'oak', NL), box(.8, .84, 5.6, .96, .96, 7, 'iron', NL));
    return {w: 1, h: 1, solids: s}; };
  // the tilt hammer (3x1): a great oak helve pivoting in a timber frame, its iron head over an anvil block at one end, the
  // tail pressed down by the cams of a wheel turned by its crank at the other
  MODELS.hx_triphammer = (lk) => { const s = [];
    s.push(box(.05, .3, 0, 2.95, .7, 1.4, 'oak'));
    for (const y of [.3, .62]) s.push(box(1.35, y, 1.4, 1.5, y + .08, 12, 'oak'), rod([1.42, y + .04, 1.4], [1.1, y + .04, 0], .8, 'oak', NL), rod([1.42, y + .04, 1.4], [1.74, y + .04, 0], .8, 'oak', NL));
    s.push(rod([1.42, .26, 10], [1.42, .74, 10], .7, 'iron', NL), rod([.25, .5, 8], [2.55, .5, 11.6], 1.6, 'oak'));
    s.push(box(.12, .38, 4.4, .42, .62, 8.6, 'iron'), box(.08, .36, 1.4, .46, .64, 4.4, 'iron'), cyl(.27, .5, .22, 0, 1.4, 'bark'));
    wheel(s, 2.6, .5, 8, 6.4, 'oak'); for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + .4; s.push(box(2.56, .44 + Math.cos(a)*.24, 8 + Math.sin(a)*4.8 - .5, 2.64, .56 + Math.cos(a)*.24, 8 + Math.sin(a)*4.8 + .5, 'iron', NL)); }
    for (const y of [.24, .76]) s.push(box(2.56, y - .04, 0, 2.64, y + .04, 8, 'oak'));
    s.push(rod([2.6, .8, 8], [2.6, .94, 8], .6, 'iron', NL), rod([2.6, .94, 8], [2.6, .94, 4.6], .5, 'iron', NL), rod([2.6, .94, 4.6], [2.6, .98, 4.6], .7, 'oak', NL));
    return {w: 3, h: 1, solids: s}; };
  // the polishing lathe (2x1): a treadle frame with a heavy flywheel below and a spindle of buff wheels at the height of
  // the hands, a breastplate being polished bright on the rest
  MODELS.hx_buffwheel = (lk) => { const s = [];
    for (const x of [.2, 1.8]) s.push(box(x - .06, .3, 0, x + .06, .7, 12, 'oak'), box(x - .1, .2, 0, x + .1, .8, 1, 'oak', NL));
    s.push(rod([.2, .5, 11], [1.8, .5, 11], .5, 'iron', NL), rod([.2, .5, 4], [1.8, .5, 4], .5, 'oak', NL));
    disc(s, .7, .5, 4.6, 4, 'x', .1, 'iron'); for (let k = 0; k < 4; k++){ const a = k*Math.PI/4; s.push(rod([.7, .5 + Math.cos(a)*.18, 4.6 + Math.sin(a)*3.4], [.7, .5 - Math.cos(a)*.18, 4.6 - Math.sin(a)*3.4], .35, 'iron', NL)); }
    s.push(rod([.7, .5, 4.6], [.7, .5, 11], .3, 'iron', NN), rod([.3, .8, 1], [1.2, .9, .6], .7, 'oak', NL));
    for (const x of [1.1, 1.5]) disc(s, x, .5, 11, 2.6, 'x', .12, x < 1.3 ? 'hx_linen' : 'cream');
    s.push(box(.9, .64, 10, 1.7, .7, 10.4, 'iron', NL), ell(1.3, .76, 10.6, .22, .08, 1.8, lk & 1 ? 'steel' : 'iron'));
    return {w: 2, h: 1, solids: s}; };
  // the helmet stakes: a squat post with a mushroom stake let into its top and a helm being raised on it, the shaped
  // stakes for the other work stood in a rack in its side
  MODELS.hx_helmstakes = (lk) => { const s = [cyl(.45, .45, .26, 0, 10, 'oak'), cyl(.45, .45, .27, 8.6, 9.4, 'iron', NL), cyl(.45, .45, .05, 10, 12, 'iron', NL), ell(.45, .45, 12.6, .14, .14, 1.4, 'iron')];
    s.push(ell(.45, .45, 13.4, .15, .15, 2, 'steel', {cut: [box(-1, -1, 0, 2, 2, 12.8, 'steel')]}), box(.42, .3, 13.2, .48, .32, 15.2, 'steel', NN));
    s.push(box(.66, .55, 0, .92, .9, 4, 'oak'), box(.66, .55, 4, .92, .58, 6, 'oak', NL));
    for (const [x, m] of [[.72, 'iron'], [.8, 'iron'], [.88, 'iron']]) s.push(rod([x, .72, 3], [x, .72, 8], .4, m, NL), sph(x, .72, 8.4, .55, m, NN));
    return {w: 1, h: 1, solids: s}; };
  // the mail-maker's table (2x1): a table spread with a shirt of mail being made, coils of wire, a mandrel, the pliers,
  // heaps of rings in their dishes
  MODELS.hx_ringtable = (lk, sd) => { const s = []; table(s, .06, .2, 1.94, .82, 10.4, 'oak');
    s.push(box(.2, .3, 10.4, 1.1, .74, 10.7, 'steel', NL)); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) s.push(box(.24 + i*.11, .34 + j*.1, 10.7, .3 + i*.11, .38 + j*.1, 10.8, 'iron', NN));
    for (const [x, y] of [[1.35, .4], [1.65, .62]]) s.push(cyl(x, y, .12, 10.4, 10.8, 'oak', NL), ell(x, y, 11, .1, .1, .6, 'steel', NN));
    s.push(cyl(1.7, .34, .1, 10.4, 11.2, 'iron', {cut: [cyl(1.7, .34, .06, 10, 12, 'iron')]}), rod([1.2, .72, 10.6], [1.6, .76, 10.6], .4, 'iron', NN), rod([1.26, .26, 10.6], [1.4, .36, 10.6], .3, 'iron', NN));
    s.push(box(.2, .8, 4, 1, .84, 10.2, 'steel', NL));
    return {w: 2, h: 1, solids: s}; };
  // the barding horse (2x1): a wooden horse made to carry a warhorse's harness, dressed in its caparison of the guild's
  // colours, a steel chanfron on its face and the crupper's plate over its rump
  MODELS.hx_bardinghorse = (lk) => { const s = [], c = CL[lk & 3];      /* (redrawn 15 Dec: a horse first, its neck and head high, legs and tail showing; the cloth only on its back) */
    for (const x of [.42, 1.5]) for (const y of [.36, .64]) s.push(rod([x, y, 11.5], [x + (x < 1 ? -.1 : .1), y + (y < .5 ? -.06 : .06), 0], .95, 'oak', NL), cyl(x + (x < 1 ? -.1 : .1), y + (y < .5 ? -.06 : .06), .07, 0, 1, 'iron', NN));      // (four splayed legs, iron-shod)
    s.push(ell(.98, .5, 13.4, .74, .22, 2.6, 'oak'));      // the barrel of its body
    s.push(rod([1.5, .5, 14.2], [1.78, .5, 20.4], 2.2, 'oak'), rod([1.72, .5, 20.6], [1.97, .5, 17.6], 1.7, 'oak'), ell(1.74, .5, 20.8, .1, .09, 1.3, 'oak'));      // the neck reared high, the long head bowed forward, the poll
    s.push(cone(1.7, .43, .04, .01, 21.6, 23.4, 'oak', NL), cone(1.7, .57, .04, .01, 21.6, 23.4, 'oak', NL));      // its two ears
    for (let k = 0; k < 6; k++) s.push(rod([1.5 + k*.045, .5, 15.4 + k*1.0], [1.44 + k*.045, .5, 16.4 + k*1.0], .5, 'hx_pelt', NN));      // the mane down its neck
    s.push(rod([.24, .5, 14], [.1, .5, 11], .8, 'hx_pelt', NL), rod([.1, .5, 11], [.06, .5, 7.6], .55, 'hx_pelt', NL));      // the tail of horsehair
    s.push(obox([1.86, .5, 19.2], [.36, 0, -.93], [0, 1, 0], [.93, 0, .36], 2.8, 1.6, .35, 'steel'), ell(1.9, .5, 21.2, .05, .05, .4, 'gold', NN));      // the chanfron down its face, a boss on the brow
    s.push(box(.34, .26, 10.6, 1.56, .28, 14.2, c), box(.34, .72, 10.6, 1.56, .74, 14.2, c), ell(.95, .5, 15.6, .55, .26, .8, c, NL));      // the caparison on its back only, the legs below it free
    s.push(box(.36, .25, 10.4, 1.54, .29, 10.8, 'gold', NN), box(.36, .71, 10.4, 1.54, .75, 10.8, 'gold', NN), box(.86, .72, 11.4, 1.08, .76, 13.6, 'gold', NL));      // its gold hem and the guild's badge
    s.push(ell(.5, .5, 15.2, .18, .17, .6, 'steel'), ell(1.18, .5, 16.1, .2, .18, .9, 'leather'));      // the crupper's plate, the saddle's seat
    return {w: 2, h: 1, solids: s}; };
  // the fletcher's board (2x1): a long sloping board on trestles, shafts laid along it to be fletched, a bundle of shafts
  // stood in a sheaf, a pot of grey goose feathers, the glue pot warming on a little brazier
  MODELS.hx_fletchtable = (lk, sd) => { const s = [];
    for (const x of [.3, 1.7]) { s.push(rod([x - .1, .5, 9], [x + .1, .5, 9], .8, 'oak')); for (const y of [.24, .76]) s.push(rod([x, .5, 9], [x, y, 0], .6, 'oak', NL)); }
    s.push(obox([1, .5, 9.8], [1, 0, 0], [0, .97, .26], [0, -.26, .97], 18.6, 6, .6, 'newwood'));
    for (let k = 0; k < 5; k++) s.push(rod([.2, .32 + k*.09, 9.6 + k*.5], [1.6, .32 + k*.09, 9.6 + k*.5], .18, 'newwood', NN), box(1.45, .3 + k*.09, 9.9 + k*.5, 1.6, .34 + k*.09, 10.2 + k*.5, k % 2 ? 'hx_linen' : 'hx_pelt', NN));
    s.push(cyl(1.85, .2, .1, 0, 4, 'clay'), cyl(1.85, .2, .12, 4, 4.6, 'clay', NL));
    for (let k = 0; k < 6; k++) s.push(ell(1.85 + Math.cos(k)*.05, .2 + Math.sin(k)*.05, 5.6 + hh(sd, k, 1), .03, .03, 1.4, 'hx_linen', NN));
    s.push(cyl(.12, .82, .1, 0, 2.6, 'iron', NL), sph(.12, .82, 2.6, .8, 'ember', NN), cyl(.12, .82, .07, 3, 4.2, 'clay', NL));
    s.push(cyl(.12, .2, .09, 0, .6, 'rope', NL)); for (let k = 0; k < 7; k++) s.push(rod([.12 + Math.cos(k)*.05, .2 + Math.sin(k)*.05, 0], [.12 + Math.cos(k)*.08, .2 + Math.sin(k)*.08, 15], .2, 'newwood', NN));
    return {w: 2, h: 1, solids: s}; };
  // a ballista (3x2): the bolt-thrower on its trestle stand, under repair in the armoury: its stock pointed out along the
  // floor, the twisted-sinew springs in their frame, the arms out either side, the string wound back by the windlass and
  // a bolt in its groove
  MODELS.hx_ballista = (lk) => { const s = [];
    for (const x of [.8, 2.2]) for (const y of [.3, 1.6]) s.push(rod([1.5, .95, 7.6], [x, y, 0], .9, 'oak', NL));
    s.push(box(1.3, .7, 7, 1.7, 1.2, 8.4, 'oak'));
    s.push(box(1.38, .05, 8.4, 1.62, 1.95, 9.8, 'oak'), box(1.44, .05, 9.8, 1.56, 1.95, 10.1, 'iron', NL));
    s.push(box(1.08, 1.4, 7.4, 1.92, 1.6, 14, 'oak'), box(1.06, 1.38, 13.6, 1.94, 1.62, 14.6, 'iron', NL));
    for (const x of [1.22, 1.78]) s.push(cyl(x, 1.5, .08, 7.6, 14.6, 'rope'), cyl(x, 1.5, .1, 14.6, 15.2, 'iron', NL));
    for (const d of [-1, 1]) { const x0 = 1.5 + d*.28; s.push(rod([x0, 1.5, 11], [1.5 + d*1.3, 1.1, 11.4], .8, 'oak'), sph(1.5 + d*1.3, 1.1, 11.4, .6, 'iron', NL), rod([1.5 + d*1.3, 1.1, 11.4], [1.5, .3, 10.4], .18, 'rope', NN)); }
    s.push(rod([1.5, .2, 10.4], [1.5, 1.98, 10.4], .45, 'iron', NN), cone(1.5, 1.98, .04, .005, 10.1, 10.7, 'steel', NL));
    s.push(rod([1.2, .16, 9.8], [1.8, .16, 9.8], .9, 'oak', NL)); for (const x of [1.2, 1.8]) for (let k = 0; k < 2; k++) s.push(rod([x, .16, 9.8], [x, .16 + Math.cos(k*1.6)*.18, 9.8 + Math.sin(k*1.6 + .8)*3.4], .4, 'oak', NN));
    return {w: 3, h: 2, solids: s}; };

  /* ---- the chapel */
  // the sedilia (3x1): three stone seats let into the wall under cusped heads on slender shafts, a hood mould over all,
  // a cushion on the celebrant's seat
  MODELS.hx_sedilia = (lk) => { const s = [];
    s.push(box(0, 0, 0, 3, .3, 30, 'hallstone'), box(-.02, 0, 0, 3.02, .36, 1.2, 'pale', NL));
    for (let k = 0; k < 3; k++){ const x = .5 + k; s.push(box(x - .44, .3, 0, x + .44, .82, 7, 'hallstone'), box(x - .46, .3, 6.4, x + .46, .86, 7.4, 'pale', NL), box(x - .42, .28, 7.4, x + .42, .32, 18, 'quarterstone', NL));
      s.push(gable(x - .44, .3, x + .44, .5, 18, 24, 'y', 'pale'), sph(x, .52, 24.6, .9, 'pale', NN));
      for (const d of [-.26, 0, .26]) s.push(sph(x + d, .52, 19.6 - Math.abs(d)*6, .5, 'pale', NN)); }
    for (const x of [0, 1, 2, 3]) s.push(cyl(Math.min(2.94, Math.max(.06, x)), .62, .06, 7.4, 18, 'marble'), box(Math.min(2.86, Math.max(0, x - .08)), .52, 18, Math.min(3, Math.max(.14, x + .08)), .7, 19, 'pale', NL));
    s.push(box(-.04, .26, 25.6, 3.04, .5, 27, 'pale'), box(.08, .26, 27, 2.92, .4, 28.4, 'hallstone', NL));
    cushion(s, .12, .36, .88, .8, 7.4, lk & 1 ? 'navy' : 'crimson');
    return {w: 3, h: 1, solids: s, dims: {seat: 7.4}}; };
  // the hearse (2x1): a triangular frame of iron set on a stand, candles along its two sloped sides to be put out one by
  // one through the long night's office
  MODELS.hx_candlehearse = (lk) => { const s = [box(.2, .3, 0, 1.8, .7, 1.4, 'stone'), box(.9, .42, 1.4, 1.1, .58, 10, 'iron')];
    s.push(rod([.15, .5, 10], [1.85, .5, 10], .6, 'iron'), rod([.15, .5, 10], [1, .5, 24], .6, 'iron'), rod([1.85, .5, 10], [1, .5, 24], .6, 'iron'), sph(1, .5, 24.6, .8, 'gold', NL));
    for (let k = 0; k < 7; k++){ const t = (k + .5)/7, xl = .15 + .85*t, xr = 1.85 - .85*t, z = 10 + 14*t; if (k < 6){ candle(s, xl, .5, z + .4, 2); candle(s, xr, .5, z + .4, 2); } }
    for (const x of [.4, .8, 1.2, 1.6]) s.push(sph(x, .5, 10.6, .5, 'gold', NN));
    return {w: 2, h: 1, solids: s}; };
  // the stones of the fallen (2x1): three upright memorial stones of the Company's dead in a kerbed bed of gravel, names
  // cut in each, their tops worn, a wreath leaned on one and a candle in a lantern before them
  MODELS.hx_fallenstones = (lk, sd) => { const s = [box(.02, .08, 0, 1.98, .8, .6, 'stone'), box(.06, .12, .6, 1.94, .76, .9, 'rstone2', NL)];
    for (let k = 0; k < 3; k++){ const x = .36 + k*.64, h = 13 + 3*hh(sd, k, 1) + (k === 1 ? 3 : 0), wd = .22;
      s.push(box(x - wd, .24, .9, x + wd, .42, h, 'rstone3'), ell(x, .33, h, wd, .09, 2 + hh(sd, k, 2), 'rstone3'), box(x - wd - .03, .2, .9, x + wd + .03, .46, 2.4, 'rstone3', NL));
      for (let j = 0; j < 3; j++) s.push(box(x - .12 + .02*hh(sd, k, j + 3), .42, h - 3.6 - j*1.6, x + .12 - .02*hh(sd, k, j + 5), .43, h - 3.2 - j*1.6, 'soot', NN));
      s.push(box(x - .14, .42, h - 1.6, x + .14, .43, h - .9, 'gold', NN)); }
    s.push(ell(1, .5, 6, .2, .05, 2.2, 'hx_herb', {cut: [ell(1, .5, 6, .12, .1, 1.3, 'hx_herb')]}), sph(.86, .52, 5, .5, 'crimson', NN), sph(1.14, .52, 7, .5, 'crimson', NN));
    s.push(box(1.62, .6, .9, 1.78, .74, 3.6, 'iron', NL), box(1.64, .62, 1.2, 1.76, .72, 3.2, 'lampglass', NN), sph(1.7, .67, 2.2, .55, 'fire', NN), cone(1.7, .67, .08, .01, 3.6, 4.6, 'iron', NL));
    return {w: 2, h: 1, solids: s}; };

  /* ---- the infirmary */
  // the curtained bed (2x1): an infirmary bed under a tester on four posts, its curtains drawn back to the head and foot,
  // clean linen, a bolster and a coverlet
  MODELS.hx_curtainbed = (lk) => { const s = [], c = lk & 1 ? 'cream' : 'hx_linen';
    for (const x of [.08, 1.92]) for (const y of [.1, .9]) s.push(box(x - .05, y - .05, 0, x + .05, y + .05, 24, 'oak'));
    s.push(box(.06, .08, 2, 1.94, .92, 4.2, 'oak'), box(.1, .12, 4.2, 1.9, .88, 6, 'hx_linen'), box(.6, .1, 6, 1.92, .9, 6.8, 'navy'), box(.6, .1, 6.8, .72, .9, 7.2, 'hx_linen', NL));
    s.push(ell(.3, .5, 6.6, .18, .32, 1.1, 'hx_linen'), box(.02, .08, 0, .1, .92, 11, 'oak'));
    s.push(box(.03, .05, 23, 1.97, .95, 24.6, 'oak'), box(.03, .05, 21.4, 1.97, .08, 23, c, NL), box(.03, .92, 21.4, 1.97, .95, 23, c, NL));
    for (const [x0, x1] of [[.03, .34], [1.68, 1.97]]) for (const y of [.06, .9]) s.push(box(x0, y, 4, x1, y + .04, 21.4, c, NL), box(x0 + .04, y - .01, 12, x1 - .04, y + .05, 13, c, NN));
    return {w: 2, h: 1, solids: s}; };
  // the surgeon's table (2x1): a stout table padded with leather, its straps, a bowl and a bucket under it, the knives
  // and saws laid on a tray stand at its foot
  MODELS.hx_surgerytable = (lk) => { const s = []; table(s, .06, .16, 1.6, .84, 11, 'oak');
    s.push(box(.1, .2, 11, 1.56, .8, 11.8, 'leather'), ell(.3, .5, 12.2, .14, .22, .7, 'leather', NL));
    for (const x of [.6, 1.2]) s.push(box(x - .05, .14, 9.6, x + .05, .86, 12, 'chestnut', NL), box(x - .04, .84, 9.6, x + .04, .86, 10.4, 'iron', NN));
    s.push(cone(.8, .5, .14, .18, 0, 3, 'oak'), cyl(.8, .5, .19, 1.4, 1.9, 'iron', NL));
    s.push(cyl(1.82, .5, .04, 0, 10.4, 'iron', NL), box(1.66, .34, 10.4, 1.98, .66, 10.8, 'hx_pewter'));
    for (let k = 0; k < 4; k++) s.push(box(1.7 + k*.07, .4, 10.8, 1.73 + k*.07, .6, 11, k % 2 ? 'steel' : 'oak', NN));
    s.push(cyl(1.3, .3, .1, 11.8, 12.6, 'hx_pewter', NL));
    return {w: 2, h: 1, solids: s}; };
  // the great mortar: a stone mortar on a sawn stump, its long pestle in it, a bowl of herbs waiting by
  MODELS.hx_mortarstand = (lk) => { const s = [cyl(.45, .5, .3, 0, 6, 'bark'), cyl(.45, .5, .28, 6, 6.2, 'newwood', NL)];
    s.push(cone(.45, .5, .22, .3, 6.2, 10, 'rstone3', {cut: [cone(.45, .5, .12, .22, 7.8, 11, 'rstone3')]}), ell(.45, .5, 8.2, .18, .18, .5, lk & 1 ? 'hx_herb' : 'ochre', NN));
    s.push(rod([.45, .5, 8], [.56, .58, 17], .9, 'pale'), sph(.45, .5, 8.2, 1.1, 'pale', NL));
    s.push(cyl(.82, .82, .12, 0, 1.4, 'clay'), ell(.82, .82, 1.5, .1, .1, .6, 'hx_herb', NL));
    return {w: 1, h: 1, solids: s}; };
  // the splint rack: a wall rack of splints and crutches, bandage rolls on its shelf, a pair of crutches leant against it
  MODELS.hx_splintrack = (lk) => { const s = [box(.06, .06, 0, .94, .18, 20, 'oak'), box(.04, .04, 20, .96, .22, 21, 'oak', NL), box(.08, .18, 13, .92, .5, 13.8, 'oak')];
    for (let k = 0; k < 6; k++) s.push(box(.14 + k*.12, .18, 2, .2 + k*.12, .26, 12, 'newwood', NL));
    s.push(box(.08, .2, 3, .92, .3, 3.8, 'oak', NL));
    for (let k = 0; k < 5; k++) s.push(rod([.2 + k*.15, .22, 14.4], [.2 + k*.15, .44, 14.4], 1, 'hx_linen', k % 2 ? NL : {}));
    for (const x of [.3, .62]) s.push(rod([x, .7, 0], [x + .04, .3, 19], .5, 'oak'), rod([x - .06, .4, 16], [x + .14, .4, 16], .6, 'leather', NL));
    return {w: 1, h: 1, solids: s}; };
  // the sick chair: a high-backed chair on two great wheels and a little one before, a rug over its seat, pushed about the
  // ward by its handles
  MODELS.hx_sickchair = (lk) => { const s = [], c = CL[lk & 3];
    for (const x of [.1, .9]) wheel(s, x, .45, 5.4, 5.4, 'oak');
    s.push(cyl(.5, .9, .04, 0, 2.2, 'iron', NL)); disc(s, .5, .9, 1.2, 1.2, 'x', .06, 'iron');
    s.push(box(.18, .2, 5.2, .82, .84, 6.4, 'oak'), box(.2, .22, 6.4, .8, .82, 7.2, c, NL), box(.18, .1, 5.2, .82, .24, 19, 'hx_wicker'), box(.16, .08, 19, .84, .26, 20, 'oak', NL));
    for (const x of [.16, .78]) s.push(box(x, .2, 6.4, x + .06, .8, 10.4, 'oak', NL));
    s.push(rod([.2, .06, 17], [.2, .02, 18.4], .5, 'oak', NN), rod([.8, .06, 17], [.8, .02, 18.4], .5, 'oak', NN), box(.2, .82, 2, .8, .96, 2.4, 'oak', NL));
    s.push(box(.22, .62, 3, .78, .86, 7.4, c, NL));
    return {w: 1, h: 1, solids: s, dims: {seat: 7.2}}; };

  /* ---- the barracks and the soldiers' lodgings */
  // the dice barrel: a barrel stood on end for a table, dice, cards and a few coins on its head, a tankard by them
  MODELS.hx_dicebarrel = (lk, sd) => { const s = []; caskUp(s, .5, .5, 0, .3, 8);
    for (let k = 0; k < 3; k++) s.push(box(.36 + .12*k, .4 + .08*hh(sd, k, 1), 8, .4 + .12*k, .44 + .08*hh(sd, k, 1), 8.6, 'hx_bone', NN));
    for (let k = 0; k < 4; k++) s.push(box(.32 + .08*k, .56, 8, .44 + .08*k, .62, 8.15, k % 2 ? 'hx_paper' : 'crimson', NN));
    for (let k = 0; k < 3; k++) s.push(cyl(.62 + .04*k, .36, .04, 8, 8.3 + .2*k, 'gold', NN));
    tank(s, .7, .6, 8);
    return {w: 1, h: 1, solids: s}; };
  // the kit rack: a soldier's rack against the wall, his cloak and pack on its pegs, a helm on its top and his shield
  // stood at its foot
  MODELS.hx_kitrack = (lk) => { const s = [], c = CL[lk & 3]; s.push(box(.1, .06, 0, .9, .16, 22, 'oak'), box(.06, .04, 22, .94, .2, 23, 'oak', NL), box(.1, .16, 15, .9, .4, 15.8, 'oak'));
    for (const x of [.3, .7]) s.push(rod([x, .16, 13], [x, .3, 13.4], .4, 'oak', NL));
    s.push(box(.18, .18, 4, .42, .3, 13, c), ell(.3, .24, 13, .12, .06, 1, c, NL), ell(.7, .28, 10.6, .16, .12, 2.6, 'canvas'), box(.64, .38, 9, .76, .4, 11, 'leather', NN));
    s.push(ell(.5, .28, 17, .16, .15, 1.6, 'steel'), cyl(.5, .28, .17, 15.8, 16.4, 'steel', NL), box(.48, .4, 16, .52, .44, 17.4, 'steel', NN));
    s.push(ell(.5, .56, 4, .3, .04, 4, c), ell(.5, .58, 4, .08, .02, 1.2, 'gold', NN));
    return {w: 1, h: 1, solids: s}; };
  // the scouring barrel: a barrel of sand slung on an axle in a cradle, cranked round to scour the rust from mail, the
  // sand heaped below it
  MODELS.hx_scourbarrel = (lk, sd) => { const s = [];
    for (const x of [.12, .88]) s.push(box(x - .05, .3, 0, x + .05, .7, 10, 'oak'), box(x - .08, .2, 0, x + .08, .8, 1, 'oak', NL));
    s.push(rod([.2, .5, 8.6], [.8, .5, 8.6], 4.6, 'oak'), rod([.3, .5, 8.6], [.32, .5, 8.6], 4.9, 'iron', NL), rod([.68, .5, 8.6], [.7, .5, 8.6], 4.9, 'iron', NL));
    s.push(rod([.05, .5, 8.6], [.95, .5, 8.6], .4, 'iron', NN), rod([.95, .5, 8.6], [.95, .5, 12.6], .4, 'iron', NL), rod([.95, .5, 12.6], [.99, .5, 12.6], .6, 'oak', NL));
    heap(s, .25, .25, .75, .8, 1.4, 'hx_sand', sd, 6);
    return {w: 1, h: 1, solids: s}; };
  // the straw ticks put up (2x1): the spare straw pallets rolled and stacked on a low staging, folded blankets on them
  MODELS.hx_strawticks = (lk, sd) => { const s = [box(.06, .12, 0, 1.94, .88, 1.2, 'oak')];
    for (let k = 0; k < 3; k++) s.push(rod([.12, .26 + k*.24, 3], [1.88, .26 + k*.24, 3], 2, 'straw', k % 2 ? NL : {}));
    for (let k = 0; k < 2; k++) s.push(rod([.18, .38 + k*.24, 6.6], [1.82, .38 + k*.24, 6.6], 1.9, 'straw', k ? NL : {}));
    for (let k = 0; k < 3; k++) s.push(box(.3 + k*.5, .3, 8.4 + (k & 1)*.2, .7 + k*.5, .7, 9.4 + k*.4, CL[(k + lk) & 3], NL));
    for (const x of [.4, 1.6]) s.push(rod([x, .1, 3], [x, .1, 8], .2, 'rope', NN));
    return {w: 2, h: 1, solids: s}; };
  // the duty desk (2x1): the sergeant's standing desk with its roster pinned on a board behind it, the duty book open,
  // a sand-glass and the watch lantern
  MODELS.hx_dutydesk = (lk, sd) => { const s = [];
    s.push(box(.1, .2, 0, 1.3, .7, 11.4, 'oak'), obox([.7, .56, 12.2], [1, 0, 0], [0, -.9, .44], [0, .44, .9], 11.6, 3.6, .6, 'oak'));
    for (let k = 0; k < 3; k++) s.push(box(.16, .7, 1.6 + k*3.2, 1.24, .72, 4.2 + k*3.2, 'oak', NL));
    s.push(box(.4, .5, 12.6, .9, .6, 13, 'hx_paper', NN), box(.64, .5, 12.6, .66, .6, 13.2, BK[lk & 7], NN));
    s.push(box(1.42, .44, 0, 1.52, .56, 24, 'oak'), box(1.2, .52, 14, 1.92, .58, 22, 'wood'));
    for (let k = 0; k < 4; k++) s.push(box(1.26 + (k & 1)*.32, .58, 15 + (k >> 1)*3.4, 1.54 + (k & 1)*.32, .59, 17.8 + (k >> 1)*3.4, 'hx_paper', NN));
    s.push(cyl(.24, .34, .06, 11.4, 11.8, 'oak', NL), cone(.24, .34, .05, .01, 11.8, 12.8, 'lampglass', NN), cone(.24, .34, .01, .05, 12.8, 13.8, 'hx_sand', NN), cyl(.24, .34, .06, 13.8, 14.2, 'oak', NL));
    s.push(box(1.1, .26, 11.4, 1.26, .42, 13.6, 'iron', NL), sph(1.18, .34, 12.4, .6, 'fire', NN));
    return {w: 2, h: 1, solids: s}; };

  /* ---- the captains' rooms, the keep, the dormer and the guest house */
  // the campaign bed (2x1): a captain's folding bed on its crossed legs, the canvas laced taut, a rolled blanket, his
  // sword belt hung on its end
  MODELS.hx_campaignbed = (lk) => { const s = [], c = CL[lk & 3];
    for (const x of [.2, 1, 1.8]) for (const d of [-1, 1]) s.push(rod([x - .1*d, .1, 0], [x + .1*d, .1, 5], .5, 'oak', NL), rod([x - .1*d, .9, 0], [x + .1*d, .9, 5], .5, 'oak', NL));
    s.push(rod([.08, .1, 5], [1.92, .1, 5], .7, 'oak'), rod([.08, .9, 5], [1.92, .9, 5], .7, 'oak'), box(.1, .12, 4.4, 1.9, .88, 5.2, 'canvas'));
    s.push(rod([.32, .14, 6.2], [.32, .86, 6.2], 1.3, c), ell(1.1, .5, 5.6, .7, .36, .5, c, NL), rod([1.94, .2, 5], [1.96, .3, 1.4], .3, 'leather', NN), box(1.93, .3, .6, 1.99, .36, 3, 'steel', NN));
    return {w: 2, h: 1, solids: s}; };
  // the campaign chest (2x1): a captain's chest of drawers in two halves, brass-cornered with sunk handles, his writing
  // slope open on it, and his portmanteau beside
  MODELS.hx_campaignchest = (lk) => { const s = [], m = lk & 1 ? 'chestnut' : 'oak';
    s.push(box(.08, .2, 0, 1.2, .78, 4.6, m), box(.08, .2, 4.8, 1.2, .78, 9.4, m), box(.1, .2, 4.6, 1.18, .76, 4.8, 'brass', NL));
    for (let k = 0; k < 4; k++){ const z = .6 + k*2.2 + (k > 1 ? .4 : 0); s.push(box(.14, .78, z, 1.14, .79, z + 1.8, m, NL)); for (const x of [.4, .82]) s.push(box(x - .06, .79, z + .7, x + .06, .8, z + 1.1, 'brass', NN)); }
    for (const x of [.08, 1.16]) for (const z of [0, 4.8]) s.push(box(x, .18, z, x + .04, .8, z + .6, 'brass', NL));
    s.push(box(.3, .3, 9.4, 1, .7, 10, 'chestnut'), obox([.65, .45, 11.2], [1, 0, 0], [0, -.8, .6], [0, .6, .8], 6.6, 3, .3, 'chestnut', NL), box(.4, .36, 10, .5, .4, 10.6, 'hx_paper', NN));
    s.push(box(1.32, .3, 0, 1.92, .72, 5.6, 'leather'), ell(1.62, .51, 5.6, .3, .21, 1.6, 'leather', NL), box(1.58, .28, 4, 1.66, .74, 6.4, 'chestnut', NL));
    return {w: 2, h: 1, solids: s}; };
  // the shaving stand: a turned pole with a looking glass on its arm at the eye, a basin in its ring below, the razor and
  // strop hung from it
  MODELS.hx_shavingstand = (lk) => { const s = [];
    for (const a of [.4, 2.5, 4.6]) s.push(rod([.5 + Math.cos(a)*.28, .5 + Math.sin(a)*.28, 0], [.5, .5, 2], .5, 'oak', NL));
    s.push(cyl(.5, .5, .04, 2, 22, 'oak'), cyl(.5, .5, .2, 11, 11.6, 'brass', NL), cone(.5, .5, .1, .2, 11, 12.6, 'hx_pewter', {cut: [cone(.5, .5, .06, .16, 11.6, 13.4, 'hx_pewter')]}));
    s.push(box(.36, .44, 18, .64, .5, 22, 'oak'), box(.38, .5, 18.3, .62, .51, 21.7, 'lampglass', NN), sph(.5, .5, 22.6, .6, 'oak', NL));
    s.push(box(.56, .5, 13, .6, .54, 17, 'leather', NN), rod([.44, .54, 16], [.4, .54, 14.6], .25, 'steel', NN));
    return {w: 1, h: 1, solids: s}; };
  // the hip bath: a high-backed copper bath of hot water, a towel over its rim, a can by it for the water
  MODELS.hx_hipbath = (lk) => { const s = [];
    s.push(ell(.5, .52, 2.2, .34, .32, 2.6, 'hx_copper'), cyl(.5, .52, .3, 0, 2.2, 'hx_copper'), cyl(.5, .52, .32, 2.2, 5.2, 'hx_copper', {cut: [cyl(.5, .52, .27, 3.6, 9, 'hx_copper')]}), cyl(.5, .52, .27, 3, 4.4, 'hx_hotwater', NN));
    s.push(ell(.5, .28, 6.4, .28, .1, 4.4, 'hx_copper', {cut: [box(-1, .3, 0, 2, 2, 20, 'hx_copper')]}), cyl(.5, .52, .33, 5, 5.5, 'brass', NL));
    s.push(box(.78, .4, 2.4, .86, .7, 5.6, 'hx_linen', NL), cone(.88, .88, .08, .06, 0, 3, 'hx_copper'), rod([.88, .88, 2.6], [.96, .8, 3.2], .3, 'hx_copper', NL));
    return {w: 1, h: 1, solids: s}; };
  // the cloak stand: a turned stand on its cross feet, cloaks and a hood hung on its pegs, a hat atop, a sword belt
  MODELS.hx_cloakstand = (lk) => { const s = [], c = CL[(lk + 1) & 3], c2 = CL[(lk + 3) & 3];
    s.push(rod([.15, .5, .4], [.85, .5, .4], .7, 'oak', NL), rod([.5, .15, .4], [.5, .85, .4], .7, 'oak', NL), cyl(.5, .5, .05, 0, 24, 'oak'), sph(.5, .5, 24.4, .7, 'oak', NL));
    for (const a of [0, 1.57, 3.14, 4.71]) s.push(rod([.5, .5, 21], [.5 + Math.cos(a)*.16, .5 + Math.sin(a)*.16, 22.4], .3, 'oak', NL));
    s.push(ell(.36, .5, 13, .14, .16, 8, c), ell(.64, .52, 14.4, .12, .14, 7.4, c2), ell(.5, .62, 20.6, .1, .08, 1.6, c2, NL));
    s.push(cyl(.5, .5, .2, 24.4, 24.8, 'leather', NL), cone(.5, .5, .11, .08, 24.8, 26.4, 'leather', NL));
    s.push(rod([.6, .36, 20.6], [.66, .34, 10], .3, 'leather', NN), box(.64, .3, 8, .7, .36, 15, 'steel', NN));
    return {w: 1, h: 1, solids: s}; };
  // the day bed (2x1): a carved couch with a scrolled end and a low back along its length, cushions and a fur thrown on it
  MODELS.hx_daybed = (lk) => { const s = [], c = CL[(lk + 2) & 3];
    for (const x of [.12, 1.88]) for (const y of [.24, .82]) s.push(cyl(x, y, .05, 0, 4, 'oak', NL));
    s.push(box(.06, .18, 3.6, 1.94, .88, 5, 'oak'), box(.08, .2, 5, 1.92, .86, 6.2, c));
    s.push(box(.06, .14, 5, 1.94, .3, 11, 'oak'), box(.04, .12, 11, 1.96, .32, 12, 'oak', NL));
    s.push(box(.04, .14, 3.6, .2, .88, 12, 'oak'), rod([.12, .2, 13], [.12, .86, 13], 1.8, 'oak', NL));
    s.push(ell(.4, .54, 7.4, .16, .28, 1.4, c, NL), ell(1.4, .56, 6.6, .44, .28, .6, lk & 2 ? 'hx_fur' : 'hx_pelt', NL));
    return {w: 2, h: 1, solids: s, dims: {seat: 6.6}}; };
  // the council table (2x2): a round oak table on a stout carved pedestal and claw feet, a map spread on it held flat by a
  // candlestick and a cup, a horn of ink and a dagger pinning a letter
  MODELS.hx_councilround = (lk, sd) => { const s = [];
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + Math.PI/4; s.push(rod([1, 1, 2.6], [1 + Math.cos(a)*.6, 1 + Math.sin(a)*.6, .5], 1.2, 'oak', NL), sph(1 + Math.cos(a)*.62, 1 + Math.sin(a)*.62, .6, .9, 'oak', NN)); }
    s.push(cyl(1, 1, .18, 1, 9.6, 'oak'), sph(1, 1, 5, 2.6, 'oak', NL), cone(1, 1, .2, .5, 9.2, 10, 'oak', NL), cyl(1, 1, .88, 10, 11, 'oak'));
    s.push(box(.6, .66, 11, 1.4, 1.26, 11.2, 'hx_paper', NL)); for (let k = 0; k < 5; k++) s.push(box(.66 + k*.14, .7 + .1*hh(sd, k, 1), 11.2, .72 + k*.14, .76 + .1*hh(sd, k, 1), 11.3, k % 2 ? 'blue' : 'turf', NN));
    stick(s, .62, .7, 11); s.push(cyl(1.38, 1.22, .05, 11.2, 12.4, 'gold', NL), cone(1.3, .64, .03, .06, 11, 12.2, 'hx_bone', NL), rod([1.6, 1, 11.4], [1.78, 1.1, 11.8], .25, 'steel', NN));
    return {w: 2, h: 2, solids: s}; };
  // the easel: an easel on its three legs with a portrait of the guild's master in hand, half painted, the paint box open
  // on its little table, brushes stood in a jar
  MODELS.hx_easel = (lk) => { const s = [];
    s.push(rod([.25, .6, 0], [.5, .48, 24], .5, 'oak'), rod([.75, .6, 0], [.5, .48, 24], .5, 'oak'), rod([.5, .18, 0], [.5, .44, 22], .5, 'oak', NL), rod([.22, .62, 8], [.78, .62, 8], .5, 'oak', NL));
    s.push(obox([.5, .6, 14.4], [1, 0, 0], [0, -.2, .98], [0, .98, .2], 6.6, 6.4, .5, 'gold'), obox([.5, .61, 14.4], [1, 0, 0], [0, -.2, .98], [0, .98, .2], 5.6, 5.4, .5, lk & 1 ? 'navy' : 'olive', NL));
    s.push(ell(.5, .64, 15, .1, .02, 2.4, 'skin', NN), ell(.5, .64, 12.4, .16, .02, 1.6, 'crimson', NN), ell(.5, .645, 16.6, .1, .02, .8, 'chestnut', NN));
    s.push(box(.7, .76, 0, .96, .96, 8, 'oak', NL), box(.68, .74, 8, .98, .98, 8.6, 'oak'), box(.72, .78, 8.6, .94, .94, 9.2, 'hx_bone', NL));
    for (const [x, y, m] of [[.76, .82, 'crimson'], [.84, .84, 'blue'], [.9, .9, 'ochre']]) s.push(sph(x, y, 9.3, .4, m, NN));
    s.push(cyl(.8, .88, .05, 8.6, 9.8, 'clay', NL), rod([.8, .88, 9.6], [.78, .86, 11.4], .15, 'oak', NN));
    return {w: 1, h: 1, solids: s}; };

  /* ---- the gate lodge */
  // the gate winch (2x1): the portcullis's windlass against the lodge wall, a great drum on its axle between two cheeks,
  // the chains wound on it running up through the floor above, a ratchet and pawl, a spoked capstan wheel at each end
  MODELS.hx_gatewinch = (lk) => { const s = [];
    for (const x of [.3, 1.7]){ s.push(box(x - .1, .2, 0, x + .1, .8, 2, 'oak'), box(x - .08, .44, 2, x + .08, .56, 13, 'oak'), rod([x, .5, 2], [x, .24, 12], .9, 'oak', NL), rod([x, .5, 2], [x, .76, 12], .9, 'oak', NL)); }
    s.push(rod([.1, .5, 11], [1.9, .5, 11], .8, 'iron'), rod([.42, .5, 11], [1.58, .5, 11], 3.6, 'oak'));
    for (let k = 0; k < 8; k++) s.push(rod([.5 + k*.14, .5, 7.3], [.5 + k*.14, .5, 14.7], .55, 'iron', NN));
    for (const x of [.8, 1.2]) s.push(rod([x, .32, 14], [x, .28, 36], .45, 'iron', NL));
    for (const x of [.04, 1.96]) { disc(s, x, .5, 11, 1, 'x', .1, 'iron', NL); for (let k = 0; k < 4; k++){ const a = k*Math.PI/4; s.push(rod([x, .5 - Math.cos(a)*.3, 11 - Math.sin(a)*5.8], [x, .5 + Math.cos(a)*.3, 11 + Math.sin(a)*5.8], .45, 'oak', NL)); } }
    disc(s, .5, .5, 11, 4.2, 'x', .06, 'iron'); s.push(rod([.4, .7, 12.4], [.46, .62, 14.8], .4, 'iron', NL));
    return {w: 2, h: 1, solids: s}; };
  // the porter's chair: a hooded chair of studded leather, its arched hood over the sitter's head against the draught
  // from the gate, a lantern hung on its side
  MODELS.hx_porterschair = (lk) => { const s = [], m = lk & 1 ? 'chestnut' : 'leather';
    s.push(box(.12, .2, 0, .88, .86, 6.6, m), box(.16, .3, 6.6, .84, .84, 7.4, m, NL));
    s.push(box(.1, .1, 0, .9, .28, 22, m), box(.1, .1, 6.6, .22, .86, 22, m), box(.78, .1, 6.6, .9, .86, 22, m));
    s.push(ell(.5, .48, 22, .42, .4, 5, m, {cut: [box(-1, -1, 0, 2, 2, 22, m)]}));
    for (let k = 0; k < 7; k++) s.push(sph(.16 + k*.11, .87, 5.6, .3, 'brass', NN), sph(.1 + (k & 1)*.8, .87, 8 + (k >> 1)*3.4, .3, 'brass', NN));
    s.push(box(.9, .5, 10, 1, .62, 13, 'iron', NL), box(.91, .52, 10.4, .99, .6, 12.6, 'lampglass', NN));
    return {w: 1, h: 1, solids: s, dims: {seat: 7.4}}; };
  // the lantern shelf (2x1): a long shelf against the lodge's wall with the Quarter's lanterns standing ready, a can of oil,
  // the trimming box, and the long pole with its hook
  MODELS.hx_lanternshelf = (lk, sd) => { const s = [];
    for (const x of [.1, 1.9]) s.push(box(x - .05, .08, 0, x + .05, .3, 17, 'oak'));
    for (const z of [8, 16]) s.push(box(.04, .06, z, 1.96, .48, z + .8, 'oak'));
    for (let k = 0; k < 4; k++){ for (const z of [8.8, 16.8]){ if (z > 10 && hh(sd, k, 3) < .3) continue; const x = .3 + k*.46; s.push(box(x - .1, .18, z, x + .1, .38, z + .5, 'iron', NL), box(x - .08, .2, z + .5, x + .08, .36, z + 3.6, 'lampglass'), pent(x - .12, .16, x + .12, .4, z + 4.8, z + 3.6, 'y', 'iron', NL), rod([x, .28, z + 4.8], [x, .28, z + 5.8], .3, 'iron', NN)); } }
    s.push(cyl(1.7, .7, .1, 0, 3, 'hx_copper'), cone(1.7, .7, .1, .03, 3, 4.4, 'hx_copper', NL), box(.2, .5, 0, .6, .8, 2, 'oak'), rod([1.98, .7, 0], [1.94, .5, 28], .4, 'oak'), rod([1.94, .5, 28], [1.9, .45, 29], .3, 'iron', NN));
    return {w: 2, h: 1, solids: s}; };

  /* ---- the stables and the menagerie */
  // the hay rack and manger (2x1): an oak manger on posts along the stall's wall, the iron hay rack sloping above it full
  MODELS.hx_hayrack = (lk, sd) => { const s = [];
    for (const x of [.1, 1.9]) s.push(box(x - .06, .1, 0, x + .06, .72, 7.6, 'oak'));
    s.push(box(.04, .3, 4, 1.96, .76, 7.6, 'oak', {cut: [box(.1, .36, 5, 1.9, .7, 9, 'oak')]}), ell(1, .53, 5.4, .8, .14, .8, 'hay', NL));
    s.push(box(.04, .04, 8, 1.96, .14, 20, 'oak'), rod([.04, .16, 20], [1.96, .16, 20], .6, 'iron', NL), rod([.04, .5, 10], [1.96, .5, 10], .5, 'iron', NL));
    for (let k = 0; k < 10; k++){ const x = .14 + k*.19; s.push(rod([x, .5, 10], [x, .16, 20], .25, 'iron', NN)); }
    for (let k = 0; k < 7; k++) s.push(ell(.2 + k*.26, .28 + .06*hh(sd, k, 1), 15 + 2*hh(sd, k, 2), .16, .1, 3.4, 'hay', NL));
    return {w: 2, h: 1, solids: s}; };
  // the corn bin (2x1): a long bin of oats and barley in three parts, its lids hinged at the back, one open with the scoop
  MODELS.hx_cornbin = (lk) => { const s = [];
    s.push(box(.06, .2, 0, 1.94, .84, 8.6, 'oak', {cut: [box(.12, .26, 6, 1.88, .78, 12, 'oak')]}), box(.12, .26, 6, 1.88, .78, 7, 'oak', NL));
    for (const x of [.66, 1.3]) s.push(box(x - .03, .2, 0, x + .03, .84, 8.6, 'oak', NL));
    s.push(ell(.36, .52, 7.6, .26, .24, .8, 'straw', NL), ell(1, .52, 7.6, .26, .24, .8, 'ochre', NL));
    s.push(box(.06, .18, 8.6, 1.32, .84, 9.2, 'oak'), box(1.32, .1, 8.6, 1.94, .2, 16, 'oak'));
    for (const x of [.36, 1, 1.62]) s.push(box(x - .1, .84, 6.6, x + .1, .86, 7.4, 'iron', NN));
    s.push(cyl(1.6, .5, .1, 6.6, 7.6, 'hx_pewter'), rod([1.6, .5, 7.2], [1.84, .62, 8], .3, 'oak', NL));
    return {w: 2, h: 1, solids: s}; };
  // the farrier's stocks (2x1): four stout posts with rails along either side to stand a horse in for shoeing, the cross
  // pole at its head, a leg strap on its roller, the farrier's box of shoes and nails at its foot
  MODELS.hx_shoeingstocks = (lk) => { const s = [];
    for (const x of [.1, 1.9]) for (const y of [.1, .9]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, 16, 'oak'), sph(x, y, 16.6, .9, 'oak', NL));
    for (const y of [.1, .9]) s.push(box(.1, y - .04, 11, 1.9, y + .04, 12.4, 'oak'), box(.1, y - .03, 5, 1.9, y + .03, 6, 'oak', NL));
    s.push(rod([.1, .1, 15], [.1, .9, 15], .9, 'oak'), rod([1.9, .1, 9], [1.9, .9, 9], 1.4, 'oak', NL), box(1.86, .44, 6.4, 1.94, .56, 9, 'leather', NN));
    s.push(box(.6, .38, 0, 1.2, .62, 2.6, 'oak'), rod([.62, .5, 3.4], [1.18, .5, 3.4], .35, 'oak', NL));
    for (const x of [.7, .84, .98]) s.push(ell(x, .5, 2.8, .05, .05, .3, 'iron', NN));
    return {w: 2, h: 1, solids: s}; };
  // the songbird's cage: a tall domed cage of wire on a turned stand, a bird on its perch, its seed cup
  MODELS.hx_birdcage = (lk) => { const s = [];
    s.push(cyl(.5, .5, .2, 0, .8, 'oak'), cyl(.5, .5, .04, .8, 11, 'oak'), cyl(.5, .5, .2, 11, 11.6, 'brass'));
    for (let k = 0; k < 10; k++){ const a = k*Math.PI/5; s.push(rod([.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, 11.6], [.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, 17], .14, 'brass', NN), rod([.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.18, 17], [.5, .5, 20], .14, 'brass', NN)); }
    s.push(cyl(.5, .5, .19, 16.8, 17.2, 'brass', NL), sph(.5, .5, 20.4, .6, 'brass', NL), rod([.36, .5, 13.6], [.64, .5, 13.6], .2, 'oak', NN));
    s.push(ell(.5, .5, 14.6, .05, .08, .9, lk & 1 ? 'ochre' : 'blue', NN), sph(.5, .56, 15.6, .45, lk & 1 ? 'ochre' : 'blue', NN), cyl(.4, .4, .04, 11.6, 12.2, 'hx_pewter', NN));
    return {w: 1, h: 1, solids: s}; };
  // the beast pen (2x2): a low pen of woven hurdles round a bed of straw, a water trough and a gate, a young beast of the
  // menagerie curled asleep in it (a fox's cub, or a wolf's)
  MODELS.hx_beastpen = (lk, sd) => { const s = [], H = 6;
    const hurdle = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0)/.24); for (let k = 0; k <= n; k++){ const t = k/n; s.push(rod([x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, 0], [x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, H + .6], .4, 'oak', NL)); }
      for (let r = 0; r < 4; r++) s.push(rod([x0, y0, 1 + r*1.3], [x1, y1, 1.2 + r*1.3], .55, 'hx_wicker', r % 2 ? NL : {})); };
    hurdle(.06, .06, 1.94, .06); hurdle(.06, .06, .06, 1.94); hurdle(1.94, .06, 1.94, 1.94); hurdle(.06, 1.94, .9, 1.94);
    s.push(box(1.3, 1.9, 0, 1.94, 1.96, 5, 'oak'), rod([1.3, 1.93, 2.6], [1.94, 1.93, 4], .3, 'oak', NL));
    heap(s, .3, .3, 1.7, 1.4, 1, 'straw', sd, 10);
    s.push(box(1.4, .2, 0, 1.86, .5, 2, 'oak', {cut: [box(1.46, .26, 1, 1.8, .44, 3, 'oak')]}), box(1.46, .26, 1, 1.8, .44, 1.6, 'water', NN));
    const fur = lk & 1 ? 'grey' : 'russet', p = E(), br = p.k ? .25 : 0, up = p.look ? .7 : 0, tl = .06*(p.tail || 0), ea = p.ear ? -.5 : 0;      // (asleep, it breathes, lifts its head a moment, twitches an ear, flicks its brush)
    s.push(ell(.9, 1, 1.8, .3, .2, 1.3 + br, fur), sph(.64, .9 + .02*(p.look || 0), 2.2 + up, 1.3, fur, NL), cone(.6, .86, .04, .01, 3 + up, 4.2 + up + ea, fur, NL), cone(.68, .84, .04, .01, 3 + up, 4.2 + up, fur, NL), rod([1.2, 1.04, 1.4], [1, 1.24 + tl, 1.2], 1.1, fur, NL), sph(.96, 1.26 + tl, 1.2, .9, 'cream', NN));
    return {w: 2, h: 2, solids: s}; };
  // the hawks' perch (2x1): a long bow of oak on two posts over a bed of sand, three hooded hawks on it, the falconer's
  // glove and the lure hung on its end post
  MODELS.hx_hawkperch = (lk, sd) => { const s = [box(.04, .2, 0, 1.96, .8, .4, 'hx_sand')];
    for (const x of [.12, 1.88]) s.push(box(x - .05, .44, 0, x + .05, .56, 12, 'oak'));
    s.push(rod([.12, .5, 11.4], [1.88, .5, 11.4], .9, 'oak'), rod([.12, .5, 11.4], [1, .5, 12.4], .4, 'oak', NL));
    for (let k = 0; k < 3; k++){ const p = E(), lean = .03*(p.look || 0), rouse = p.ear || p.cock ? .05 : 0, x = .45 + k*.55 + .04*(p.tail || 0), m = ['chestnut', 'grey', 'bay'][(k + lk) % 3];      // (each hawk shifting on the bow: a lean, a rouse of its feathers, a sidestep)
      s.push(ell(x + lean*.5, .5, 14.4, .1 + rouse, .12 + rouse, 2.6, m), ell(x, .58, 12.6, .05, .1, 1.4, m, NL), sph(x + lean, .52, 17.4, 1.1, 'leather'), sph(x + lean, .52, 18.6, .35, 'gold', NN));
      s.push(box(x - .03, .48, 12, x + .03, .54, 12.2, 'ochre', NN)); }
    s.push(box(1.92, .52, 6, 2, .62, 9.4, 'leather', NN), rod([.08, .56, 10], [.06, .6, 6], .2, 'rope', NN), ell(.06, .6, 5.6, .04, .06, .6, 'hx_pelt', NN));
    for (let k = 0; k < 6; k++) s.push(sph(.3 + 1.4*hh(sd, k, 1), .4 + .2*hh(sd, k, 2), .4, .3, 'cream', NN));
    return {w: 2, h: 1, solids: s}; };

  /* ---- the heroes' hall */
  // a hero's harness kept (2x1): a fallen champion's armour on its stand behind a rope on brass posts, the sword planted
  // before it and the shield at its feet, a laurel on the helm
  MODELS.hx_heroarmour = (lk) => { const s = [], c = CL[lk & 3];
    s.push(box(.6, .3, 0, 1.4, .7, 1.4, 'marble'), cyl(1, .5, .04, 1.4, 6, 'oak', NL));
    for (const x of [.9, 1.1]) s.push(cyl(x, .5, .07, 1.4, 9.4, 'steel'));
    s.push(ell(1, .5, 13.4, .24, .16, 4.6, 'steel'), box(.8, .4, 8.6, 1.2, .62, 10, c), ell(.72, .5, 16.2, .1, .12, 1.4, 'steel', NL), ell(1.28, .5, 16.2, .1, .12, 1.4, 'steel', NL));
    for (const x of [.68, 1.32]) s.push(rod([x, .5, 15.6], [x + (x < 1 ? -.04 : .04), .52, 10.6], .9, 'steel', NL));
    s.push(cyl(1, .5, .05, 17.4, 18.4, 'steel', NL), ell(1, .5, 20, .13, .13, 2, 'steel'), box(.92, .62, 19.4, 1.08, .64, 20, 'soot', NN), ell(1, .5, 21.6, .14, .14, .5, 'hx_herb', NN));
    s.push(rod([.5, .64, 0], [.5, .64, 12], .5, 'steel', NL), rod([.42, .64, 12], [.58, .64, 12], .6, 'gold', NL), sph(.5, .64, 13.6, .6, 'gold', NN));
    s.push(ell(1.5, .66, 3.6, .2, .04, 3.6, c), ell(1.5, .68, 3.6, .07, .02, 1.6, 'gold', NN));
    for (const x of [.06, 1.94]) s.push(cyl(x, .9, .04, 0, 7, 'brass', NL), sph(x, .9, 7.4, .6, 'brass', NL));
    arcRods(s, 1, 7, .9, .94, -2.4, Math.PI, Math.PI*2, 8, .4, 'crimson', NN);
    return {w: 2, h: 1, solids: s}; };
  // the saga-teller's chair: a high-backed carved chair for whoever tells the Company's deeds on a long evening, its back
  // posts rising to dragons' heads, a fur over its seat
  MODELS.hx_skaldchair = (lk) => { const s = [], m = lk & 1 ? 'tr_bogoak' : 'oak';
    s.push(box(.14, .26, 0, .86, .86, 6.4, m), box(.12, .24, 6.4, .88, .88, 7.2, m, NL));
    for (const x of [.16, .84]) s.push(box(x - .05, .14, 0, x + .05, .26, 24, m), ell(x, .16, 25.6, .07, .12, 1.8, m, NL), cone(x, .06, .05, .01, 25, 26.4, m, NL), sph(x, .2, 26.4, .3, 'gold', NN));
    s.push(box(.2, .16, 8, .8, .24, 22, m), box(.24, .24, 10, .76, .25, 20, 'soot', NN), box(.3, .25, 12, .7, .26, 18, m, NL));
    for (const x of [.14, .8]) s.push(box(x, .3, 7.2, x + .06, .86, 11, m), sph(x + .03, .86, 11.4, .5, m, NL));
    s.push(ell(.5, .58, 7.6, .3, .3, .6, lk & 2 ? 'hx_fur' : 'hx_pelt', NL));
    return {w: 1, h: 1, solids: s, dims: {seat: 7.6}}; };
  // the banner rack (2x1): a rack against the wall holding the Company's old banners furled on their poles, a pennon or
  // two let fall, their finials gilt
  MODELS.hx_bannerrack = (lk) => { const s = [box(.06, .1, 0, 1.94, .5, 2, 'oak'), box(.06, .1, 16, 1.94, .3, 17, 'oak')];
    for (const x of [.08, 1.92]) s.push(box(x - .04, .1, 0, x + .04, .3, 17, 'oak', NL));
    const C2 = ['crimson', 'navy', 'green', 'russet', 'purple', 'ochre'];
    for (let k = 0; k < 6; k++){ const x = .22 + k*.31, m = C2[(k + lk) % 6]; s.push(cyl(x, .3, .03, 1, 34, 'oak', NL), cone(x, .3, .05, .005, 34, 36.4, 'gold', NL), cyl(x, .3, .07, 20, 31, m), cyl(x, .3, .075, 24.6, 25.2, 'gold', NN));
      if (k % 3 === 1) s.push(box(x, .3, 18, x + .2, .32, 26, m, NL), wedge(x + .2, .31, .12, -1, 1, 18, 22, m, NL)); }
    return {w: 2, h: 1, solids: s}; };

  /* ---- the trophy hall */
  // the drake's bones (4x2): a wyrm's skeleton set up on a long stone plinth on iron armatures, its neck reared and the
  // skull's jaws open, ribs sprung from the arched spine, wing bones half spread and the tail curled along the plinth
  MODELS.hx_wyrmbones = (lk, sd) => { const s = [], m = 'hx_bone';
    s.push(box(.1, .4, 0, 3.9, 1.6, 3, 'stone'), box(.06, .36, 3, 3.94, 1.64, 4, 'pale', NL));
    const spine = []; for (let k = 0; k <= 16; k++){ const t = k/16, x = 3.6 - t*2.9, z = 11 + Math.sin(t*Math.PI*.8)*5 + (t > .75 ? (t - .75)*48 : 0); spine.push([x, 1, z]); }
    for (let k = 0; k < spine.length; k++){ const [x, y, z] = spine[k]; s.push(sph(x, y, z, k > 12 ? 1.1 : 1.6, m, k % 2 ? NL : {})); if (k) s.push(rod(spine[k - 1], spine[k], .6, m, NN)); }
    for (let k = 2; k < 10; k++){ const [x, , z] = spine[k], r = .3 + .1*Math.sin(k/10*Math.PI); for (const d of [-1, 1]) s.push(rod([x, 1, z], [x - .06, 1 + d*r, z - 3], .45, m, NL), rod([x - .06, 1 + d*r, z - 3], [x - .1, 1 + d*r*.4, z - 6.5], .4, m, NN)); }
    const [hx_, , hz] = spine[16]; s.push(box(hx_ - .5, .86, hz - .8, hx_ - .05, 1.14, hz + 1.2, m), wedge(hx_ - .5, 1, .16, Math.PI*.75, Math.PI*1.25, hz - 1.4, hz + .9, m, NL), box(hx_ - .55, .9, hz - 3.4, hx_ - .1, 1.1, hz - 2.2, m, NL));
    s.push(sph(hx_ - .26, .9, hz + .4, .45, 'soot', NN), sph(hx_ - .26, 1.1, hz + .4, .45, 'soot', NN), cone(hx_ - .1, .92, .04, .005, hz + 1, hz + 4, m, NL), cone(hx_ - .1, 1.08, .04, .005, hz + 1, hz + 4, m, NL));
    for (let k = 0; k < 4; k++) s.push(cone(hx_ - .5 + k*.1, 1, .02, .004, hz - 2.2, hz - 1.3, 'pale', NN));
    for (let k = 0; k < 8; k++){ const a = k/8*Math.PI*1.2; s.push(sph(3.6 + Math.sin(a)*.2, 1 + Math.cos(a)*.4 - .4, 5 + k*.2, .7, m, NL)); }
    for (const d of [-1, 1]){ const [wx, , wz] = spine[6]; s.push(rod([wx, 1, wz], [wx + .4, 1 + d*.6, wz + 10], .7, m), rod([wx + .4, 1 + d*.6, wz + 10], [wx - .5, 1 + d*.9, wz + 14], .5, m, NL));
      for (let f = 0; f < 3; f++) s.push(rod([wx - .5, 1 + d*.9, wz + 14], [wx - .2 - f*.4, 1 + d*(.75 - f*.08), wz + 4 - f*1.5], .3, m, NN)); }
    for (const k of [3, 11]){ const [x, , z] = spine[k]; s.push(rod([x, 1, 4], [x, 1, z - 1], .6, 'iron', NL)); for (const d of [-1, 1]) s.push(rod([x, 1, z - 3], [x + .2, 1 + d*.35, 4], .55, m, NL)); }
    return {w: 4, h: 2, solids: s}; };
  // a bear stood rearing: a great brown bear mounted on its hind legs on a log, its forepaws raised and jaws open
  MODELS.hx_rearingbear = (lk) => { const s = [], m = lk & 1 ? 'tr_furdark' : 'hx_fur';
    s.push(cyl(.5, .5, .42, 0, 2.6, 'bark'), cyl(.5, .5, .4, 2.6, 2.8, 'newwood', NL));
    for (const x of [.36, .64]) s.push(ell(x, .52, 6, .13, .14, 3.6, m), ell(x, .6, 3.2, .1, .14, .6, m, NL));
    s.push(ell(.5, .5, 13, .3, .25, 7.4, m), ell(.5, .54, 21, .24, .2, 4.6, m), sph(.5, .56, 26.6, 2.2, m), ell(.5, .7, 26, .08, .1, 1, m, NL), sph(.5, .78, 26.2, .5, 'black', NN));
    for (const x of [.4, .6]) s.push(sph(x, .5, 28.6, .7, m, NL));
    s.push(box(.46, .76, 25.2, .54, .8, 25.6, 'crimson', NN));
    for (const d of [-1, 1]) s.push(rod([.5 + d*.22, .56, 22], [.5 + d*.36, .72, 28], 1.7, m, NL), sph(.5 + d*.37, .74, 28.6, 1.1, m, NL), cone(.5 + d*.37, .8, .02, .005, 28, 29.4, 'pale', NN));
    return {w: 1, h: 1, solids: s}; };
  // the tusk arch (2x1): a mammoth's two great tusks set crossing in a stone base so they make an arch, bound where they
  // meet with a band of gold
  MODELS.hx_tuskarch = (lk) => { const s = [box(.04, .28, 0, 1.96, .72, 2.4, 'stone'), box(0, .24, 2.4, 2, .76, 3.2, 'pale', NL)];
    for (const d of [-1, 1]){ const pts = []; for (let k = 0; k <= 10; k++){ const t = k/10, a = t*Math.PI*.62; pts.push([1 + d*(.78 - Math.sin(a)*.95), .5 - d*.06*t, 3 + Math.sin(a*1.4)*26]); }
      for (let k = 1; k < pts.length; k++) s.push(rod(pts[k - 1], pts[k], 2.4 - k*.16, 'hx_bone', k % 2 ? NL : {})); }
    s.push(cyl(1, .5, .12, 25.6, 27.4, 'gold', NL), sph(1, .5, 28, .8, 'gold', NN));
    return {w: 2, h: 1, solids: s}; };
  // the hide frame (2x1): a great beast's scaled hide stretched on a timber frame against the wall, lashed at its ragged
  // edges, its claws still on
  MODELS.hx_hideframe = (lk, sd) => { const s = [], m = lk & 1 ? 'hx_wyrm' : 'tr_furgrey';
    for (const x of [.08, 1.92]) s.push(box(x - .06, .1, 0, x + .06, .26, 26, 'oak'));
    s.push(box(.02, .1, 25, 1.98, .26, 26.6, 'oak'), box(.02, .1, 3, 1.98, .26, 4.2, 'oak'));
    for (let k = 0; k < 7; k++){ const z = 6 + k*2.6, w = .55 + .25*Math.sin(k/6*Math.PI) + .08*hh(sd, k, 1); s.push(box(1 - w - .04*hh(sd, k, 2), .28, z, 1 + w + .04*hh(sd, k, 3), .32, z + 2.6 + .6*hh(sd, k, 4), m, k ? NL : {})); }
    for (let k = 0; k < 5; k++) s.push(box(.7 - .1*hh(sd, k, 5), .31, 7 + k*3.4, 1.3 + .1*hh(sd, k, 6), .33, 7.6 + k*3.4, 'soot', NN));
    for (const [x, z] of [[.3, 22], [1.7, 22], [.4, 7], [1.6, 7]]){ s.push(rod([x, .3, z], [x < 1 ? .1 : 1.9, .2, z + (z > 15 ? 2 : -2)], .2, 'rope', NN)); for (let c = 0; c < 3; c++) s.push(cone(x + (x < 1 ? -.08 : .08), .34, .02, .005, z - 1 + c*.8, z - .4 + c*.8, 'pale', NN)); }
    return {w: 2, h: 1, solids: s}; };

  /* ---- the treasure house and the vault's guard */
  // the three-lock chest (2x1): a long chest all of iron, crossed with riveted straps, three great padlocks for the three
  // keyholders, carrying rings at its ends, on stout iron feet
  MODELS.hx_threelockchest = (lk) => { const s = [];
    for (const x of [.14, 1.86]) for (const y of [.26, .74]) s.push(box(x - .07, y - .07, 0, x + .07, y + .07, 1, 'iron', NL));
    s.push(box(.08, .2, 1, 1.92, .8, 7.6, 'iron'), box(.06, .18, 7.6, 1.94, .82, 8.6, 'iron'));
    for (const x of [.08, .5, 1, 1.5, 1.92]) s.push(box(x - .04, .18, 1, x + .04, .82, 8.8, 'steel', NL));
    for (const z of [2.4, 6]) s.push(box(.06, .79, z, 1.94, .83, z + .6, 'steel', NL));
    for (let i = 0; i < 9; i++) s.push(sph(.15 + i*.21, .83, 7, .25, 'steel', NN));
    for (const x of [.5, 1, 1.5]) s.push(box(x - .07, .83, 4, x + .07, .86, 5.4, lk & 1 ? 'brass' : 'iron', NL), rod([x - .05, .85, 5.4], [x + .05, .85, 5.4], .35, 'steel', NN));
    for (const x of [.04, 1.96]) disc(s, x, .5, 5, 1.4, 'x', .04, 'iron', NL);
    return {w: 2, h: 1, solids: s}; };
  // the bullion truck (2x1): a low iron-bound truck on four small wheels, stacked with ingots of gold and silver, its push
  // bar at its end
  MODELS.hx_bulliontruck = (lk, sd) => { const s = [];
    for (const x of [.3, 1.5]) for (const y of [.18, .82]) disc(s, x, y, 1.4, 1.4, 'y', .08, 'iron');
    s.push(box(.08, .2, 1.8, 1.74, .8, 3, 'oak'), box(.06, .18, 3, 1.76, .82, 4.4, 'oak', {cut: [box(.12, .24, 3.4, 1.7, .76, 6, 'oak')]}));
    for (const x of [.06, .9, 1.74]) s.push(box(x - .02, .17, 1.8, x + .02, .83, 4.6, 'iron', NL));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 5 - r; k++) for (let j = 0; j < 2; j++){ const x = .24 + k*.28 + r*.14, y = .3 + j*.24; s.push(box(x - .1, y - .08, 3.4 + r*1.1, x + .1, y + .08, 4.5 + r*1.1, (k + r + j + (lk | 0)) % 4 ? 'gold' : 'hx_pewter', (k + j) % 2 ? NL : {})); }
    s.push(rod([1.76, .2, 4], [1.96, .2, 11], .6, 'iron'), rod([1.76, .8, 4], [1.96, .8, 11], .6, 'iron'), rod([1.96, .2, 11], [1.96, .8, 11], .9, 'oak'));
    return {w: 2, h: 1, solids: s}; };
  // the plate cupboard (2x1): a cupboard against the treasury's wall behind grilles of iron, its shelves of silver plate,
  // gilt cups and ewers, chained and padlocked
  MODELS.hx_platecupboard = (lk, sd) => { const s = [];
    s.push(box(.06, .08, 0, 1.94, .7, 2, 'oak'), box(.06, .08, 2, 1.94, .2, 21, 'oak'), box(.04, .06, 21, 1.96, .74, 22.6, 'oak'));
    for (const x of [.06, .98, 1.86]) s.push(box(x, .08, 2, x + .08, .7, 21, 'oak'));
    for (const z of [7.6, 14.2]) s.push(box(.12, .2, z, 1.88, .66, z + .6, 'oak', NL));
    for (const z of [2, 8.2, 14.8]){ for (let k = 0; k < 4; k++){ const x = .3 + k*.44, t = (k + Math.floor(z)) % 3;
      if (t === 0){ disc(s, x, .3, z + 2.4, 2.4, 'y', .04, 'hx_pewter'); s.push(box(x - .1, .3, z, x + .1, .4, z + .6, 'hx_pewter', NL)); }
      else if (t === 1) s.push(cone(x, .44, .03, .08, z, z + 1, 'gold', NL), cyl(x, .44, .025, z + 1, z + 2.6, 'gold', NN), cone(x, .44, .03, .12, z + 2.6, z + 4.4, 'gold'));
      else s.push(cone(x, .44, .1, .06, z, z + 3.4, 'hx_pewter'), cone(x, .44, .06, .1, z + 3.4, z + 4.6, 'hx_pewter', NL), rod([x + .1, .44, z + 4], [x + .14, .44, z + 1.6], .3, 'hx_pewter', NN)); } }
    for (let k = 0; k < 12; k++) s.push(rod([.12 + k*.16, .72, 2], [.12 + k*.16, .72, 21], .25, 'iron', NN));
    for (const z of [8, 14.6]) s.push(rod([.08, .72, z], [1.92, .72, z], .3, 'iron', NN));
    s.push(box(.92, .72, 10, 1.08, .76, 12, 'iron', NL), rod([.9, .74, 11], [1.1, .74, 11], .35, 'steel', NN));
    return {w: 2, h: 1, solids: s}; };
  // the guard's settle (2x1): a stout high-backed settle of oak where the vault's guard keeps watch, a rack for his halberd
  // on its end and a lantern on its hook
  MODELS.hx_guardsettle = (lk) => { const s = [];
    s.push(box(.06, .3, 0, 1.94, .88, 6, 'oak'), box(.06, .1, 0, 1.94, .3, 21, 'oak'), box(.04, .08, 21, 1.96, .32, 22, 'oak', NL));
    for (const x of [.04, 1.82]) s.push(box(x, .1, 0, x + .14, .9, 12, 'oak'), box(x - .01, .1, 12, x + .15, .9, 12.8, 'oak', NL));
    for (let k = 0; k < 3; k++) s.push(box(.2 + k*.56, .3, 9, .7 + k*.56, .31, 19, 'oak', NL));
    s.push(box(.1, .34, 6, 1.9, .86, 6.8, 'leather', NL));
    s.push(rod([1.96, .2, 0], [1.96, .2, 32], .5, 'oak', NL), wedge(1.96, .26, .16, -1.2, 1.2, 27, 31, 'steel', NL), cone(1.96, .2, .03, .005, 32, 35, 'steel', NL), box(1.9, .14, 14, 1.99, .3, 15, 'iron', NL));
    s.push(rod([.11, .9, 12.8], [.11, .94, 11.4], .25, 'iron', NN), box(.05, .9, 7.8, .17, .99, 11.4, 'iron', NL), box(.07, .92, 8.2, .15, .99, 11, 'lampglass', NN), sph(.11, .95, 9.6, .45, 'fire', NN));
    return {w: 2, h: 1, solids: s, dims: {seat: 6.8}}; };
  // the coin press: a screw press for striking the guild's tokens, its heavy bar weighted with iron balls at both ends,
  // the dies under the screw, a tray of blanks beside
  MODELS.hx_coinpress = (lk) => { const s = [box(.12, .2, 0, .88, .8, 6, 'oak'), box(.2, .3, 6, .8, .7, 7.4, 'iron')];
    for (const x of [.28, .72]) s.push(box(x - .05, .44, 7.4, x + .05, .56, 15, 'iron'));
    s.push(box(.2, .4, 14, .8, .6, 16, 'iron'), cyl(.5, .5, .06, 8.8, 19, 'steel'), cyl(.5, .5, .09, 16, 17.4, 'iron', NL), rod([.04, .5, 18], [.96, .5, 18], .6, 'iron'), sph(.04, .5, 18, 1.4, 'iron', NL), sph(.96, .5, 18, 1.4, 'iron', NL));
    s.push(cyl(.5, .5, .08, 7.4, 8.8, 'steel', NL), box(.6, .66, 6, .86, .78, 6.4, 'oak', NL));
    for (let k = 0; k < 4; k++) s.push(cyl(.66 + (k & 1)*.12, .7 + (k >> 1)*.04, .03, 6.4, 6.6, 'gold', NN));
    return {w: 1, h: 1, solids: s}; };

  /* ---- the training ground */
  // the quintain (2x1): a post with an arm that swings on it, a shield on one end to strike with the lance, a sandbag on
  // its chain at the other to fetch the slow rider a clout
  MODELS.hx_quintain = (lk) => { const s = [], c = CL[lk & 3];
    s.push(cyl(1, .5, .3, 0, 1, 'rstone2'), cyl(1, .5, .08, 1, 20, 'oak'), cyl(1, .5, .1, 19, 21, 'iron', NL), rod([.12, .5, 20.4], [1.88, .5, 20.4], .8, 'oak'));
    s.push(box(.08, .56, 14, .4, .6, 20, c), gable(.08, .56, .4, .6, 13, 14, 'x', c, NL), box(.2, .6, 16, .28, .61, 18.6, 'gold', NN));
    s.push(rod([1.86, .5, 20], [1.86, .5, 15], .2, 'iron', NN), ell(1.86, .5, 13.2, .12, .12, 2.2, 'sackcloth'));
    for (const a of [0, 2.1, 4.2]) s.push(rod([1 + Math.cos(a)*.08, .5 + Math.sin(a)*.08, 4], [1 + Math.cos(a)*.3, .5 + Math.sin(a)*.3, 0], .6, 'oak', NL));
    return {w: 2, h: 1, solids: s}; };
  // the pells (3x1): three oak posts set in a strip of sand to be hacked at with blunt swords, their faces notched and
  // their tops split ragged by the blows
  MODELS.hx_pellrow = (lk, sd) => { const s = []; for (let k = 0; k < 10; k++) s.push(ell(.18 + k*.29, .5 + (hh(sd, k, 7) - .5)*.12, .05, .2 + .07*hh(sd, k, 8), .22 + .08*hh(sd, k, 9), .35, 'hx_sand', NL));      // the strip of sand, scuffed ragged
    for (let k = 0; k < 3; k++){ const x = .5 + k, h = 21 + 3*hh(sd, k, 1);
      s.push(box(x - .12, .38, 0, x + .12, .62, h, 'oak'));
      for (let j = 0; j < 3; j++){ const dx = (j - 1)*.08; s.push(box(x + dx - .04, .4, h, x + dx + .04, .6, h + .6 + 1.6*hh(sd, k, j + 2), 'oak', NL)); }
      for (let j = 0; j < 6; j++){ const z = 6 + j*2.4 + hh(sd, k, j + 6); s.push(box(x - .1, .61, z, x + .1, .63, z + .3, 'newwood', NN)); }
      s.push(cyl(x, .5, .16, 0, 1.4, 'hx_sand', NL)); }
    return {w: 3, h: 1, solids: s}; };
  // the lifting stones (2x1): rounded stones of five weights for the strongest, set out from least to greatest on a worn
  // patch of turf, the greatest on its low plinth
  MODELS.hx_liftstones = (lk, sd) => { const s = [];
    for (let k = 0; k < 6; k++) s.push(ell(.2 + k*.32, .5 + (hh(sd, k, 1) - .5)*.2, .1, .22 + .06*hh(sd, k, 2), .2 + .08*hh(sd, k, 3), .3, 'earth', NL));
    s.push(box(1.42, .26, 0, 1.94, .74, 1.2, 'rstone2'), box(1.44, .28, 1.2, 1.92, .72, 1.5, 'rstone2', NL));
    for (let k = 0; k < 5; k++){ const r = .08 + k*.045, x = .14 + k*.3 + r*.6, z0 = k === 4 ? 1.5 : 0; s.push(ell(Math.min(x, 1.68), .5, z0 + r*K*.75, r, r*.95, r*K*.8, k % 2 ? 'rstone3' : 'rstone')); }
    return {w: 2, h: 1, solids: s}; };
  // the climbing wall (3x1): a timber wall of planks on stout posts with toe-holds nailed across it, a knotted rope over its
  // top, a bed of straw below for whoever falls
  MODELS.hx_climbwall = (lk, sd) => { const s = [];
    for (const x of [.12, 1.5, 2.88]) s.push(box(x - .08, .2, 0, x + .08, .4, 27, 'oak'), rod([x, .2, 14], [x, -.0, 0], .9, 'oak', NL));
    for (let k = 0; k < 9; k++) s.push(box(.04, .4, k*2.9, 2.96, .46, k*2.9 + 2.8, k % 2 ? 'wood' : 'newwood', k % 3 ? NL : {}));
    for (let k = 0; k < 10; k++) s.push(box(.3 + 2.2*hh(sd, k, 1), .46, 3 + k*2.2, .46 + 2.2*hh(sd, k, 1), .54, 3.6 + k*2.2, 'oak', NN));
    s.push(rod([2.2, .3, 26.6], [2.2, .5, 27.4], .5, 'rope', NN)); for (let k = 0; k < 6; k++) s.push(rod([2.2, .5, 27 - k*4], [2.22, .52, 23 - k*4], .4, 'rope', NN), sph(2.22, .52, 23 - k*4, .55, 'rope', NN));
    heap(s, .3, .6, 2.7, .92, 1.2, 'straw', sd, 8);
    return {w: 3, h: 1, solids: s}; };

  /* ---- the estate: its yards, its garden and its green */
  // the rose arbour (2x2): four posts and hooped tops grown over with climbing roses, ragged with leaf and bloom, a seat
  // with a back set in under it
  MODELS.hx_arbour = (lk, sd) => { const s = [], R = lk & 1 ? 'hx_rose' : 'crimson';
    for (const x of [.12, 1.88]) for (const y of [.25, 1.75]) s.push(box(x - .05, y - .05, 0, x + .05, y + .05, 22, 'oak'));
    for (const y of [.25, 1.75]) arcRods(s, 1, 22, y, .88, 7, 0, Math.PI, 8, .5, 'oak', NL);
    for (let k = 0; k < 5; k++) s.push(rod([.14 + k*.43, .25, 22 + Math.sin((k/4)*Math.PI)*7], [.14 + k*.43, 1.75, 22 + Math.sin((k/4)*Math.PI)*7], .35, 'oak', NN));
    for (let k = 0; k < 18; k++){ const t = hh(sd, k, 1), a = t*Math.PI, x = 1 - Math.cos(a)*.88, y = .2 + 1.6*hh(sd, k, 2), z = 22 + Math.sin(a)*7 + 1.4*hh(sd, k, 3); s.push(ell(x, y, z, .16 + .1*hh(sd, k, 4), .16 + .1*hh(sd, k, 5), 2 + hh(sd, k, 6), 'leaf', k % 3 ? NL : {})); if (k % 2) s.push(sph(x + .05, y + .1, z + 1.6, .7, R, NN)); }
    for (const x of [.12, 1.88]) for (let k = 0; k < 5; k++){ const y = .25 + (k & 1)*1.5, z = 3 + k*3.6; s.push(ell(x + (x < 1 ? .04 : -.04), y, z, .1, .12, 2, 'leaf', NL)); if (k % 2 === 0) s.push(sph(x, y + .08, z + 1, .6, R, NN)); }
    s.push(box(.2, .3, 5.4, 1.8, .86, 6.6, 'oak'), box(.2, .3, 6.6, 1.8, .42, 14, 'oak'));
    for (const x of [.3, 1.7]) s.push(box(x - .05, .34, 0, x + .05, .82, 5.4, 'oak', NL));
    return {w: 2, h: 2, solids: s, dims: {seat: 6.6}}; };
  // the sundial: a stone baluster on a stepped base, the bronze dial plate on its top with its gnomon cast to the sun
  MODELS.hx_sundial = (lk) => { const s = [prismN(.5, .5, .42, 0, 1.2, 'rstone2', 8), prismN(.5, .5, .32, 1.2, 2.2, 'rstone2', 8)];
    s.push(cone(.5, .5, .14, .08, 2.2, 5, 'pale'), ell(.5, .5, 6.4, .12, .12, 1.6, 'pale', NL), cone(.5, .5, .08, .2, 7.6, 10, 'pale'), cyl(.5, .5, .24, 10, 10.8, 'pale'));
    s.push(cyl(.5, .5, .2, 10.8, 11.1, 'verdigris', NL)); for (let k = 0; k < 12; k++){ const a = k*Math.PI/6; s.push(box(.5 + Math.cos(a)*.15 - .01, .5 + Math.sin(a)*.15 - .01, 11.1, .5 + Math.cos(a)*.15 + .01, .5 + Math.sin(a)*.15 + .01, 11.2, 'soot', NN)); }
    s.push(wedge(.5, .5, .16, -.05, .05, 11.1, 13.6, 'bronze'));
    return {w: 1, h: 1, solids: s}; };
  // the dung heap (2x1): the stables' heap of muck and straw by the yard wall, ragged and steaming, a fork stuck in it and
  // a board laid up its side for the barrow
  MODELS.hx_dungheap = (lk, sd) => { const s = [];
    for (let k = 0; k < 9; k++){ const x = .25 + 1.5*hh(sd, k, 1), y = .3 + .4*hh(sd, k, 2), h = 2 + 3.6*(1 - Math.abs(x - 1)); s.push(ell(x, y, h*.4, .22 + .12*hh(sd, k, 3), .2 + .1*hh(sd, k, 4), h, k % 3 ? 'hx_dung' : 'straw', k % 2 ? NL : {})); }
    for (let k = 0; k < 7; k++) s.push(rod([.3 + 1.4*hh(sd, k, 5), .2 + .6*hh(sd, k, 6), 2 + 3*hh(sd, k, 7)], [.4 + 1.4*hh(sd, k, 5), .26 + .6*hh(sd, k, 6), 2.4 + 3*hh(sd, k, 7)], .2, 'straw', NN));
    s.push(rod([1.2, .5, 4], [1.36, .58, 16], .4, 'oak', NL)); for (const d of [-.05, 0, .05]) s.push(rod([1.2 + d, .5, 4], [1.18 + d*1.2, .48, 1], .2, 'iron', NN));
    lean(s, .1, .34, .96, .5, 4.6, .6, 'wood', NL);
    return {w: 2, h: 1, solids: s}; };
  // the cold frame (2x1): a brick kerb with glazed lights sloping to the sun, one propped open on its stick, seedlings in
  // rows inside
  MODELS.hx_coldframe = (lk, sd) => { const s = [];
    s.push(box(.08, .1, 0, 1.92, .2, 5.4, 'brick'), box(.08, .8, 0, 1.92, .9, 2.4, 'brick'), box(.08, .1, 0, .18, .9, 5.4, 'brick'), box(1.82, .1, 0, 1.92, .9, 5.4, 'brick'), box(1.02, .1, 0, 1.06, .9, 5.4, 'brick', NL));
    s.push(box(.18, .2, 0, 1.82, .8, .8, 'earth', NL));
    for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) s.push(ell(.3 + k*.22, .32 + r*.18, 1.2, .05, .05, .6, 'hx_herb', NN));
    s.push(pent(.1, .1, 1.02, .9, 5.6, 2.6, 'y', 'lampglass', NL), box(.1, .1, 5.2, 1.02, .14, 5.8, 'wood', NN));
    s.push(obox([1.44, .44, 7.6], [1, 0, 0], [0, .64, .77], [0, -.77, .64], 7.6, 8, .3, 'lampglass', NL), rod([1.44, .82, 2.4], [1.44, .8, 9.8], .3, 'oak', NL));
    return {w: 2, h: 1, solids: s}; };
  // the saw pit (3x1): a timber-lined pit with a trunk laid over it on its trestles, the long pit saw half through it and
  // the sawdust heaped ragged at the pit's ends
  MODELS.hx_sawpit = (lk, sd) => { const s = [];
    for (let k = 0; k < 9; k++) s.push(ell(.22 + k*.32, .5 + (hh(sd, k, 7) - .5)*.1, .1, .24 + .06*hh(sd, k, 8), .36 + .06*hh(sd, k, 9), .45 + .2*hh(sd, k, 10), 'earth', NL));      // the trodden earth round the pit, ragged
    s.push(box(.3, .3, 0, 2.7, .7, .6, 'soot', NN));
    for (const y of [.26, .7]) s.push(box(.3, y, 0, 2.7, y + .04, 1.1, 'oak', NL));
    for (const x of [.5, 2.5]) s.push(box(x - .1, .1, 0, x + .1, .9, 4, 'oak'), box(x - .12, .12, 4, x + .12, .88, 4.6, 'oak', NL));
    s.push(rod([.1, .5, 7.4], [2.9, .5, 7.4], 2.8, 'bark')); disc(s, 2.9, .5, 7.4, 2.4, 'x', .02, 'newwood', NN);
    s.push(box(1.48, .49, 1, 1.52, .51, 17, 'steel', NL), rod([1.42, .5, 17], [1.58, .5, 17], .5, 'oak', NL), rod([1.42, .5, 1], [1.58, .5, 1], .5, 'oak', NL));
    for (let k = 0; k < 6; k++){ const x = k < 3 ? .12 + .14*k : 2.6 + .12*(k - 3); s.push(ell(x, .3 + .4*hh(sd, k, 1), .4, .14 + .06*hh(sd, k, 2), .12, .6 + .9*hh(sd, k, 3), 'hx_sawdust', NL)); }
    return {w: 3, h: 1, solids: s}; };
  // the pigsty (2x2): a low pen of rough-laid stone, its top uneven, a little hut with a lean-to roof of stone slates at its
  // back, a trough at its gate, the household's pig in the muck
  MODELS.hx_pigsty = (lk, sd) => { const s = [];
    const wall = (x0, y0, x1, y1, k0) => { const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0)/.22)); for (let k = 0; k < n; k++){ const t0 = k/n, t1 = (k + 1)/n, h = 5 + 1.4*hh(sd, k + k0, 1);
      s.push(box(Math.min(x0 + (x1 - x0)*t0, x0 + (x1 - x0)*t1) - .06, Math.min(y0 + (y1 - y0)*t0, y0 + (y1 - y0)*t1) - .06, 0, Math.max(x0 + (x1 - x0)*t0, x0 + (x1 - x0)*t1) + .06, Math.max(y0 + (y1 - y0)*t0, y0 + (y1 - y0)*t1) + .06, h, (k + k0) % 3 ? 'rstone2' : 'rstone3', k % 2 ? NL : {}));
      s.push(ell((x0 + x1)/2 + (x1 - x0)*(t0 - .5 + .5/n), (y0 + y1)/2 + (y1 - y0)*(t0 - .5 + .5/n), h, .1, .1, .6 + .6*hh(sd, k + k0, 2), 'rstone2', NN)); } };
    wall(.1, 1.0, .1, 1.9, 0); wall(1.9, 1.0, 1.9, 1.9, 9); wall(.1, 1.9, .8, 1.9, 19);
    for (let k = 0; k < 7; k++){ const x0 = .06 + k*.27, y0 = .06 + .04*hh(sd, k, 11), y1 = .96 + .05*hh(sd, k, 12); s.push(box(x0 - .01*hh(sd, k, 13), y0, 0, Math.min(1.94, x0 + .29), y1, 8.6 + .5*hh(sd, k, 14), k % 2 ? 'rstone3' : 'rstone2', k % 2 ? NL : {})); }      // the hut's rough-laid walls, course by course
    for (let k = 0; k < 8; k++) s.push(ell(.2 + .22*k, .99 + .03*hh(sd, k, 15), 1.2 + 6*hh(sd, k, 16), .08, .03, .5, 'rstone3', NN));
    s.push(pent(0, 0, 2, 1.12, 13, 9.4, 'y', 'slate'), box(.7, .96, 0, 1.3, 1.01, 5.6, 'soot', NN));
    for (let k = 0; k < 6; k++) s.push(box(.06 + .3*k + .1*hh(sd, k, 3), .06, 8.6, .26 + .3*k + .1*hh(sd, k, 3), 1, 9.2 + .8*hh(sd, k, 4), 'rstone3', NL));
    s.push(box(1.2, 1.7, 0, 1.86, 1.94, 1.8, 'rstone3', {cut: [box(1.26, 1.76, 1, 1.8, 1.88, 3, 'rstone3')]}));
    for (let k = 0; k < 5; k++) s.push(ell(.4 + 1.2*hh(sd, k, 5), 1.2 + .6*hh(sd, k, 6), .1, .18, .14, .3, 'hx_dung', NN));
    { const p = E(), k = p.k || 0, ly = .05*(p.look || 0); s.push(ell(.8, 1.4, 2.6, .32, .18, 2, 'hx_pig'), sph(1.12 + .02*k, 1.44 + ly, 3 - 1.2*k, 1.6, 'hx_pig', NL), ell(1.24 + .02*k, 1.44 + ly, 2.8 - 1.2*k, .04, .06, .6, 'hx_pig', NN), rod([.48, 1.4, 3.2], [.44, 1.4 + .05*(p.tail || 0), 4], .3, 'hx_pig', NN)); }      // (the pig rooting, looking up, flicking its tail)
    for (const [x, y] of [[.6, 1.3], [.6, 1.5], [1, 1.3], [1, 1.5]]) s.push(cyl(x, y, .04, 0, 1, 'hx_pig', NL));
    return {w: 2, h: 2, solids: s}; };
  // the skittle alley (2x1): a board laid on the lawn with nine pins set up at its end in their diamond, three balls by its
  // near end and a rail to rest the throwers' tankards on
  MODELS.hx_skittles = (lk, sd) => { const s = [box(.04, .3, 0, 1.96, .7, .5, 'newwood'), box(.04, .26, 0, 1.96, .3, 1.2, 'oak', NL), box(.04, .7, 0, 1.96, .74, 1.2, 'oak', NL)];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++){ const x = 1.45 + (r + k)*.11, y = .5 + (k - r)*.08; s.push(ell(x, y, 2.4, .035, .035, 1.9, 'hx_bone'), sph(x, y, 4.6, .45, 'hx_bone', NL)); }
    for (let k = 0; k < 3; k++) s.push(sph(.2 + k*.16, .5 + (k - 1)*.06, 1.6, 1.1, k ? 'oak' : 'tr_bogoak'));
    s.push(rod([.1, .9, 6], [1, .9, 6], .5, 'oak', NL)); for (const x of [.1, 1]) s.push(rod([x, .9, 0], [x, .9, 6], .5, 'oak', NL)); tank(s, .5, .9, 6.3);
    return {w: 2, h: 1, solids: s}; };
}
