/* Twice the art: the hall zone's new 3D pieces (their data in src/world/more/hall.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y (its back to y 0, its working face at y h), painted once and cached (one
   picture per prop and variant). Edges of anything natural or broken are ragged, never straight cut.
   The Guild Quarter (the user, 15 Dec): the great hall's heart a grand hearth that people use and hang about; the feast
   hall, the estate's rooms and yard, the staff's rooms (kitchen, laundry, cellar, bathhouse), the lodge; and the other
   guilds' halls, whose cloth is drawn in 'red' and 'gold' (their livery where they stand). Heights in px (a hero 25 px =
   175 cm, so 1 px = 7 cm): a seat 7, a table 11, a door 30, the great hall's beams about 56. */
export function hallModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, pent, prismN, obox, wedge, R5, hh, K} = P;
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
  // the inglenook settle (2x1): a high-backed settle of oak with a hood over it against the draught, cushioned, wings at
  // its ends; turned to the fire
  MODELS.hx_inglesettle = (lk) => { const s = [], c = CL[lk & 3];
    s.push(box(.04, .3, 0, 1.96, .9, 5.6, 'oak'), box(.06, .9, .6, 1.94, .92, 5, 'oak', NL));                                  // the box seat, a lid over the log store
    seatBox(s, .06, 1.94, .3, .92, 7, 'oak', c);
    s.push(box(.04, .12, 0, 1.96, .32, 22, 'oak'), box(.02, .1, 22, 1.98, .9, 23.4, 'oak'), box(.06, .14, 21, 1.94, .9, 22, 'oak', NL));       // the high back and the hood
    for (const x of [.02, 1.86]) s.push(box(x, .12, 0, x + .12, .92, 12, 'oak'), box(x, .7, 12, x + .12, .92, 22, 'oak'));                     // the wings
    for (let k = 0; k < 4; k++) s.push(box(.18 + k*.45, .31, 9, .5 + k*.45, .33, 19, 'oak', NL));                                                // the back's fielded panels
    s.push(box(.2, .33, 8.4, 1.8, .44, 12, c, NL));                                                                                               // a long bolster
    return {w: 2, h: 1, solids: s, dims: {seat: 8.2}}; };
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
}
