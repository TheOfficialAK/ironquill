/* Twice the art: the field zone's new 3D pieces (their data in src/world/more/field.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut (the user: "there should never be any environmental asset
   that is straight cut"): a rock is a core and lumps and a broken slab, a ruin's top steps down course by course, a
   fallen tree's end splinters, snow and ice ride up in ridges. Heights in px: a hero 25 px = 175 cm, so 1 px = 7 cm.
   The open fields away from the towns: the woods' windfalls, the moors' boulders, tors and stone rings, the ruins in the
   wilds, the hunters' gear, the wayside, the fords, the desert's grit, the north's ice, the coast's wrecks and shells,
   the fen's bog oak, and what a fight in the open leaves. Laid past a road scene's edge (src/world/scenedress209.js). */
export function fieldModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, prismN, obox, wedge, R5, hh, K} = P, E = P.easeNext || (() => ({}));      // (each creature at its ease, view/propart.js easeNext)
  if (P.easeLive) P.easeLive('fx_marmots');
  Object.assign(MAT, {
    fx_sand: {r: R5('#f2dcae', '#e2c690', '#ccac74', '#a88a5a', '#786240'), tex: 'soil'},          // drifted sand, the dunes' crests pale
    fx_sandstone: {r: R5('#f0b484', '#da9466', '#bc7650', '#94583c', '#663a28'), tex: 'block'},    // the desert's banded red rock
    fx_band: {r: R5('#f6d2a2', '#e4b682', '#c89864', '#a0764a', '#705032'), tex: 'rough'},          // its paler beds between
    fx_termite: {r: R5('#dca070', '#c28252', '#a2663c', '#7e4c2c', '#56321c'), tex: 'soil'},       // a termite tower's baked red earth
    fx_mud: {r: R5('#9a8462', '#7e6a4c', '#64523a', '#4a3c2a', '#30261a'), tex: 'soil'},           // a beaver dam's daub, an ant hill's crumb
    fx_bogwood: {r: R5('#6a5e58', '#524844', '#3e3634', '#2c2626', '#1a1616'), tex: 'grain'},      // bog oak, black from centuries in the peat
    fx_shell: {r: R5('#fbf6ee', '#ece2d2', '#d6c8b2', '#b2a28a', '#82745e'), tex: 'rough'},        // a midden's shells, bleached
    fx_meat: {r: R5('#c46a5a', '#a44e44', '#843a34', '#622826', '#401818')},                       // venison strips drying
    fx_cap: {r: R5('#ff8a76', '#ec5a4c', '#c83c36', '#9a2a28', '#661a1a')},                         // a toadstool's red cap, blackberries' red
    fx_rag: {r: R5('#fbeec0', '#f2d88e', '#dcb660', '#b28a3e', '#7c5e26')},                         // a rag tree's faded cloths
    fx_lava: {r: R5('#6e6660', '#56504c', '#423d3c', '#302c2e', '#1e1b1e'), tex: 'rough'},          // a cooled lava tongue's ropy crust
    fx_needle: {r: R5('#c89a64', '#a87a48', '#886034', '#644426', '#422c18'), tex: 'soil'},       // an ant hill's thatch of pine needles
    fx_oakleaf: {r: R5('#7fae4c', '#5c9040', '#417436', '#2d582e', '#1d3e26')},                     // a felled oak's leaves, the deep green of the standing trees (gfx/leafart.js)
    fx_birchleaf: {r: R5('#b4c860', '#8fae48', '#6c8e3a', '#4c6c30', '#324e26')},                   // a felled birch's
    fx_glow: {r: R5('#ffe09a', '#ffb050', '#f07a2a', '#c04a18', '#7a2a10'), glow: 1}});            // a vent's heat showing in its crack
  const TAU = Math.PI*2, nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v/l); }, cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
  const NL = {noLine: true}, NLS = {noLine: true, noShadow: true};
  // a slab stood on the ground at (x, y), half sizes hx, hy (tiles) and h px tall, its face turned yaw a, leaning t
  // (radians) toward the way b: a standing stone, a broken wall's chunk, a tilted flagstone
  const slab = (x, y, z0, hx, hy, h, a, t, b, m, o) => { const w = [Math.sin(t)*Math.cos(b), Math.sin(t)*Math.sin(b), Math.cos(t)], u0 = [Math.cos(a), Math.sin(a), 0], d = u0[0]*w[0] + u0[1]*w[1];
    const u = nrm([u0[0] - d*w[0], u0[1] - d*w[1], -d*w[2]]), v = cross(w, u);
    return obox([x + w[0]*h/2/K, y + w[1]*h/2/K, z0 + w[2]*h/2], u, v, w, hx*K, hy*K, h/2, m, o); };
  // a ragged rock (a core, lumps round it at seeded angles, a broken facet and a knob on top): never one smooth egg
  const rock = (s, x, y, rx, ry, h, m, sd, i, m2) => { const J = k => hh(i, k, sd);
    s.push(ell(x, y, h*.38, rx, ry, h*.62, m));
    for (let k = 0; k < 4; k++){ const a = (k + J(k))*TAU/4, f = .42 + J(k + 9)*.16; s.push(ell(x + Math.cos(a)*rx*.45, y + Math.sin(a)*ry*.45, h*(.22 + J(k + 4)*.3), rx*f, ry*f, h*(.36 + J(k + 7)*.22), k === 2 && m2 ? m2 : m, NL)); }
    s.push(slab(x + (J(20) - .5)*rx*.5, y + (J(21) - .5)*ry*.5, h*.2, rx*.44, ry*.36, h*.72, J(22)*TAU, .12 + J(23)*.2, J(24)*TAU, m));
    s.push(ell(x + (J(25) - .5)*rx*.4, y + (J(26) - .5)*ry*.4, h*.9, rx*.3, ry*.26, h*.18, m2 || m, NL)); return s; };
  // a log from p to q (tiles, px), r px: bark round, the sawn or broken end showing its pale wood
  const log = (s, p, q, r, m, end) => { const a = [q[0] - p[0], q[1] - p[1], (q[2] - p[2])/K], L = Math.hypot(...a), e = a.map(v => v/L*.03);
    s.push(rod(p, q, r, m || 'bark')); if (end !== false) s.push(rod([p[0] - e[0], p[1] - e[1], p[2] - e[2]*K], [p[0] + e[0], p[1] + e[1], p[2] + e[2]*K], r*.78, 'wood', NL)); return s; };
  // splinters at a broken end: short spikes of pale wood out of the stump of the trunk
  const splinters = (s, p, dir, r, sd, i, n) => { n = n || 5; for (let k = 0; k < n; k++){ const a = k/n*TAU + hh(i, k, sd), off = [Math.cos(a)*r*.55/K, Math.sin(a)*r*.4/K], L = .1 + hh(i, k + 9, sd)*.14;
      s.push(rod([p[0] + off[0], p[1] + off[1]*.3, p[2] + Math.sin(a)*r*.5], [p[0] + off[0] + dir[0]*L, p[1] + off[1]*.3 + dir[1]*L, p[2] + Math.sin(a)*r*.5 + (hh(i, k + 3, sd) - .5)*2], .5 + hh(i, k + 5, sd)*.4, k % 2 ? 'wood' : 'grey', NL)); } };
  // a tuft of grass or scrub at a rock's foot
  const tuft = (s, x, y, z, sz, m) => s.push(ell(x, y, z + sz*.6, .09*sz, .07*sz, 1.6*sz, m || 'turf', NL));
  // a strip of water (a ford's run, a stream under a fallen bridge): ragged banks of overlapping pools, flush with the ground
  const water = (s, x0, x1, y, hw, sd, i) => { for (let k = 0; x0 + k*.3 < x1; k++){ const x = x0 + k*.3 + .15, w = hw*(.8 + hh(i, k, sd)*.4); s.push(ell(x, y + (hh(i, k + 30, sd) - .5)*.1, .1, .24, w, .6, 'water', NLS)); s.push(sph(Math.min(x1 - .1, x + (hh(i, k + 50, sd) - .5)*.2), y + w*(hh(i, k + 60, sd) < .5 ? -1 : 1)*.95, .4, 1.2, 'rstone2', NL)); } };
  // a bracken frond: its stem arching out from the crown, the blade laid along its end
  const frond = (s, x, y, a, L, z, m) => { s.push(rod([x, y, .5], [x + Math.cos(a)*L*.6, y + Math.sin(a)*L*.6, z], .5, m, NL), ell(x + Math.cos(a)*L*.75, y + Math.sin(a)*L*.75, z*.85, L*.32, .06, 1, m, NL)); };

  /* ------------------------------------------------------------------ the woods: windfall, brake and ring */
  // the crown of a felled broadleaf, down along x from x0 to x1: limbs splayed to either side, small clumps of leaf along them,
  // crushed where it lies (its leaves turn and drop with the month, view/propart.js SEASONAL)
  const crown = (s, x0, x1, z0, h, m, sd, n) => { for (let k = 0; k < n; k++){ const f = (k + hh(k, 11, sd))/n, x = x0 + f*(x1 - x0 - .22), q = k % 2 ? 1 : -1, r = (.2 + hh(k, 12, sd)*.22)*(1 - f*.35), up = hh(k, 13, sd)*h*(1 - f*.4), X = Math.min(x1 - .06, x + .2), Y = .5 + q*r;
      s.push(rod([x, .5, z0], [X, Y, z0*.5 + up], .55, m === 'fx_birchleaf' ? 'birch' : 'bark', NL)); for (let j = 0; j < 6; j++) s.push(ell(X - .07 + (hh(k, 14 + j, sd) - .5)*.32, Y + (hh(k, 20 + j, sd) - .5)*.26, Math.max(1.1, z0*.5 + up + (hh(k, 26 + j, sd) - .5)*5), .055 + hh(k, 32 + j, sd)*.035, .05 + hh(k, 38 + j, sd)*.03, .9 + hh(k, 44 + j, sd)*.6, m, NL)); } };
  // a fallen oak (3x1): the trunk down along x, its torn root plate reared up at one end with the earth in its roots, the
  // crown's broken limbs at the other, a branch propping it off the ground
  MODELS.fx_fallenoak = (v, sd) => { const s = [], z = 4.2;
    log(s, [.62, .52, z], [2.55, .48, 3.4], 3.8, 'bark', false);
    s.push(ell(.36, .5, 8, .1, .24, 7, 'earth'));      // the root plate on end, ragged: earth in clods between roots that reach out past it, some hanging, a rag of moss along its top
    for (let k = 0; k < 9; k++){ const a = k/9*TAU + hh(k, 21, sd)*.5, r = .2 + hh(k, 22, sd)*.12; s.push(ell(.33 + hh(k, 23, sd)*.06, .5 + Math.cos(a)*r, 8 + Math.sin(a)*r*28, .07, .09 + hh(k, 24, sd)*.05, 2.2 + hh(k, 25, sd)*1.6, 'earth', NL)); }
    for (let k = 0; k < 11; k++){ const a = k/11*TAU + hh(k, 1, sd)*.4, r = .34 + hh(k, 2, sd)*.16, y = .5 + Math.cos(a)*r, z = Math.max(.6, 8 + Math.sin(a)*r*30), x = .3 + (hh(k, 3, sd) - .5)*.16; s.push(rod([.42, .5, 8], [x, .5 + (y - .5)*.7, 8 + (z - 8)*.7], 1 + hh(k, 4, sd)*.5, 'bark', NL), rod([x, .5 + (y - .5)*.7, 8 + (z - 8)*.7], [x - .06, y + (hh(k, 5, sd) - .5)*.12, Math.max(.4, z - hh(k, 6, sd)*3)], .5, 'bark', NL)); }
    for (let k = 0; k < 4; k++) s.push(ell(.34, .34 + k*.11, 14 + hh(k, 7, sd)*2.4, .07, .06, .9, 'moss', NL));
    s.push(ell(.45, .5, .3, .2, .34, 1.4, 'earth', NLS));      // the pit it tore out
    for (const [y1, z1] of [[.12, 9], [.88, 11], [.3, 13]]) s.push(rod([2.4, .48, 4], [2.9, y1, z1], 1.4, 'bark'), rod([2.9, y1, z1], [2.96, y1 + (y1 < .5 ? -.06 : .06), z1 + 3], .6, 'bark', NL));
    s.push(rod([2.1, .5, 3.6], [2.2, .9, 0], 1.3, 'bark'), rod([1.6, .45, 7], [1.75, .15, 11], .9, 'bark', NL));
    crown(s, 1.75, 2.9, 4, 11, 'fx_oakleaf', sd, v & 1 ? 13 : 10);
    return {w: 3, h: 1, solids: s}; };
  // a torn root plate (2x1): the stump's disc of earth and roots stood on edge, the pit before it with water in it
  MODELS.fx_rootplate = (v, sd) => { const s = [];
    s.push(ell(1, .4, 11, .7, .14, 13, 'earth'), ell(.62, .42, 16, .3, .12, 7, 'earth', NL), ell(1.36, .38, 15, .28, .12, 8, 'earth', NL), ell(1, .36, 22, .34, .1, 4, 'turf', NL), ell(1.3, .34, 21, .16, .08, 3, 'turf', NL));
    for (let k = 0; k < 9; k++){ const a = k/9*Math.PI + hh(k, 1, sd)*.3, r = .62 + hh(k, 2, sd)*.12; s.push(rod([1, .45, 10], [1 + Math.cos(a)*r, .45 + hh(k, 3, sd)*.1, 10 + Math.sin(a)*13], .6 + hh(k, 4, sd)*.5, 'bark', NL)); }
    log(s, [1.02, .46, 6], [1.04, .98, 4.5], 3.4, 'bark');      // the stump of the trunk out of it, sawn through
    s.push(ell(1, .72, .2, .5, .22, 1, 'earth', NLS), ell(1.05, .72, .35, .3, .12, .5, 'water', NLS));
    for (let k = 0; k < 4; k++) s.push(sph(.4 + k*.4 + hh(k, 5, sd)*.1, .86, 1, 1.4, 'rstone2', NL));
    return {w: 2, h: 1, solids: s}; };
  // a fallen birch (3x1): a slim white trunk snapped a man's height up, the stump left standing jagged, the top down along x
  MODELS.fx_fallenbirch = (v, sd) => { const s = [cyl(.35, .5, .13, 0, 10, 'birch')];
    for (let k = 0; k < 5; k++) s.push(cone(.35 + (hh(k, 1, sd) - .5)*.12, .5 + (hh(k, 2, sd) - .5)*.12, .05, .01, 10, 12 + hh(k, 3, sd)*5, k % 2 ? 'wood' : 'birch', NL));      // the jagged snap
    log(s, [.55, .52, 9], [2.85, .46, 1.6], 2.4, 'birch', false); splinters(s, [.56, .52, 9.2], [-1, 0], 2.4, sd, 7, 4);
    for (let k = 0; k < 5; k++){ const x = 1.3 + k*.35, y = hh(k, 4, sd) < .5 ? .2 : .8; s.push(rod([x, .5, 5 - k*.7], [x + .2, y, 7 + hh(k, 5, sd)*4], .5, 'birch', NL)); }
    crown(s, 1.8, 2.92, 2, 8, 'fx_birchleaf', sd, v & 1 ? 9 : 12);
    return {w: 3, h: 1, solids: s}; };
  // a fallen pine (4x1): a long trunk, its stubs of branches, the crown still green and spread at its far end
  MODELS.fx_fallenpine = (v, sd) => { const s = [], lk = v % 3, x0 = [.15, .62, .34][lk], tip = [3.72, 3.3, 3.92][lk], bow = [.05, -.13, .15][lk], full = [1, 1.12, .84][lk], Y = x => .5 + bow*Math.sin((x - x0)/(tip - x0)*Math.PI), T = f => x0 + (tip - x0)*f;      /* (three of them: whole, its top snapped off and lying on beyond, and a long thin one; each a little bowed) */
    log(s, [x0, .5, 3.6], [T(.45), Y(T(.45)), 3.2], 3.2*(lk === 2 ? .85 : 1), 'bark'); log(s, [T(.43), Y(T(.43)), 3.2], [T(.9), Y(T(.9)), 2.6], 2.6, 'bark', false);
    for (let k = 0; k < 6; k++){ const x = T(.27 + k*.1), y = Y(x), up = hh(k, 1 + lk*7, sd) < .5; s.push(rod([x, y, 4], [x + .1, up ? y : y + (k % 2 ? -.4 : .4), up ? 7 + hh(k, 2 + lk, sd)*4.5 : 2], .6, 'bark', NL)); }
    for (let k = 0; k < 11; k++){ const f = k/10, x = T(.38 + f*.6), y = Y(x), w = .44*full*(1 - f*(lk === 1 ? .45 : .8))*(.82 + hh(k, 11 + lk, sd)*.36);      // its boughs, whorl by whorl, long by the trunk's middle and short at the tip, those under it crushed flat
      for (const q of [-1, 1]){ const j = hh(k, q + 5 + lk*3, sd); if (j < .14) continue; s.push(rod([x, y, 3.4], [x + .3 + j*.12, y + q*w, 2.4 + j*2], .5, 'bark', NL), ell(x + .2 + j*.1, y + q*w*.62, 3 + j*1.6, .17, w*.48, 1.5 + j*.7, 'pine', NL)); }
      if (k % 2) s.push(ell(x + .16, y + (hh(k, 3, sd) - .5)*.1, 6.2 + hh(k, 4 + lk, sd)*(3.8 - f*2.6), .16, .1, 2.5*(1 - f*.5), 'pine', NL)); }
    if (lk === 1) s.push(rod([3.42, .62, 1.2], [3.92, .8, 1], 1, 'bark', NL), ell(3.6, .67, 1.8, .2, .15, 1.6, 'pine', NL), ell(3.84, .78, 1.4, .13, .09, 1.2, 'pine', NL)); else s.push(cone(tip, Y(tip), .1, .01, 2, 5, 'pine', NL));
    s.push(ell(x0 + .05, .5, .4, .2, .3, 1.2, 'earth', NLS));
    return {w: 4, h: 1, solids: s}; };
  // a mossy log (2x1): an old trunk rotting into the ground, moss down its back, bracket fungus and toadstools on it
  MODELS.fx_mossylog = (v, sd) => { const s = [];
    log(s, [.1, .52, 2.6], [1.88, .48, 2.4], 2.8, 'bark'); s.push(rod([.15, .5, 3.6], [1.85, .5, 3.4], 2.1, 'moss', NL));
    for (let k = 0; k < 4; k++) s.push(ell(.4 + k*.38, .32, 3 + hh(k, 1, sd)*1.2, .09, .07, .7, 'fungus', NL));
    for (let k = 0; k < 3; k++){ const x = .5 + hh(k, 2, sd)*1, y = .86; s.push(cyl(x, y, .02, 0, 1.6, 'cream', NL), ell(x, y, 1.8, .06, .05, .8, (v & 1) ? 'fungus' : 'fx_cap', NL)); }
    s.push(ell(1.2, .8, .5, .16, .1, 1.2, 'turf', NL)); return {w: 2, h: 1, solids: s}; };
  // a shattered stump (1x1): a thick trunk broken off chest-high, its top a crown of jagged spikes, ivy up one side
  MODELS.fx_snagstump = (v, sd) => { const s = [cyl(.5, .5, .24, 0, 12, 'bark'), ell(.5, .5, .6, .32, .3, 1.6, 'bark', NL)];
    for (let k = 0; k < 7; k++){ const a = k/7*TAU + hh(k, 1, sd)*.5; s.push(cone(.5 + Math.cos(a)*.15, .5 + Math.sin(a)*.15, .07, .01, 11, 13 + hh(k, 2, sd)*7, k % 3 ? 'bark' : 'wood', NL)); }
    for (let k = 0; k < 5; k++) s.push(ell(.3 + hh(k, 3, sd)*.06, .34, 2 + k*2.2, .07, .05, 1.3, 'yew', NL));
    return {w: 1, h: 1, solids: s}; };
  // a hollow log (2x1): a great trunk gone hollow, its dark mouth to the front, a fox's earth under its end
  MODELS.fx_hollowlog = (v, sd) => { const s = [];
    s.push(rod([.08, .5, 4.4], [1.9, .5, 4.4], 4.6, 'bark', {cut: [rod([.02, .5, 4.4], [1.7, .5, 4.4], 3.2, 'bark')]}));
    s.push(rod([.05, .5, 4.4], [.09, .5, 4.4], 3.2, 'black', NL), ell(.3, .5, 8.6, .26, .2, 1.4, 'moss', NL), ell(1.4, .55, 8.5, .3, .2, 1.4, 'moss', NL));
    s.push(ell(1.95, .72, .2, .16, .14, 1, 'earth', NLS), ell(1.6, .9, .6, .14, .08, 1.4, 'turf', NL));
    return {w: 2, h: 1, solids: s}; };
  // a windthrow (3x3): two trees blown down across each other, one's root plate up, a third leaning hung up in them
  MODELS.fx_windthrow = (v, sd) => { const s = [];
    log(s, [.4, .5, 4], [2.7, 2.5, 3], 3.4, 'bark', false); s.push(ell(.28, .36, 10, .1, .36, 12, 'earth'), ell(.26, .38, 14, .08, .3, 6, 'turf', NL));
    for (let k = 0; k < 6; k++){ const a = k/6*TAU + hh(k, 1, sd); s.push(rod([.32, .4, 10], [.26, .4 + Math.cos(a)*.34, 10 + Math.sin(a)*10], .7, 'bark', NL)); }
    log(s, [2.6, .3, 3.4], [.5, 2.6, 6.4], 3, 'bark'); splinters(s, [.48, 2.62, 6.4], [-.7, .7], 3, sd, 3, 5);
    log(s, [2.75, 2.7, 0], [1.5, 1.4, 22], 2.6, 'bark'); s.push(cyl(2.75, 2.7, .2, 0, 3, 'bark'));
    for (let k = 0; k < 5; k++) s.push(ell(1.3 + hh(k, 2, sd)*.4, 1.2 + hh(k, 3, sd)*.4, 21 + hh(k, 4, sd)*5, .22, .2, 3.4, 'pine', NL));
    for (let k = 0; k < 4; k++) s.push(ell(.6 + k*.5, 2.7 - k*.5, 1, .2, .12, 1.8, 'turf', NL));
    return {w: 3, h: 3, solids: s}; };
  // a bramble thicket (1x1): arching canes bowed over into a mound, leaves and blackberries on them
  MODELS.fx_bramble = (v, sd) => { const s = [ell(.5, .5, 4, .4, .38, 6, 'hedge'), ell(.36, .58, 7, .22, .2, 4, 'hedge', NL), ell(.64, .4, 8, .2, .2, 4, 'yew', NL)];
    for (let k = 0; k < 8; k++){ const a = k/8*TAU + hh(k, 1, sd); s.push(rod([.5 + Math.cos(a)*.1, .5 + Math.sin(a)*.1, 6], [.5 + Math.cos(a)*.44, .5 + Math.sin(a)*.42, 1 + hh(k, 2, sd)*3], .5, 'rust', NL)); }
    for (let k = 0; k < 7; k++) s.push(sph(.2 + hh(k, 3, sd)*.6, .2 + hh(k, 4, sd)*.6, 6 + hh(k, 5, sd)*5, .7, (v & 1) ? 'fx_cap' : 'black', NLS));
    return {w: 1, h: 1, solids: s}; };
  // a bramble bank (2x2): a long tangle of brambles over an old wall's tumbled stones, a dog rose climbing through it
  MODELS.fx_bramblebank = (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++) s.push(sph(.25 + k*.3, 1.2 + (hh(k, 1, sd) - .5)*.3, 1.4, 2.4, 'rstone2', NL));
    for (let k = 0; k < 6; k++){ const x = .3 + k*.28 + hh(k, 2, sd)*.1, y = .5 + hh(k, 3, sd)*1, r = .26 + hh(k, 4, sd)*.12; s.push(ell(x, y, 4 + hh(k, 5, sd)*3, r, r*.9, 5 + hh(k, 6, sd)*3, k % 2 ? 'hedge' : 'yew', k ? NL : undefined)); }
    for (let k = 0; k < 12; k++){ const x = .2 + hh(k, 7, sd)*1.6, y = .3 + hh(k, 8, sd)*1.4; s.push(rod([x, y, 8], [Math.max(.05, Math.min(1.95, x + (hh(k, 9, sd) - .5)*.5)), Math.max(.05, Math.min(1.95, y + (hh(k, 10, sd) - .5)*.5)), 1], .45, 'rust', NL)); }
    for (let k = 0; k < 6; k++) s.push(sph(.2 + hh(k, 11, sd)*1.6, .3 + hh(k, 12, sd)*1.4, 8 + hh(k, 13, sd)*3, .9, k % 2 ? 'blossom' : 'black', NLS));
    return {w: 2, h: 2, solids: s}; };
  // a fern brake (1x1): bracken fronds in a spray, arching out from the crown, the old brown ones under the green
  MODELS.fx_fernbrake = (v, sd) => { const s = [ell(.5, .5, .5, .3, .28, 1.4, 'autumn', NL)];
    for (let k = 0; k < 10; k++){ const a = k/10*TAU + hh(k, 1, sd)*.4; frond(s, .5, .5, a, .36 + hh(k, 2, sd)*.08, 6 + hh(k, 3, sd)*4, k % 4 === 3 ? 'autumn' : (v & 1) ? 'leaf' : 'turf'); }
    return {w: 1, h: 1, solids: s}; };
  // a fern bank (2x1): a stand of bracken waist-high along a bank, a fallen branch through it
  MODELS.fx_fernbank = (v, sd) => { const s = [];
    for (const c of [.35, .95, 1.55]) for (let k = 0; k < 8; k++){ const a = k/8*TAU + hh(k, c*7, sd)*.5; frond(s, c + (hh(k, 2, sd) - .5)*.1, .5, a, .32 + hh(k, c*3, sd)*.08, 7 + hh(k, c*5, sd)*5, k % 5 === 4 ? 'autumn' : 'turf'); }
    log(s, [.1, .8, 1.2], [1.6, .3, 2], 1.1, 'bark'); return {w: 2, h: 1, solids: s}; };
  // a mushroom ring (2x2): a fairy ring of toadstools round a patch of darker grass, a few grown big
  MODELS.fx_fairyring = (v, sd) => { const s = [ell(1, 1, .05, .78, .72, .2, 'grass', NLS)];
    for (let k = 0; k < 15; k++){ const a = k/15*TAU + hh(k, 1, sd)*.2, x = 1 + Math.cos(a)*.66, y = 1 + Math.sin(a)*.6, big = hh(k, 2, sd) < .25, h = big ? 3.4 : 1.6 + hh(k, 3, sd);
      s.push(cyl(x, y, big ? .035 : .022, 0, h, 'cream', NL), ell(x, y, h + .3, big ? .1 : .06, big ? .09 : .05, big ? 1.2 : .7, (v & 1) ? 'fungus' : k % 3 ? 'fx_cap' : 'fungus', NL)); }
    return {w: 2, h: 2, solids: s}; };
  // a stump with brackets (1x1): a low sawn stump, shelf fungus stepped up its side, its rings showing on top
  MODELS.fx_brackets = (v, sd) => { const s = [cyl(.5, .5, .26, 0, 6, 'bark'), cyl(.5, .5, .2, 6, 6.3, 'wood', NL)];
    for (let k = 0; k < 5; k++){ const a = .6 + k*.5 + hh(k, 1, sd)*.2; s.push(ell(.5 + Math.cos(a)*.27, .5 + Math.sin(a)*.27, 1.5 + k*1, .1, .08, .7, k % 2 ? 'fungus' : 'cream', NL)); }
    for (const a of [.4, 2.4, 4]) s.push(rod([.5, .5, .8], [.5 + Math.cos(a)*.42, .5 + Math.sin(a)*.42, .2], 1.2, 'bark', NL));
    return {w: 1, h: 1, solids: s}; };
  // a woodcutters' log pile (2x1): trunks laid in a pyramid between stakes, their sawn ends to the front, bark on the top
  MODELS.fx_logpile = (v, sd) => { const s = [];
    [[3, 2.6], [2, 7.4], [1, 12]].forEach(([n, z], r) => { for (let k = 0; k < n; k++){ const y = .5 + (k - (n - 1)/2)*.27; log(s, [.12 + hh(r, k, sd)*.08, y, z], [1.86 - hh(r, k + 5, sd)*.08, y, z], 2.5, 'bark'); } });
    for (const x of [.3, 1.7]) for (const y of [.08, .92]) s.push(rod([x, y, 0], [x, y, 9], .7, 'oak'));
    return {w: 2, h: 1, solids: s}; };
  // a charcoal clamp (2x2): the burners' mound of turf over the stacked wood, its vents sooted, a ladder and a rake by it
  MODELS.fx_charclamp = (v, sd) => { const s = [cone(1, 1, .82, .28, 0, 13, 'sodturf'), ell(1, 1, 13, .3, .28, 2.4, 'sodturf', NL)];
    for (let k = 0; k < 8; k++){ const a = k/8*TAU + hh(k, 1, sd)*.3, d = .5 + hh(k, 2, sd)*.25; s.push(ell(1 + Math.cos(a)*d, 1 + Math.sin(a)*d, 13*(1 - d/.82) + 1, .14, .12, 2, k % 3 ? 'turf' : 'earth', NL)); }
    for (const a of [.8, 2.6, 4.4]) s.push(sph(1 + Math.cos(a)*.45, 1 + Math.sin(a)*.45, 6.5, 1, 'soot', NL));
    s.push(rod([1.85, .2, 0], [1.6, .5, 14], .6, 'wood'), rod([1.95, .32, 0], [1.7, .62, 14], .6, 'wood'));
    for (let k = 1; k < 5; k++) s.push(rod([1.85 - k*.05, .2 + k*.06, k*2.8], [1.95 - k*.05, .32 + k*.06, k*2.8], .4, 'wood', NL));
    s.push(rod([.1, 1.9, 0], [.4, 1.5, 10], .5, 'wood', NL), box(.32, 1.44, 9, .5, 1.56, 10, 'iron', NL));
    return {w: 2, h: 2, solids: s}; };
  // an ant hill (1x1): a wood ants' dome of needles and twigs, a crumbled flank
  MODELS.fx_anthill = (v, sd) => { const s = [cone(.5, .5, .4, .14, 0, 7, 'fx_needle'), ell(.5, .5, 7, .18, .17, 3, 'fx_needle', NL), ell(.56, .44, 5, .2, .18, 3.5, 'autumn', NL)];
    for (let k = 0; k < 6; k++){ const a = k/6*TAU + hh(k, 1, sd); s.push(ell(.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.28, 1.6, .13, .11, 2.2, k === 1 ? 'fx_mud' : 'fx_needle', NL)); }
    for (let k = 0; k < 5; k++) s.push(rod([.4 + hh(k, 2, sd)*.2, .4 + hh(k, 3, sd)*.2, 7], [.3 + hh(k, 4, sd)*.4, .3 + hh(k, 5, sd)*.4, 3], .3, 'wood', NL));
    return {w: 1, h: 1, solids: s}; };
  // a beaver dam (3x1): sticks and mud laid across a stream, the pond high behind it (to -y), the water spilling over
  MODELS.fx_beaverdam = (v, sd) => { const s = [];
    for (let k = 0; k < 10; k++){ const x = .15 + k*.29; s.push(ell(x, .2, .3, .18, .18, .5, 'water', NLS), ell(x, .86, .1, .18, .12, .4, 'water', NLS)); }
    for (let k = 0; k < 8; k++) s.push(ell(.22 + k*.365, .52, 2.6 + hh(k, 1, sd)*1.2, .22, .2, 3.4 + hh(k, 2, sd)*1.5, 'fx_mud', k ? NL : undefined));
    for (let k = 0; k < 22; k++){ const x = .3 + hh(k, 3, sd)*2.4, a = (hh(k, 4, sd) - .5)*1.6, L = .2 + hh(k, 5, sd)*.16, z = 3 + hh(k, 6, sd)*4;
      s.push(rod([x - Math.cos(a)*L, .52 - Math.sin(a)*L*.6, z - 1], [x + Math.cos(a)*L, .52 + Math.sin(a)*L*.6, z + (hh(k, 7, sd) - .5)*3], .5 + hh(k, 8, sd)*.4, k % 3 ? 'bark' : 'wood', NL)); }
    return {w: 3, h: 1, solids: s}; };
  // a beaver lodge (2x2): a dome of sticks plastered with mud standing in its pond, the gnawed sticks bristling from it
  MODELS.fx_beaverlodge = (v, sd) => { const s = [ell(1, 1, .1, .9, .88, .5, 'water', NLS), ell(1, 1, 0, .62, .58, 12, 'fx_mud'), ell(.9, 1.1, 9, .32, .3, 5, 'fx_mud', NL)];
    for (let k = 0; k < 24; k++){ const a = hh(k, 1, sd)*TAU, d = .2 + hh(k, 2, sd)*.38, z = 12*Math.sqrt(Math.max(0, 1 - (d/.62)**2)), b = a + (hh(k, 3, sd) - .5)*2;
      s.push(rod([1 + Math.cos(a)*d, 1 + Math.sin(a)*d*.94, z], [1 + Math.cos(a)*d + Math.cos(b)*.2, 1 + Math.sin(a)*d*.94 + Math.sin(b)*.2, z + (hh(k, 4, sd) - .3)*3], .5, k % 4 ? 'bark' : 'wood', NL)); }
    for (let k = 0; k < 5; k++) s.push(sph(.25 + k*.35, 1.85, .3, 1.3, 'rstone2', NL));
    return {w: 2, h: 2, solids: s}; };
  // beaver-felled stumps (1x1): three stumps gnawed to points, chips round them, a birch still standing half gnawed through
  MODELS.fx_gnawed = (v, sd) => { const s = [];
    for (const [x, y, h] of [[.25, .3, 4], [.7, .3, 3], [.3, .75, 5]]) s.push(cyl(x, y, .09, 0, h, 'bark'), cone(x, y, .085, .01, h, h + 2.6, 'wood', NL));
    s.push(cyl(.72, .74, .1, 0, 2.4, 'birch'), cone(.72, .74, .1, .04, 2.4, 3.6, 'wood', NL), cone(.72, .74, .04, .1, 3.6, 4.8, 'wood', NL), cyl(.72, .74, .09, 4.8, 21, 'birch'), rod([.72, .74, 15], [.52, .64, 21], .6, 'birch', NL), rod([.72, .74, 17], [.9, .62, 22], .6, 'birch', NL));
    for (const [x, y, z, r] of [[.72, .74, 23, .2], [.54, .64, 21, .16], [.9, .62, 22, .15], [.7, .56, 25, .14], [.8, .86, 20, .14]]) s.push(ell(x, y, z, r, r*.9, 3.6, 'birchleaf', NL));
    for (let k = 0; k < 8; k++) s.push(box(.1 + hh(k, 1, sd)*.8, .1 + hh(k, 2, sd)*.8, 0, .15 + hh(k, 1, sd)*.8, .13 + hh(k, 2, sd)*.8, .4, 'newwood', NLS));
    return {w: 1, h: 1, solids: s}; };
  // a dead snag (1x1): a tall dead tree, its bark half fallen, limbs broken short, a woodpecker's holes
  MODELS.fx_snag = (v, sd) => { const s = [cone(.5, .5, .2, .1, 0, 40, 'grey'), cone(.5, .5, .1, .02, 40, 46, 'grey', NL), ell(.5, .5, .6, .3, .28, 1.4, 'grey', NL)];
    for (let k = 0; k < 6; k++){ const a = k*2.3 + hh(k, 1, sd), z = 14 + k*4.5, L = .16 + hh(k, 2, sd)*.16; s.push(rod([.5, .5, z], [.5 + Math.cos(a)*L, .5 + Math.sin(a)*L, z + 5], .9 - k*.08, 'grey', NL)); }
    for (let k = 0; k < 3; k++) s.push(sph(.5 + Math.cos(.6 + k)*.13, .5 + Math.sin(.6 + k)*.13, 18 + k*7, .9, 'black', NLS));
    s.push(box(.33, .62, 0, .45, .7, 16, 'bark', NL));      // a strip of bark still on it
    return {w: 1, h: 1, solids: s}; };
  // a lightning-struck oak (1x1): the trunk split down its middle, the halves sprung apart, the wound charred black
  MODELS.fx_struck = (v, sd) => { const s = [cyl(.5, .5, .26, 0, 8, 'bark')];
    s.push(rod([.42, .5, 7], [.22, .48, 30], 2.8, 'bark'), rod([.58, .5, 7], [.8, .52, 27], 2.6, 'bark'), rod([.44, .5, 8], [.28, .5, 26], 1.2, 'char', NL), rod([.56, .5, 8], [.74, .5, 24], 1.2, 'char', NL));
    s.push(cone(.22, .48, .07, .01, 30, 35, 'char', NL), cone(.8, .52, .06, .01, 27, 31, 'grey', NL), rod([.24, .48, 24], [.06, .3, 32], .8, 'bark', NL), rod([.78, .52, 22], [.94, .7, 28], .8, 'bark', NL));
    for (let k = 0; k < 4; k++) s.push(ell(.12 + k*.25, .2 + hh(k, 1, sd)*.6, .3, .1, .1, .6, 'ash', NLS));
    return {w: 1, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the moors: boulders, tors and outcrops */
  // a boulder field (3x2): a spill of grey boulders, big and small, lichen on their tops, heather in between
  MODELS.fx_boulderfield = (v, sd) => { const s = [], R = [[.55, .6, .42, 12], [1.5, 1.25, .5, 15], [2.45, .55, .36, 10], [.7, 1.5, .28, 7], [2.5, 1.55, .3, 8], [1.45, .4, .24, 6]];
    R.forEach(([x, y, r, h], i) => rock(s, x, y, r, r*.85, h, (v & 1) ? 'crag' : 'granite', sd, i, 'lichen'));
    for (let k = 0; k < 8; k++) s.push(sph(.2 + hh(k, 1, sd)*2.6, .15 + hh(k, 2, sd)*1.7, .6, 1.2 + hh(k, 3, sd), 'granite', NL));
    for (let k = 0; k < 5; k++) tuft(s, .3 + hh(k, 4, sd)*2.4, .3 + hh(k, 5, sd)*1.4, 0, 1.4, k % 2 ? 'purple' : 'turf');
    return {w: 3, h: 2, solids: s}; };
  // boulders (2x2): three big stones leaning together, the gap between them dark, ferns in its mouth
  MODELS.fx_boulders = (v, sd) => { const s = []; rock(s, .62, .7, .5, .44, 16, 'granite', sd, 1, 'lichen'); rock(s, 1.4, .62, .46, .4, 13, 'granite', sd, 2, 'moss'); rock(s, 1.1, 1.42, .42, .38, 10, 'granite', sd, 3);
    s.push(ell(1.02, 1.02, 1, .12, .1, 2, 'black', NLS)); frond(s, 1, 1.1, 1.2, .3, 5, 'turf'); frond(s, 1, 1.1, 2.4, .26, 4, 'turf');
    return {w: 2, h: 2, solids: s}; };
  // an erratic (2x2): one great boulder dropped by the ice on the open moor, taller than a man, a slab split off its flank
  MODELS.fx_erratic = (v, sd) => { const s = []; rock(s, 1, 1, .78, .7, 30, (v & 1) ? 'crag' : 'granite', sd, 4, 'lichen');
    s.push(slab(.6, 1.45, 0, .3, .12, 14, .4, .35, 2, 'granite'));
    for (let k = 0; k < 6; k++) tuft(s, .2 + hh(k, 1, sd)*1.6, k % 2 ? .12 : 1.88, 0, 1.3);
    return {w: 2, h: 2, solids: s}; };
  // a tor (3x3): granite in stacked weathered slabs, three stacks of pillows of rock, the clitter of broken blocks round them
  MODELS.fx_tor = (v, sd) => { const s = [], stack = (x, y, n, r0, i) => { let z = 0; for (let k = 0; k < n; k++){ const r = r0*(1 - k*.12) + (hh(i, k, sd) - .5)*.06, h = 7 + hh(i, k + 9, sd)*3;
      s.push(ell(x + (hh(i, k + 3, sd) - .5)*.12, y + (hh(i, k + 5, sd) - .5)*.12, z + h/2, r, r*.86, h/2 + 1, 'granite', k ? NL : undefined), slab(x + (hh(i, k + 7, sd) - .5)*.1, y, z + 1, r*.8, r*.62, h - 1.5, hh(i, k + 11, sd)*TAU, .05, 0, 'granite')); z += h - .6; }
      s.push(ell(x, y, z + .4, r0*.5, r0*.4, 1, 'lichen', NL)); };
    stack(1.0, 1.1, 5, .62, 1); stack(2.1, 1.5, 4, .5, 2); stack(1.4, 2.25, 3, .46, 3);
    for (let k = 0; k < 12; k++){ const a = hh(k, 1, sd)*TAU, d = 1.05 + hh(k, 2, sd)*.35; const x = 1.5 + Math.cos(a)*d, y = 1.5 + Math.sin(a)*d; if (x < .2 || y < .2 || x > 2.8 || y > 2.8) continue; s.push(slab(x, y, 0, .12 + hh(k, 3, sd)*.06, .1, 2 + hh(k, 4, sd)*3, a, .3, a + 1, 'granite')); }
    return {w: 3, h: 3, solids: s}; };
  // a rock outcrop (2x2): bedrock breaking the turf in tilted beds, their broken edges stepping down, grass on the shelves
  MODELS.fx_outcrop = (v, sd) => { const s = [], m = (v & 1) ? 'crag' : 'rstone3';
    for (let k = 0; k < 5; k++){ const y = .3 + k*.32, h = 6 + (2 - Math.abs(k - 2))*5 + hh(k, 1, sd)*3; s.push(slab(1 + (hh(k, 2, sd) - .5)*.2, y, -2, .72 - Math.abs(k - 2)*.1, .14, h, .08, .45, -Math.PI/2, m)); tuft(s, .5 + hh(k, 3, sd)*.9, y + .12, h*.7, 1); }
    for (let k = 0; k < 5; k++) s.push(sph(.2 + hh(k, 4, sd)*1.6, 1.85, .6, 1.3, m, NL));
    return {w: 2, h: 2, solids: s}; };
  // a crag (3x2): a low cliff of grey rock, its face to the front in broken buttresses, a rowan rooted in a crack on top
  MODELS.fx_crag = (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++){ const x = .3 + k*.48, h = 20 + hh(k, 1, sd)*14; s.push(slab(x, .7 + hh(k, 2, sd)*.15, 0, .28, .5, h, (hh(k, 3, sd) - .5)*.3, .06, Math.PI/2, 'crag'), ell(x, .62, h - 1, .24, .4, 3, k % 2 ? 'turf' : 'crag', NL)); }
    for (let k = 0; k < 7; k++) s.push(sph(.2 + hh(k, 4, sd)*2.6, 1.6 + hh(k, 5, sd)*.25, 1, 1.6 + hh(k, 6, sd)*1.2, 'crag', NL));
    s.push(rod([1.5, .6, 30], [1.62, .6, 40], .9, 'bark'), ell(1.64, .6, 42, .26, .22, 4, 'leaf', NL), sph(1.56, .72, 40, .9, 'apple', NLS));
    return {w: 3, h: 2, solids: s}; };
  // scree (2x1): broken stone spilled in a fan, the bigger blocks at its foot
  MODELS.fx_scree = (v, sd) => { const s = [ell(1, .5, 0, .9, .4, 3, 'spoil', NL)];
    for (let k = 0; k < 16; k++){ const x = .15 + hh(k, 1, sd)*1.7, y = .15 + hh(k, 2, sd)*.7, big = y > .6; s.push(slab(x, y, 0, big ? .1 : .06, big ? .08 : .05, big ? 3 : 1.6, hh(k, 3, sd)*TAU, .4, hh(k, 4, sd)*TAU, k % 3 ? 'crag' : 'rstone3')); }
    return {w: 2, h: 1, solids: s}; };
  // a rock pile (1x1): stones cleared off a field and heaped at its corner, nettles round it
  MODELS.fx_rockpile = (v, sd) => { const s = [];
    for (let k = 0; k < 9; k++){ const a = k*2.4, d = k < 6 ? .22 : .06, z = k < 6 ? 1.4 : 3.8; s.push(ell(.5 + Math.cos(a)*d, .5 + Math.sin(a)*d, z + (k === 8 ? 2 : 0), .14 + hh(k, 1, sd)*.04, .12, 1.8, k % 2 ? 'rstone2' : 'rstone3', k < 3 ? undefined : NL)); }
    for (let k = 0; k < 4; k++) tuft(s, .15 + hh(k, 2, sd)*.7, k % 2 ? .12 : .88, 0, 1.3, 'yew');
    return {w: 1, h: 1, solids: s}; };
  // a split rock (2x1): a boulder cleft in two, a birch grown up out of the split and prising it open
  MODELS.fx_splitrock = (v, sd) => { const s = []; rock(s, .56, .5, .4, .38, 14, 'granite', sd, 5, 'lichen'); rock(s, 1.44, .5, .38, .38, 13, 'granite', sd, 6, 'moss');
    s.push(cyl(1, .5, .07, 0, 30, 'birch'), rod([1, .5, 22], [.8, .4, 30], .7, 'birch', NL), rod([1, .5, 25], [1.2, .62, 32], .6, 'birch', NL));
    for (const [x, y, z, r] of [[1, .5, 33, .3], [.78, .42, 29, .22], [1.22, .62, 31, .22], [.96, .66, 37, .2], [1.1, .36, 35, .18]]) s.push(ell(x, y, z, r, r*.88, 4.6, 'birchleaf', NL));
    return {w: 2, h: 1, solids: s}; };
  // a flat rock (1x1): a low lichened slab breaking the turf, a sunning stone
  MODELS.fx_flatrock = (v, sd) => { const s = [slab(.5, .5, -1, .36, .3, 4, .3, .08, 1, 'rstone2'), slab(.62, .42, 1, .2, .16, 3, 1.1, .1, 2, 'rstone2'), ell(.44, .54, 3, .16, .12, .5, 'lichen', NL)]; tuft(s, .14, .84, 0, 1.2); tuft(s, .86, .2, 0, 1); return {w: 1, h: 1, solids: s}; };
  // a wayfarers' cairn (1x1): a tall cone of fist-sized stones each traveller added to, a white quartz on top
  MODELS.fx_waycairn = (v, sd) => { const s = []; let z = 0;
    for (let r = 0; r < 6; r++){ const R = .36 - r*.055, n = Math.max(1, 7 - r); for (let k = 0; k < n; k++){ const a = k/n*TAU + r*.5 + hh(r, k, sd)*.3; s.push(ell(.5 + Math.cos(a)*R*.7, .5 + Math.sin(a)*R*.7, z + 1.6, .1, .09, 1.8, (r + k) % 3 ? 'rstone2' : 'crag', NL)); } z += 3.1; }
    s.push(cone(.5, .5, .3, .08, 0, z, 'rstone3'), sph(.5, .5, z + 1, 1.4, 'marble', NL));
    return {w: 1, h: 1, solids: s}; };
  // a logan stone (1x1): a great rounded stone balanced on a smaller one, rocking at a push
  MODELS.fx_logan = (v, sd) => { const s = []; rock(s, .5, .5, .32, .28, 8, 'granite', sd, 7);
    s.push(ell(.52, .48, 17, .4, .34, 9, 'granite'), ell(.44, .54, 21, .24, .2, 4, 'granite', NL), ell(.56, .42, 25, .16, .14, 1.2, 'lichen', NL));
    return {w: 1, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the old stones and the ruins in the wilds */
  // a standing stone: a tall rough-dressed menhir, leaning a little, its top broken in steps, lichen on its face
  const menhir = (s, x, y, hx, hy, h, a, t, sd, i, m) => { s.push(slab(x, y, -1, hx, hy, h*.7, a, t, a + 1.6, m || 'granite'));
    const tx = x + Math.sin(t)*Math.cos(a + 1.6)*h*.7/K, ty = y + Math.sin(t)*Math.sin(a + 1.6)*h*.7/K;
    s.push(slab(tx, ty, h*.68 - 1, hx*.84, hy*.8, h*.22, a + .1, t + .08, a + 1.6, m || 'granite'), slab(tx + (hh(i, 1, sd) - .5)*hx*.6, ty, h*.86, hx*.46, hy*.6, h*.12, a + .3, t + .2, a + 1.6 + hh(i, 2, sd), m || 'granite'));
    s.push(ell(x, y, h*.4, hx*.6, hy*.7, h*.08, 'lichen', NL)); };
  MODELS.fx_menhir = (v, sd) => { const s = []; menhir(s, .5, .5, .22, .14, 34, .3, .06, sd, 1); tuft(s, .2, .2, 0, 1.3); tuft(s, .8, .78, 0, 1.2); return {w: 1, h: 1, solids: s}; };
  // a stone ring (4x4): a circle of standing stones on the moor, some fallen, a flat stone at its heart
  MODELS.fx_stonering = (v, sd) => { const s = [ell(2, 2, .05, 1.2, 1.2, .2, 'grass', NLS)], n = 9;
    for (let k = 0; k < n; k++){ const a = k/n*TAU + .2, x = 2 + Math.cos(a)*1.5, y = 2 + Math.sin(a)*1.5, h = 20 + hh(k, 1, sd)*12;
      if (hh(k, 2, sd) < .2) s.push(slab(x, y, 0, .3, .14, 4, a, .02, 0, 'granite'), ell(x + .1, y, 4, .16, .1, .6, 'lichen', NL));
      else menhir(s, x, y, .17, .11, h, a + Math.PI/2, .04 + hh(k, 3, sd)*.08, sd, k + 10); }
    s.push(slab(2, 2, -1, .42, .3, 4, .5, .03, 0, 'rstone2'), ell(2, 2, 3, .2, .14, .4, 'lichen', NL));
    return {w: 4, h: 4, solids: s}; };
  // a dolmen (2x2): three uprights and the great capstone laid across them, a dark chamber under it
  MODELS.fx_dolmen = (v, sd) => { const s = [];
    s.push(slab(.42, .9, -1, .12, .36, 17, .1, .03, 0, 'granite'), slab(1.6, .85, -1, .12, .36, 16, -.1, .04, 3, 'granite'), slab(1, .32, -1, .4, .1, 15, 0, .02, 1, 'granite'));
    s.push(ell(1, .9, .4, .4, .3, 1.2, 'black', NLS), slab(1, .9, 15, .82, .58, 4, .15, .08, .4, 'granite'), slab(1.12, .82, 18.2, .5, .36, 2.5, .5, .1, 1, 'granite'), ell(.9, .9, 20, .3, .22, .6, 'lichen', NL));
    for (let k = 0; k < 4; k++) tuft(s, .2 + k*.5, 1.8, 0, 1.3);
    return {w: 2, h: 2, solids: s}; };
  // a fallen menhir (2x1): a great stone lying broken in two in the grass, its old socket a hollow at its foot
  MODELS.fx_fallenstone = (v, sd) => { const s = [slab(.62, .5, -1, .5, .2, 6, .08, .04, 0, 'granite'), slab(1.5, .55, -1, .38, .18, 5, -.2, .08, 1, 'granite'), sph(1.08, .5, 2, 1.6, 'granite', NL), ell(.12, .5, .2, .1, .2, .6, 'earth', NLS), ell(.7, .5, 5, .2, .1, .5, 'lichen', NL)];
    tuft(s, .4, .15, 0, 1.2); tuft(s, 1.7, .86, 0, 1.4); return {w: 2, h: 1, solids: s}; };
  // a ruined watchtower's stub (3x3): the round tower's lower courses standing, its top broken in steps, the stair's
  // stump inside, the fallen stones in a skirt round it, ivy up the weather side
  MODELS.fx_towerstub = (v, sd) => { const s = [], R = 1.15, n = 14;
    for (let k = 0; k < n; k++){ const a0 = k/n*TAU, a1 = (k + 1)/n*TAU, gap = k === 3, h = gap ? 9 : 30 + Math.sin(k*1.3 + 1)*14 + hh(k, 1, sd)*10;
      s.push(wedge(1.5, 1.5, R, a0, a1, 0, h, 'rstone', {cut: [cyl(1.5, 1.5, R - .26, -1, 90, 'rstone')]}));
      s.push(wedge(1.5, 1.5, R - .02, a0 + .05, a1 - .05, h, h + 2 + hh(k, 2, sd)*3, 'rstone2', {noLine: true, cut: [cyl(1.5, 1.5, R - .3, -1, 99, 'rstone')]})); }
    for (let k = 0; k < 6; k++){ const a = -1.2 + k*.5; s.push(box(1.5 + Math.cos(a)*.4 - .12, 1.5 + Math.sin(a)*.4 - .12, 0, 1.5 + Math.cos(a)*.4 + .12, 1.5 + Math.sin(a)*.4 + .12, 4 + k*3, 'rstone3', NL)); }      // the stair's stump
    for (let k = 0; k < 14; k++){ const a = hh(k, 3, sd)*TAU, d = 1.22 + hh(k, 4, sd)*.16, x = 1.5 + Math.cos(a)*d, y = 1.5 + Math.sin(a)*d; if (x < .15 || y < .15 || x > 2.85 || y > 2.85) continue; s.push(slab(x, y, 0, .1, .08, 2 + hh(k, 5, sd)*2, a, .3, a, k % 2 ? 'rstone' : 'rstone2')); }
    for (let k = 0; k < 7; k++){ const a = 4.2 + k*.14; s.push(ell(1.5 + Math.cos(a)*1.17, 1.5 + Math.sin(a)*1.17, 6 + k*3.6, .16, .12, 3, 'yew', NL)); }
    return {w: 3, h: 3, solids: s}; };
  // a broken aqueduct span (4x1): two piers and the arch between them, the water channel along the top, one end broken off
  // ragged over a fallen pier's stump, the voussoirs lying in the grass
  MODELS.fx_aqueduct = (v, sd) => { const s = [], top = 60;
    s.push(box(.2, .18, 0, .75, .82, top - 6, 'rstone'), box(2.1, .18, 0, 2.65, .82, top - 6, 'rstone'));
    s.push(box(.75, .18, 26, 2.1, .82, top - 6, 'rstone', {cut: [rod([1.425, .1, 24], [1.425, .9, 24], 17.5, 'rstone')]}));      // the arch
    s.push(box(.12, .14, top - 6, 2.7, .86, top - 3, 'rstone2'), box(.12, .14, top - 3, 2.7, .32, top, 'rstone'), box(.12, .68, top - 3, 2.7, .86, top, 'rstone'), box(.12, .32, top - 3, 2.7, .68, top - 1.5, 'moss', NL));      // the channel on top, silted green
    for (let k = 0; k < 5; k++){ const x = 2.6 + k*.06, h = top - k*5 - hh(k, 1, sd)*4; s.push(box(x, .14 + k*.02, h - 6, x + .12, .86 - k*.03, h, k % 2 ? 'rstone' : 'rstone2')); }      // the broken end, stepping down
    s.push(box(2.75, .2, 0, 3.35, .8, 9, 'rstone2'), box(2.85, .26, 9, 3.2, .74, 13, 'rstone3'), sph(3.05, .5, 14, 2, 'rstone', NL));      // the fallen pier's stump
    for (let k = 0; k < 6; k++){ const x = 3.3 + hh(k, 2, sd)*.5, y = .15 + hh(k, 3, sd)*.7; s.push(slab(x, y, 0, .1, .08, 3 + hh(k, 4, sd)*2, hh(k, 5, sd)*TAU, .25, hh(k, 6, sd)*TAU, 'rstone')); }
    for (let k = 0; k < 6; k++) s.push(ell(.3 + k*.42, .86, top - 1 - hh(k, 7, sd)*20, .12, .06, 2.4, 'yew', NL));      // ivy down its face
    return {w: 4, h: 1, solids: s}; };
  // an aqueduct's lone pier (1x1): a tall pier standing alone, the springing of its arches broken on both sides
  MODELS.fx_aqupier = (v, sd) => { const s = [box(.22, .2, 0, .78, .8, 40, 'rstone')];
    for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) s.push(box(sg < 0 ? .08 + k*.04 : .78, .22, 34 + k*3, sg < 0 ? .22 : .92 - k*.04, .78, 37 + k*3 + hh(k, sg + 2, sd)*3, 'rstone2'));
    for (let k = 0; k < 4; k++) s.push(box(.22 + k*.14, .2, 40, .36 + k*.14, .8, 41 + hh(k, 5, sd)*4, 'rstone', NL));
    s.push(ell(.5, .5, 45, .22, .2, 3, 'turf', NL)); for (let k = 0; k < 4; k++) s.push(sph(.15 + hh(k, 6, sd)*.7, .1 + (k % 2)*.8, 1, 1.6, 'rstone2', NL));
    return {w: 1, h: 1, solids: s}; };
  // a ruined wall (3x1): a run of dry stone wall in the wilds, broken down to stumps and gaps, its stones spilled
  MODELS.fx_ruinwall = (v, sd) => { const s = [];
    for (let k = 0; k < 9; k++){ const x0 = k/3, h = k === 4 ? 2 : 6 + Math.abs(Math.sin(k*1.1 + 1))*16 + hh(k, 1, sd)*6;
      for (let c = 0; c*3.4 < h; c++) s.push(box(x0 + (c % 2 ? .02 : 0), .36 + (hh(k, c, sd) - .5)*.03, c*3.4, x0 + .33 - (c % 2 ? 0 : .02), .64 + (hh(k, c + 5, sd) - .5)*.03, Math.min(h, c*3.4 + 3.4), (k + c) % 3 ? 'rstone' : 'rstone2', c ? NL : undefined)); }
    for (let k = 0; k < 9; k++){ const x = .15 + hh(k, 7, sd)*2.7, y = hh(k, 8, sd) < .5 ? .15 : .85; s.push(slab(x, y, 0, .1, .07, 2.4, hh(k, 9, sd)*TAU, .3, 0, 'rstone2')); }
    s.push(ell(2.6, .3, 12, .2, .1, 3, 'yew', NL)); return {w: 3, h: 1, solids: s}; };
  // a lone arch (2x1): a gateway's arch still standing with nothing either side, its keystone slipped, grass on its top
  MODELS.fx_ruinarch = (v, sd) => { const s = [box(.12, .3, 0, .5, .7, 34, 'rstone'), box(1.5, .3, 0, 1.88, .7, 30, 'rstone'), box(.5, .3, 22, 1.5, .7, 34, 'rstone', {cut: [rod([1, .2, 20], [1, .8, 20], 10, 'rstone')]})];
    s.push(box(.92, .28, 28, 1.08, .72, 33, 'rstone2'), box(1.5, .3, 30, 1.7, .7, 33, 'rstone2'), box(.12, .3, 34, .4, .7, 37, 'rstone2', NL), ell(.9, .5, 34.5, .3, .18, 1.2, 'turf', NL), ell(.3, .5, 37.5, .16, .15, 1, 'turf', NL));
    for (let k = 0; k < 5; k++) s.push(slab(.2 + hh(k, 1, sd)*1.6, hh(k, 2, sd) < .5 ? .12 : .88, 0, .1, .08, 2.6, hh(k, 3, sd)*TAU, .3, 0, 'rstone'));
    return {w: 2, h: 1, solids: s}; };
  // a column's drums (1x1): a toppled column's base on its plinth, broken off ragged, a drum rolled at its foot
  MODELS.fx_drums = (v, sd) => { const s = [box(.1, .06, 0, .84, .8, 2.4, 'marble'), cyl(.46, .42, .27, 2.4, 13, 'marble', {cut: [obox([.35, .5, 18.6], [.95, 0, .31], [0, 1, 0], [-.31, 0, .95], 14, 12, 7, 'marble')]})];      // the stump of a fluted shaft, broken off aslant
    for (const a of [.1, .55, 1, 1.45, 1.9, -.35]) s.push(rod([.46 + Math.cos(a)*.27, .42 + Math.sin(a)*.27, 3], [.46 + Math.cos(a)*.27, .42 + Math.sin(a)*.27, 8.4], .5, 'stone', NL));
    s.push(rod([.42, .94, 3], [.92, .82, 3], 3, 'marble')); return {w: 1, h: 1, solids: s}; };
  // a fallen column (3x1): its shaft down in three drums along x, the capital rolled off at the end, the base on its plinth
  MODELS.fx_fallencol = (v, sd) => { const s = [box(.06, .14, 0, .78, .86, 2.6, 'marble'), cyl(.42, .5, .3, 2.6, 8, 'marble'), ell(.42, .5, 8, .2, .18, 1.4, 'lime', NL)];
    for (let k = 0; k < 3; k++){ const x0 = .82 + k*.62 + hh(k, 1, sd)*.04; s.push(rod([x0, .5 + (hh(k, 2, sd) - .5)*.08, 5.4], [x0 + .58, .5 + (hh(k, 3, sd) - .5)*.08, 5.4], 5.4, 'marble')); }
    s.push(box(2.62, .14, 0, 2.96, .86, 4.2, 'marble'), box(2.66, .2, 4.2, 2.92, .8, 7.4, 'lime'), ell(1.5, .5, 10.6, .4, .1, .6, 'lichen', NL));
    for (let k = 0; k < 4; k++) tuft(s, .9 + k*.5, k % 2 ? .1 : .9, 0, 1.3);
    return {w: 3, h: 1, solids: s}; };
  // a ruined floor (2x2): a villa's mosaic floor showing through the turf, broken at its edges, a wall stub at its back
  MODELS.fx_ruinfloor = (v, sd) => { const s = [];
    for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++){ const x = .1 + i*.3, y = .1 + j*.3, edge = i === 0 || j === 0 || i === 5 || j === 5; if (edge && hh(i, j, sd) < .45) continue; s.push(box(x, y, 0, x + .29, y + .29, .7, (i + j) % 4 === 0 ? 'red' : (i*j) % 3 === 1 ? 'navy' : 'lime', NL)); }
    for (let k = 0; k < 6; k++){ const x = .1 + k*.3, h = 4 + hh(k, 1, sd)*8; s.push(box(x, .02, 0, x + .3, .2, h, 'rstone')); }
    for (let k = 0; k < 6; k++) tuft(s, .15 + hh(k, 2, sd)*1.7, .4 + hh(k, 3, sd)*1.45, .7, 1.2);
    return {w: 2, h: 2, solids: s}; };
  // a burnt-out farmstead (4x3): the farmhouse's stone gable ends standing black-topped, the chimney stack whole, the
  // charred rafters fallen in across the shell, its byre's wall broken down, ash and a scorched cart wheel in the yard
  MODELS.fx_burntfarm = (v, sd) => { const s = [], x0 = .3, x1 = 3.1, y0 = .3, y1 = 1.7;
    for (const x of [x0, x1 - .22]) for (let k = 0; k < 6; k++){ const y = y0 + k*.234, h = 22 + (2.5 - Math.abs(k - 2.5))*7 - hh(k, x*3, sd)*8; s.push(box(x, y, 0, x + .22, y + .234, h, 'rstone'), box(x - .01, y, h - 3, x + .23, y + .234, h + .4, 'soot', NL)); }      // the gables, sooted along their broken tops
    for (let k = 0; k < 8; k++){ const x = x0 + .22 + k*.32, h = k === 3 || k === 4 ? 4 : 10 + hh(k, 1, sd)*7; s.push(box(x, y0, 0, x + .32, y0 + .2, h, 'rstone')); if (k !== 2) s.push(box(x, y1 - .2, 0, x + .32, y1, Math.max(2, h - 4), 'rstone')); }      // the long walls, the door gone
    s.push(box(1.3, y1 - .3, 0, 1.75, y1 + .05, 38, 'rstone2'), box(1.36, y1 - .24, 38, 1.69, y1 - .01, 41, 'soot'));      // the chimney stack
    for (let k = 0; k < 4; k++){ const x = .7 + k*.6; s.push(rod([x, y0 + .15, 9 + hh(k, 2, sd)*4], [x + .12, y1 - .1, 1], 1.2, 'char'), rod([x + .1, y0 + .3, 2], [x + .3, y0 + .8, 14], .9, 'char', NL)); }
    s.push(ell(1.7, 1, .2, 1.2, .55, .6, 'ash', NLS));
    for (let k = 0; k < 6; k++){ const x = .3 + k*.55, h = 3 + hh(k, 3, sd)*6; s.push(box(x, 2.6, 0, x + .5, 2.8, h, 'rstone2')); }      // the byre's wall, broken down
    s.push(rod([3.4, 2.1, 0], [3.5, 2.25, 9], .9, 'char'), cyl(3.4, 2.2, .34, 0, .8, 'char', {cut: [cyl(3.4, 2.2, .26, -1, 2, 'char')]}));      // a scorched wheel lying, a post still standing
    for (let k = 0; k < 6; k++) s.push(sph(.2 + hh(k, 4, sd)*3.6, 1.9 + hh(k, 5, sd)*.5, .8, 1.5, 'rstone', NL));
    return {w: 4, h: 3, solids: s}; };
  // a burnt barn (3x2): its charred post-and-beam frame standing over the ash, a few rafters still pitched, a tie beam down
  MODELS.fx_burntbarn = (v, sd) => { const s = [ell(1.5, 1, .2, 1.3, .8, .6, 'ash', NLS)];
    [[.25, .25], [1.5, .25], [2.75, .25], [.25, 1.75], [1.5, 1.75], [2.75, 1.75]].forEach(([x, y], i) => { const h = i === 4 ? 9 : 24 - hh(i, 1, sd)*6; s.push(box(x - .07, y - .07, 0, x + .07, y + .07, h, 'char'), cone(x, y, .05, .01, h, h + 3, 'char', NL)); });
    s.push(rod([.25, .25, 22], [2.75, .25, 20], 1.4, 'char'), rod([.25, 1.75, 22], [1.4, 1.75, 21], 1.4, 'char'));
    s.push(rod([.25, .25, 22], [.25, 1, 32], 1, 'char'), rod([.25, 1.75, 22], [.25, 1, 32], 1, 'char'), rod([1.5, .25, 21], [1.5, .9, 30], 1, 'char'));
    s.push(rod([1.6, .4, 0], [2.6, 1.6, 6], 1.3, 'char'), rod([.6, 1.2, 0], [1.4, .7, 2], 1, 'char'));
    for (let k = 0; k < 6; k++) s.push(sph(.5 + hh(k, 2, sd)*2, .5 + hh(k, 3, sd), .5, 1.1, 'soot', NLS));
    return {w: 3, h: 2, solids: s}; };
  // a wrecked cart (2x1): a cart tipped on its side off the road, one wheel off and lying flat, its load of sacks spilled
  MODELS.fx_wreckcart = (v, sd) => { const s = [], ax = [[1, 0, 0], [0, .97, .24], [0, -.24, .97]], at = (x, y, z) => [x, y*.97 - z/K*.24, y*K*.24 + z*.97];      // the bed tipped over on its near side
    const P = (x, y, z) => { const p = at(x, y - .75, z); return [p[0], p[1] + .72, p[2] + 6.4]; };
    s.push(obox(P(.95, .4, 0), ...ax, .8*K, .32*K, 1.1, 'wood')); for (const y of [.1, .7]) s.push(obox(P(.95, y, 3.4), ...ax, .8*K, .03*K, 3.2, 'newwood')); for (const x of [.17, 1.73]) s.push(obox(P(x, .4, 2.6), ...ax, .03*K, .32*K, 2.6, 'newwood'));      // an open tray of planks, its boards up on four sides
    for (const x of [.5, .95, 1.4]) s.push(obox(P(x, .4, 1.2), ...ax, .4, .3*K, .3, 'oak', NL));
    const w = [1.45, .92, 5.8], R = 5.2; for (let k = 0; k < 10; k++){ const a = k/10*TAU, b = (k + 1)/10*TAU; s.push(rod([w[0] + Math.cos(a)*R/K, w[1], w[2] + Math.sin(a)*R], [w[0] + Math.cos(b)*R/K, w[1], w[2] + Math.sin(b)*R], 1.1, 'oak')); if (k % 2) s.push(rod(w, [w[0] + Math.cos(a)*R/K, w[1], w[2] + Math.sin(a)*R], .6, 'oak', NL)); } s.push(sph(...w, 1.6, 'iron', NL));      // one wheel still on
    const f = [.34, .84]; for (let k = 0; k < 10; k++){ const a = k/10*TAU, b = (k + 1)/10*TAU; s.push(rod([f[0] + Math.cos(a)*.27, f[1] + Math.sin(a)*.27, 1], [f[0] + Math.cos(b)*.27, f[1] + Math.sin(b)*.27, 1], 1, 'oak')); if (k % 2) s.push(rod([...f, 1], [f[0] + Math.cos(a)*.27, f[1] + Math.sin(a)*.27, 1], .5, 'oak', NL)); }      // the other come off, lying flat
    s.push(ell(.86, .98, 1.8, .15, .1, 2.4, 'burlap')); return {w: 2, h: 1, solids: s}; };
  // a broken wheel (1x1): a cart wheel with spokes gone, leant against a stone
  MODELS.fx_brokenwheel = (v, sd) => { const s = []; rock(s, .42, .22, .22, .14, 4, 'rstone3', sd, 6);
    const c = [.5, .56, 7.5], R = 6.8; for (let k = 0; k < 12; k++){ if (k === 1) continue; const a0 = k/12*TAU, a1 = (k + 1)/12*TAU; s.push(rod([c[0] + Math.cos(a0)*R/K, c[1], c[2] + Math.sin(a0)*R], [c[0] + Math.cos(a1)*R/K, c[1], c[2] + Math.sin(a1)*R], 1, 'wood')); }      // a stretch of the rim gone
    for (let k = 0; k < 6; k++){ const a = k/6*TAU, L = k === 1 ? .4 : .95; s.push(rod([c[0], c[1], c[2]], [c[0] + Math.cos(a)*R*L/K, c[1], c[2] + Math.sin(a)*R*L], .55, 'newwood', NL)); }
    s.push(rod([c[0], c[1] - .04, c[2]], [c[0], c[1] + .1, c[2]], 1.4, 'iron'), rod([.62, .9, .8], [.94, .74, .8], .8, 'newwood', NL));
    return {w: 1, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the hunt */
  // a hunters' hide (2x1): a low blind of woven hazel and cut brush, a slot to watch and shoot from, a bow leant at its side
  MODELS.fx_hide = (v, sd) => { const s = [];
    for (let k = 0; k < 7; k++){ const x = .12 + k*.29; s.push(rod([x, .5, 0], [x + (hh(k, 1, sd) - .5)*.04, .5, 16], .6, 'wood', NL)); }
    for (const [z0, z1] of [[0, 8], [10.5, 15]]) s.push(box(.08, .42, z0, 1.92, .58, z1, 'osier'));
    for (let k = 0; k < 12; k++){ const x = .15 + hh(k, 2, sd)*1.7; s.push(ell(x, .44 + hh(k, 3, sd)*.12, 13 + hh(k, 4, sd)*5, .16, .1, 3, k % 3 ? 'yew' : 'autumn', NL)); }      // cut brush laid over the top
    s.push(rod([.25, .1, 2], [.4, .32, 15], .6, 'bark'), rod([.04, .3, 0], [.12, .36, 15], .4, 'wood', NL));
    s.push(box(.3, .6, 0, .7, .9, 2, 'hide', NL));      // a skin to kneel on behind it
    return {w: 2, h: 1, solids: s}; };
  // a deer stand (1x1): a platform high in the open on four leaning poles, a rail round it, a ladder up the back
  MODELS.fx_deerstand = (v, sd) => { const s = [], z = 32;
    for (const [x, y] of [[.08, .08], [.92, .08], [.08, .92], [.92, .92]]) s.push(rod([x, y, 0], [.5 + (x - .5)*.6, .5 + (y - .5)*.6, z], 1, 'bark'));
    s.push(rod([.18, .18, 14], [.82, .82, 18], .6, 'bark', NL), rod([.82, .18, 14], [.18, .82, 18], .6, 'bark', NL));
    s.push(box(.2, .2, z, .8, .8, z + 1.2, 'wood'), rod([.2, .2, z + 8], [.8, .2, z + 8], .5, 'bark', NL), rod([.2, .2, z + 8], [.2, .8, z + 8], .5, 'bark', NL), rod([.8, .2, z + 8], [.8, .8, z + 8], .5, 'bark', NL));
    for (const [x, y] of [[.2, .2], [.8, .2], [.2, .8], [.8, .8]]) s.push(rod([x, y, z], [x, y, z + 8], .5, 'bark', NL));
    for (const x of [.36, .64]) s.push(rod([x, .97, 0], [x, .8, z], .5, 'wood'));
    for (let k = 1; k < 9; k++) s.push(rod([.36, .97 - k*.019, k*3.6], [.64, .97 - k*.019, k*3.6], .35, 'wood', NL));
    s.push(ell(.5, .45, z + 2, .2, .16, 1.6, 'hide', NL), rod([.7, .3, z + 1], [.74, .26, z + 12], .3, 'wood', NL));
    return {w: 1, h: 1, solids: s}; };
  // a game drying rack (2x1): poles on forked uprights, strips of venison hung over them, the smudge fire's cold ring under it
  MODELS.fx_dryrack = (v, sd) => { const s = [];
    for (const x of [.12, 1, 1.88]){ s.push(rod([x, .5, 0], [x, .5, 18], .8, 'bark'), rod([x, .5, 16], [x - .05, .5, 20], .5, 'bark', NL), rod([x, .5, 16], [x + .05, .5, 20], .5, 'bark', NL)); }
    s.push(rod([.08, .5, 17.5], [1.92, .5, 17.5], .6, 'wood'), rod([.08, .5, 11.5], [1.92, .5, 11.5], .5, 'wood'));
    for (let k = 0; k < 11; k++){ const x = .2 + k*.155, L = 4 + hh(k, 1, sd)*3; s.push(box(x - .025, .47, 17 - L, x + .025, .53, 17.5, (v & 1) && k % 3 === 0 ? 'fish' : 'fx_meat', NL)); }
    for (let k = 0; k < 8; k++){ const x = .25 + k*.2, L = 3 + hh(k, 2, sd)*2; s.push(box(x - .02, .48, 11 - L, x + .02, .52, 11.5, 'fx_meat', NL)); }
    s.push(ell(1, .82, .3, .3, .12, .5, 'soot', NLS)); for (let k = 0; k < 6; k++) s.push(sph(1 + Math.cos(k)*.3, .82 + Math.sin(k)*.12, .5, 1, 'rstone2', NL));
    return {w: 2, h: 1, solids: s}; };
  // a hide frame (1x1): a deer's hide laced into a frame of poles to stretch and scrape, a bone scraper hung on it
  MODELS.fx_hideframe = (v, sd) => { const s = [rod([.15, .5, 0], [.2, .5, 22], .7, 'bark'), rod([.85, .5, 0], [.8, .5, 22], .7, 'bark'), rod([.12, .5, 20], [.88, .5, 20], .6, 'bark'), rod([.12, .5, 3], [.88, .5, 3], .6, 'bark')];
    s.push(box(.26, .48, 5, .74, .52, 18, (v & 1) ? 'fur' : 'hide'), box(.4, .47, 4.2, .6, .53, 5, 'hide', NL), box(.44, .47, 18, .56, .53, 19, 'hide', NL));
    for (let k = 0; k < 5; k++){ const z = 6 + k*2.8; s.push(rod([.2, .5, z], [.26, .5, z + .4], .2, 'rope', NL), rod([.8, .5, z], [.74, .5, z + .4], .2, 'rope', NL)); }
    s.push(rod([.82, .56, 16], [.88, .6, 10], .4, 'bone', NL)); return {w: 1, h: 1, solids: s}; };
  // a snare line (3x1): a hunter's line of snares along a run in the grass: bent saplings, loops of wire on pegs, a rabbit
  // taken in one
  MODELS.fx_snareline = (v, sd) => { const s = [];
    for (let k = 0; k < 4; k++){ const x = .35 + k*.75, y = .45 + (hh(k, 1, sd) - .5)*.2;
      s.push(rod([x - .3, y + .2, 0], [x - .02, y, 12], .6, 'bark'), rod([x - .02, y, 12], [x, y, 3], .15, 'rope', NL), rod([x + .08, y, 0], [x + .08, y, 3], .5, 'wood', NL));
      s.push(cyl(x, y, .06, 1.5, 2.5, 'iron', {noLine: true, cut: [cyl(x, y, .045, 1, 3, 'iron')]})); }
    s.push(ell(1.1, .52, 3.6, .1, .05, 2, 'dapple', NL), ell(1.1, .52, 6, .04, .03, 1.4, 'dapple', NL));      // the rabbit, hung by the neck
    for (let k = 0; k < 5; k++) tuft(s, .15 + k*.65, .88, 0, 1.2);
    return {w: 3, h: 1, solids: s}; };
  // a trophy post (1x1): the hunting lodge's post outside its door, antlers nailed up it, a boar's skull on top, the tally
  // notched down its side, a horn hung from a peg
  MODELS.fx_trophypost = (v, sd) => { const s = [box(.38, .38, 0, .62, .62, 34, 'oak'), box(.34, .34, 0, .66, .66, 2, 'rstone2'), ell(.5, .5, 36, .16, .12, 3, 'bone'), ell(.5, .62, 35, .1, .08, 2, 'bone', NL), cone(.42, .66, .03, .01, 35, 39, 'horn', NL), cone(.58, .66, .03, .01, 35, 39, 'horn', NL)];
    const antler = (z, sg) => { s.push(rod([.5, .63, z], [.5 + sg*.3, .66, z + 6], .6, 'horn', NL)); for (let k = 0; k < 3; k++) s.push(rod([.5 + sg*(.1 + k*.08), .65, z + 2 + k*1.4], [.5 + sg*(.1 + k*.08), .7, z + 5 + k*1.4], .4, 'horn', NL)); };
    for (const z of [12, 22]){ antler(z, -1); antler(z, 1); s.push(box(.46, .62, z - 1, .54, .66, z + 1, 'bone', NL)); }
    for (let k = 0; k < 7; k++) s.push(box(.37, .44 + k*.018, 4 + k*1.2, .38, .45 + k*.018, 4.6 + k*1.2, 'black', NLS));
    s.push(rod([.62, .5, 28], [.7, .5, 28], .3, 'wood', NL), rod([.7, .5, 28], [.68, .5, 20], 1.1, 'horn'));
    return {w: 1, h: 1, solids: s}; };
  // a game feeder (1x1): a roofed hay rack on legs, set out for the deer in the hard months, hay in its slats
  MODELS.fx_feeder = (v, sd) => { const s = [];
    for (const [x, y] of [[.15, .2], [.85, .2], [.15, .8], [.85, .8]]) s.push(rod([x, y, 0], [x, y, 18], .7, 'bark'));
    s.push(gable(.06, .08, .94, .92, 18, 24, 'x', 'thatch'), box(.2, .3, 8, .8, .7, 16, 'hay'));
    for (let k = 0; k < 6; k++) s.push(rod([.2 + k*.12, .26, 8], [.2 + k*.12, .26, 16], .3, 'wood', NL), rod([.2 + k*.12, .74, 8], [.2 + k*.12, .74, 16], .3, 'wood', NL));
    s.push(box(.2, .28, 6, .8, .72, 8, 'wood'), ell(.5, .5, .2, .3, .3, .5, 'hay', NLS)); return {w: 1, h: 1, solids: s}; };
  // a meat cache (1x1): the north's cache on stilts out of the wolves' reach, a log box, a notched ladder pole up to it
  MODELS.fx_cache = (v, sd) => { const s = [];
    for (const [x, y] of [[.2, .2], [.8, .2], [.2, .8], [.8, .8]]) s.push(cyl(x, y, .06, 0, 24, 'bark'));
    for (let k = 0; k < 4; k++) s.push(rod([.12, .2, 25 + k*2.4], [.88, .2, 25 + k*2.4], 1.2, 'bark', NL), rod([.12, .8, 25 + k*2.4], [.88, .8, 25 + k*2.4], 1.2, 'bark', NL), rod([.2, .12, 26.2 + k*2.4], [.2, .88, 26.2 + k*2.4], 1.2, 'bark', NL), rod([.8, .12, 26.2 + k*2.4], [.8, .88, 26.2 + k*2.4], 1.2, 'bark', NL));
    s.push(gable(.08, .08, .92, .92, 35, 40, 'y', 'bark'), rod([.5, .97, 0], [.5, .82, 25], 1.4, 'bark'));
    for (let k = 1; k < 6; k++) s.push(box(.44, .94 - k*.03, k*4.2, .56, .97 - k*.03, k*4.2 + .8, 'wood', NL));
    return {w: 1, h: 1, solids: s}; };
  // a beast's old bones (2x1): the ribs of something big picked clean, arching out of the grass, its skull a little apart
  MODELS.fx_carcass = (v, sd) => { const s = [rod([.25, .5, 3], [1.6, .5, 2.4], 1.3, 'bone')];
    for (let k = 0; k < 7; k++){ const x = .4 + k*.17, h = 7 - Math.abs(k - 3)*.8; for (const sg of [-1, 1]) s.push(rod([x, .5, 3], [x + .04, .5 + sg*.22, h], .55, 'bone', NL), rod([x + .04, .5 + sg*.22, h], [x + .06, .5 + sg*.36, .3], .5, 'bone', NL)); }
    s.push(ell(1.78, .4, 2.6, .18, .12, 2.4, 'bone'), ell(1.9, .38, 2, .08, .07, 1.4, 'bone', NL), sph(1.74, .32, 3.4, .5, 'black', NLS));
    if (v & 1) s.push(rod([1.72, .46, 4], [1.6, .7, 9], .5, 'horn', NL), rod([1.72, .3, 4], [1.55, .12, 9], .5, 'horn', NL));
    for (let k = 0; k < 4; k++) tuft(s, .3 + k*.45, k % 2 ? .12 : .88, 0, 1.3);
    return {w: 2, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the wayside */
  // a wayside shrine (1x1): a little gabled box on a post with the saint's figure in it, a ledge before it with offerings
  MODELS.fx_shrine = (v, sd) => { const s = [box(.42, .42, 0, .58, .58, 14, 'oak'), box(.26, .3, 14, .74, .62, 22, 'oak'), box(.3, .6, 14.6, .7, .63, 21, 'black', NLS), gable(.2, .24, .8, .68, 22, 26, 'x', (v & 1) ? 'slate' : 'shingle')];
    s.push(cyl(.5, .56, .05, 14.6, 19, 'lime', NL), sph(.5, .56, 19.8, .9, 'lime', NL), box(.3, .62, 13, .7, .76, 14, 'oak'));
    s.push(cyl(.38, .7, .025, 14, 15.6, 'cream', NL), box(.375, .69, 15.6, .385, .71, 16.6, 'fire', NLS), sph(.6, .7, 14.6, .7, 'apple', NL), ell(.5, .52, .4, .24, .2, .6, 'flowers', NL));
    for (let k = 0; k < 4; k++) s.push(sph(.2 + k*.2, .82, .4, .7, 'blossom', NLS));
    return {w: 1, h: 1, solids: s}; };
  // a roadside shrine (2x1): a stone niche with a roof of stone slabs, the figure within, candles and stubs, flowers in
  // jars, ribbons tied to the bush beside it, a kneeling step before it
  MODELS.fx_shrinestone = (v, sd) => { const s = [box(.5, .2, 0, 1.5, .7, 24, 'rstone'), box(.66, .62, 4, 1.34, .72, 20, 'black', NLS), gable(.42, .12, 1.58, .78, 24, 30, 'x', 'rstone2'), box(.42, .62, 0, 1.58, .9, 2, 'rstone2')];
    s.push(cyl(1, .52, .1, 4, 14, (v & 1) ? 'blue' : 'lime'), sph(1, .52, 15.4, 1.6, 'lime'), box(.66, .5, 3, 1.34, .68, 4, 'rstone2'));
    for (let k = 0; k < 6; k++){ const x = .72 + k*.11, h = 1 + hh(k, 1, sd)*2.5; s.push(cyl(x, .6, .02, 4, 4 + h, 'cream', NL)); if (k % 2) s.push(box(x - .006, .595, 4 + h, x + .006, .605, 5 + h, 'fire', NLS)); }
    for (const x of [.58, 1.42]) s.push(cyl(x, .8, .05, 2, 4, 'clay', NL), ell(x, .8, 5, .07, .06, 1.2, 'flowers', NL));
    s.push(rod([1.8, .5, 0], [1.8, .5, 10], .7, 'bark'), ell(1.8, .5, 12, .18, .18, 5, 'hedge'));
    for (let k = 0; k < 5; k++){ const z = 10 + k*1.5, c = ['red', 'blue', 'fx_rag', 'cream', 'purple'][k]; s.push(box(1.62 + k*.04, .45, z - 3.4, 1.65 + k*.04, .48, z, c, NLS)); }
    return {w: 2, h: 1, solids: s}; };
  // a rag tree (1x1): a hawthorn by a spring hung with strips of cloth for wishes and cures
  MODELS.fx_ragtree = (v, sd) => { const s = [rod([.5, .5, 0], [.46, .48, 12], 1.6, 'gnarl')];
    for (let k = 0; k < 5; k++){ const a = k*1.3 + hh(k, 1, sd), L = .26 + hh(k, 2, sd)*.08; s.push(rod([.46, .48, 11], [.46 + Math.cos(a)*L, .48 + Math.sin(a)*L, 18 + hh(k, 3, sd)*5], .8, 'gnarl', NL), ell(.46 + Math.cos(a)*L, .48 + Math.sin(a)*L, 20 + hh(k, 3, sd)*5, .16, .15, 3.4, (v & 1) ? 'blossom' : 'hedge', NL)); }
    for (let k = 0; k < 14; k++){ const a = hh(k, 4, sd)*TAU, L = .1 + hh(k, 5, sd)*.22, z = 13 + hh(k, 6, sd)*7; s.push(box(.46 + Math.cos(a)*L - .015, .48 + Math.sin(a)*L - .015, z - 3.4, .46 + Math.cos(a)*L + .015, .48 + Math.sin(a)*L + .015, z, ['red', 'fx_rag', 'blue', 'cream', 'purple', 'green'][k % 6], NLS)); }
    s.push(ell(.5, .82, .1, .22, .12, .4, 'water', NLS), cyl(.26, .82, .06, 0, 1.6, 'clay', NL));
    return {w: 1, h: 1, solids: s}; };
  // a milestone (1x1): a squat dressed stone with a rounded head, the leagues cut into its face, sunk a little crooked
  MODELS.fx_milestone = (v, sd) => { const s = [slab(.5, .5, -1, .2, .12, 9, 0, .07, 1.4, 'rstone2'), ell(.5, .5, 8.4, .19, .11, 2, 'rstone2', NL)];
    for (let k = 0; k < 2; k++) s.push(box(.4 + k*.12, .615, 4, .44 + k*.12, .63, 6.4, 'black', NLS));
    s.push(ell(.42, .48, 7, .1, .06, .5, 'lichen', NL)); tuft(s, .3, .74, 0, 1.2); tuft(s, .72, .76, 0, 1.1); return {w: 1, h: 1, solids: s}; };
  // a boundary stone (1x1): a tall narrow stone marking two lords' lands, their marks cut on its face, stones at its foot
  MODELS.fx_boundstone = (v, sd) => { const s = [slab(.5, .5, -1, .12, .1, 19, .2, .03, 0, 'rstone'), ell(.5, .5, 18, .11, .09, 1.6, 'rstone', NL), box(.44, .59, 11, .56, .6, 14, 'black', NLS)];
    for (let k = 0; k < 5; k++) s.push(sph(.3 + hh(k, 1, sd)*.4, .26 + hh(k, 2, sd)*.18, 1, 1.4, 'rstone2', NL)); return {w: 1, h: 1, solids: s}; };
  // a gibbet at a crossroads (2x2): the tall post on its mound, the arm and its strut, the iron cage hanging empty, a
  // crow on the arm, old stones round the foot
  MODELS.fx_gibbet = (v, sd) => { const s = [ell(1, 1, 0, .8, .74, 4, 'turf'), ell(1, 1, 2.4, .5, .44, 2.6, 'earth', NL)];
    s.push(box(.42, .92, 0, .58, 1.08, 46, 'grey'), box(.42, .92, 42, 1.6, 1.06, 45, 'grey'), rod([.5, 1, 32], [1.06, 1, 43], .8, 'grey'));
    s.push(rod([1.45, 1, 42], [1.45, 1, 37], .25, 'iron', NL));
    const cx = 1.45, cy = 1, z0 = 22, z1 = 36; for (let k = 0; k < 8; k++){ const a = k/8*TAU; s.push(rod([cx + Math.cos(a)*.13, cy + Math.sin(a)*.13, z0], [cx + Math.cos(a)*.13, cy + Math.sin(a)*.13, z1], .25, 'iron', NL)); }
    s.push(cyl(cx, cy, .14, z0 - .6, z0, 'iron', NL), cyl(cx, cy, .14, z1, z1 + .6, 'iron', NL), cyl(cx, cy, .14, 29, 29.5, 'iron', NL), sph(1.1, 1, 46, 1.4, 'black', NL));
    for (let k = 0; k < 6; k++) s.push(sph(.2 + hh(k, 1, sd)*1.6, .2 + hh(k, 2, sd)*1.6, 1, 1.5, 'rstone2', NL));
    return {w: 2, h: 2, solids: s}; };
  // a horse trough at a spring (2x1): a long stone trough under a spout in a stone head, the overflow running off into a
  // wet patch, cress round it
  MODELS.fx_springtrough = (v, sd) => { const s = [box(.1, .2, 0, 1.4, .8, 7, 'rstone', {cut: [box(.2, .3, 1.6, 1.3, .7, 9, 'rstone')]}), box(.2, .3, 1.6, 1.3, .7, 6, 'water', NLS)];
    s.push(box(1.45, .2, 0, 1.9, .8, 14, 'rstone2'), box(1.5, .18, 14, 1.85, .82, 16, 'rstone'), rod([1.46, .5, 10], [1.2, .5, 9.4], .5, 'iron', NL), rod([1.24, .5, 9], [1.22, .5, 6], .3, 'water', NLS));
    s.push(ell(.15, .88, .1, .14, .1, .4, 'water', NLS)); for (let k = 0; k < 5; k++) tuft(s, .15 + k*.3, .9, 0, 1.1, 'cabbage');
    return {w: 2, h: 1, solids: s}; };
  // a field stile (1x1): two steps of stone through a broken bit of dry wall
  MODELS.fx_stile = (v, sd) => { const s = [];
    for (const [x0, x1] of [[0, .32], [.68, 1]]) for (let c = 0; c < 4; c++) s.push(box(x0 + (c % 2 ? .02 : 0), .36, c*3.2, x1 - (c % 2 ? 0 : .02), .64, c*3.2 + 3.2 - (x0 > .5 && c === 3 ? hh(c, 1, sd)*2 : 0), (c + (x0 > .5 ? 1 : 0)) % 2 ? 'rstone' : 'rstone2', c ? NL : undefined));
    s.push(slab(.5, .5, 0, .2, .3, 4.4, 0, 0, 0, 'rstone2'), slab(.5, .5, 4.4, .16, .12, 3, 0, 0, 0, 'rstone2'));
    return {w: 1, h: 1, solids: s}; };
  // a resting stone (2x1): the coffin-rest by the old corpse road, a long slab on two blocks, a mounting step at its end
  MODELS.fx_reststone = (v, sd) => { const s = [box(.2, .3, 0, .45, .7, 5, 'rstone2'), box(1.45, .3, 0, 1.7, .7, 5, 'rstone2'), slab(.95, .5, 5, .78, .24, 2.4, .02, .02, 1, 'rstone'), box(1.75, .3, 0, 1.95, .7, 3, 'rstone3'), ell(.8, .5, 7.2, .2, .1, .4, 'lichen', NL)];
    tuft(s, .12, .2, 0, 1.2); tuft(s, 1.1, .84, 0, 1.2); return {w: 2, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ fords and bridges */
  // stepping stones (3x1): a ford's line of big flat-topped stones across a shallow run of water
  MODELS.fx_steppers = (v, sd) => { const s = []; water(s, 0, 3, .5, .42, sd, 1);
    for (let k = 0; k < 6; k++){ const x = .25 + k*.5, y = .5 + (hh(k, 1, sd) - .5)*.18; s.push(slab(x, y, -1, .17, .15, 4.6, hh(k, 2, sd), .04, 0, 'rstone3'), ell(x, y, 3.8, .15, .13, .6, 'rstone2', NL), ell(x - .02, y - .17, .7, .12, .04, .3, 'water', NLS)); }
    return {w: 3, h: 1, solids: s}; };
  // a collapsed bridge (4x2): a stone bridge over a stream with its middle arch fallen in, the two halves standing broken
  // off ragged, the fallen voussoirs in the water
  MODELS.fx_collapsed = (v, sd) => { const s = []; water(s, 0, 4, 1, .5, sd, 2);
    for (const [x0, x1, dir] of [[0, 1.6, 1], [2.5, 4, -1]]){ s.push(box(x0, .55, 0, x1, 1.45, 16, 'rstone', {cut: [rod([dir > 0 ? x1 + .2 : x0 - .2, .4, 2], [dir > 0 ? x1 + .2 : x0 - .2, 1.6, 2], 12, 'rstone')]}), box(x0, .52, 16, x1, .62, 20, 'rstone2'), box(x0, 1.38, 16, x1, 1.48, 20, 'rstone2'));
      for (let k = 0; k < 4; k++){ const xe = dir > 0 ? x1 - k*.1 : x0 + k*.1; s.push(box(dir > 0 ? xe - .1 : xe, .55 + k*.05, 10 + k*1.4 + hh(k, x0*3, sd)*2, dir > 0 ? xe : xe + .1, 1.45 - k*.04, 16 + hh(k, x0*5, sd)*3, 'rstone2', NL)); } }      // the broken ends
    for (let k = 0; k < 7; k++) s.push(slab(1.75 + hh(k, 1, sd)*.6, .7 + hh(k, 2, sd)*.6, -1, .14, .1, 3.4 + hh(k, 3, sd)*2, hh(k, 4, sd)*TAU, .5, hh(k, 5, sd)*TAU, k % 2 ? 'rstone' : 'rstone2'));
    s.push(ell(.6, .9, 20.5, .3, .16, 1.2, 'turf', NL), ell(3.4, 1.1, 20.5, .3, .16, 1.2, 'turf', NL));
    return {w: 4, h: 2, solids: s}; };
  // a broken timber bridge's end (2x1): an abutment of piled stone with the deck's first span on its trestle, the rest gone
  // downstream, the planks' ends hanging
  MODELS.fx_bridgeend = (v, sd) => { const s = [box(0, .14, 0, .6, .86, 10, 'rstone3'), box(0, .14, 10, .5, .86, 12, 'rstone2')];
    s.push(rod([1.1, .2, 0], [1.1, .2, 10], 1, 'grey'), rod([1.1, .8, 0], [1.1, .8, 10], 1, 'grey'), rod([1.1, .2, 6], [1.1, .8, 9], .6, 'grey', NL));
    for (let k = 0; k < 6; k++){ const y = .18 + k*.13, L = 1.25 + hh(k, 1, sd)*.5, droop = hh(k, 2, sd) < .4 ? 4 : 0; s.push(box(.5, y, 10, 1.25, y + .12, 11.2, 'grey'));
      if (L > 1.3) s.push(obox([1.25 + (L - 1.25)/2, y + .06, 10.6 - droop/2], nrm([(L - 1.25)*K, 0, -droop]), [0, 1, 0], nrm([droop, 0, (L - 1.25)*K]), Math.hypot((L - 1.25)*K, droop)/2, .06*K, .6, 'grey')); }
    s.push(rod([.5, .2, 11], [1.25, .2, 11], .8, 'grey', NL)); water(s, .8, 2, .5, .4, sd, 3);
    return {w: 2, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the desert's grit (the Cinder Reach's dry plain, the Shatter) */
  // a termite tower (1x1): a cathedral mound of baked red earth, fluted chimneys up its sides, the tallest over a man
  MODELS.fx_termite = (v, sd) => { const s = [cone(.5, .5, .34, .1, 0, 34, 'fx_termite'), ell(.5, .5, 2, .38, .34, 4, 'fx_termite', NL)];
    for (let k = 0; k < 5; k++){ const a = k/5*TAU + hh(k, 1, sd), d = .2, h = 12 + hh(k, 2, sd)*14; s.push(cone(.5 + Math.cos(a)*d, .5 + Math.sin(a)*d, .12, .03, 0, h, 'fx_termite', NL)); }
    s.push(cone(.5, .5, .1, .03, 34, 40, 'fx_termite', NL)); return {w: 1, h: 1, solids: s}; };
  // termite mounds (2x2): a colony's spread of towers, one great and several lesser, the ground about them bare
  MODELS.fx_termites = (v, sd) => { const s = [ell(1, 1, .05, .9, .86, .2, 'fx_sand', NLS)];
    [[.7, .8, .34, 34], [1.45, .55, .22, 20], [1.4, 1.45, .2, 16], [.5, 1.6, .14, 10]].forEach(([x, y, r, h], i) => { s.push(cone(x, y, r, r*.25, 0, h, 'fx_termite')); for (let k = 0; k < 3; k++){ const a = k*2.1 + hh(i, k, sd); s.push(cone(x + Math.cos(a)*r*.5, y + Math.sin(a)*r*.5, r*.4, r*.08, 0, h*(.4 + hh(i, k + 5, sd)*.4), 'fx_termite', NL)); } });
    return {w: 2, h: 2, solids: s}; };
  // a rock arch (3x1): a fin of banded red sandstone worn through into an arch, its top ragged, sand drifted at its feet
  MODELS.fx_rockarch = (v, sd) => { const s = [], m = ['fx_sandstone', 'fx_band'];
    for (let k = 0; k < 7; k++){ const z0 = k*6.4, z1 = z0 + 6.4, w = .5 - k*.02; s.push(box(.1 + k*.03 + (hh(k, 2, sd) - .5)*.05, .5 - w*.62, z0, 2.9 - k*.04 + (hh(k, 3, sd) - .5)*.05, .5 + w*.62, z1, m[k % 2], {cut: [ell(1.5, .5, 0, .82, .8, 28, 'fx_sandstone')]})); }
    for (let k = 0; k < 6; k++) s.push(ell(.3 + k*.48, .5 + (hh(k, 4, sd) - .5)*.2, 45 + hh(k, 5, sd)*2, .22, .2, 2.2, 'fx_sandstone', NL));      // the ragged crest
    for (let k = 0; k < 4; k++) s.push(ell(k < 2 ? .25 + k*.2 : 2.55 + (k - 2)*.2, .5, 1, .24, .4, 4, 'fx_sand', NL));
    return {w: 3, h: 1, solids: s}; };
  // a hoodoo (1x1): a pillar of soft pale rock under a capstone of hard dark rock, its waist worn thin
  MODELS.fx_hoodoo = (v, sd) => { const s = [cone(.5, .5, .32, .18, 0, 12, 'fx_band'), cone(.5, .5, .18, .12, 12, 26, 'fx_band'), cone(.5, .5, .12, .17, 26, 32, 'fx_sandstone')];
    for (let k = 0; k < 3; k++) s.push(ell(.5, .5, 6 + k*8, .3 - k*.06, .28 - k*.06, 1.2, 'fx_sandstone', NL));
    s.push(slab(.5, .5, 32, .26, .22, 4, .4, .1, 1, 'basalt'), slab(.56, .46, 35, .16, .14, 2.4, 1.2, .14, 2, 'basalt'));
    return {w: 1, h: 1, solids: s}; };
  // hoodoos (2x2): a stand of hoodoos of different heights, one lost its cap and worn to a stump
  MODELS.fx_hoodoos = (v, sd) => { const s = [ell(1, 1, .5, .8, .8, 1.4, 'fx_sand', NL)];
    [[.55, .6, 1, 34], [1.4, .7, .8, 26], [1.1, 1.45, .7, 22], [.45, 1.5, .5, 10]].forEach(([x, y, f, h], i) => { s.push(cone(x, y, .3*f, .14*f, 0, h*.4, 'fx_band'), cone(x, y, .14*f, .1*f, h*.4, h*.85, 'fx_band'), ell(x, y, h*.3, .26*f, .24*f, 1, 'fx_sandstone', NL));
      if (i < 3) s.push(slab(x, y, h*.85, .2*f, .18*f, 3.4, hh(i, 1, sd)*3, .1, hh(i, 2, sd)*6, 'basalt')); else s.push(ell(x, y, h*.85, .1, .08, 1.4, 'fx_band', NL)); });
    return {w: 2, h: 2, solids: s}; };
  // a butte (3x3): a little flat-topped hill of banded rock, cliffed all round, its talus of fallen blocks at its foot
  MODELS.fx_butte = (v, sd) => { const s = [], m = ['fx_sandstone', 'fx_band'];
    for (let k = 0; k < 6; k++){ const r = 1.08 - k*.04; s.push(prismN(1.5, 1.5, r + (hh(k, 1, sd) - .5)*.06, k*7, k*7 + 7, m[k % 2], 9)); }
    for (let k = 0; k < 7; k++){ const a = k/7*TAU + .3; s.push(ell(1.5 + Math.cos(a)*.6, 1.5 + Math.sin(a)*.6, 42.5 + hh(k, 2, sd)*1.5, .32, .3, 2, 'fx_sandstone', NL)); }
    for (let k = 0; k < 14; k++){ const a = k/14*TAU + hh(k, 3, sd)*.3, d = 1.15 + hh(k, 4, sd)*.2; s.push(slab(1.5 + Math.cos(a)*d, 1.5 + Math.sin(a)*d, 0, .12, .1, 3 + hh(k, 5, sd)*4, a, .4, a, m[k % 2])); }
    return {w: 3, h: 3, solids: s}; };
  // a dune (3x2): a crescent of drifted sand, its long back to the wind and its steep slip face, a ripple of crests
  MODELS.fx_dune = (v, sd) => { const s = [ell(1.5, 1, 0, 1.3, .8, 4, 'fx_sand', NL)];      // a broad low skirt, the crescent laid over it in close-set swells so its back reads as one slope
    for (let k = 0; k < 13; k++){ const t = k/12, x = .35 + t*2.3, y = .72 + Math.sin(t*Math.PI)*.42, h = 3.5 + Math.sin(t*Math.PI)*10.5 + hh(k, 1, sd)*.8; s.push(ell(x, y, 0, .46, .58, h, 'fx_sand', k === 6 ? undefined : NL)); }
    for (let k = 0; k < 4; k++) s.push(ell(.7 + k*.55, 1.66 + (hh(k, 2, sd) - .5)*.08, 0, .42, .1, 1.6 + hh(k, 3, sd)*.6, 'fx_sand', NL));      // wind ripples on its foot
    s.push(rod([2.4, .4, 2], [2.5, .3, 5], .4, 'grey', NL), rod([2.4, .4, 2], [2.3, .25, 4.6], .4, 'grey', NL));      // a dead twig on its horn
    return {w: 3, h: 2, solids: s}; };
  // a great skull (2x1): the bleached skull of some huge beast half sunk in the grit, its horn curling up, its jaw apart
  MODELS.fx_skull = (v, sd) => { const s = [ell(.7, .5, 4, .46, .36, 8, 'bone'), ell(1.2, .5, 3, .32, .24, 5, 'bone'), sph(.88, .28, 6, 1.8, 'black', NLS), sph(.88, .72, 6, 1.8, 'black', NLS), ell(1.5, .5, 2.5, .14, .1, 1.6, 'black', NLS)];
    s.push(rod([.4, .3, 8], [.15, .12, 16], 1.6, 'horn'), rod([.15, .12, 16], [.3, .12, 22], 1.1, 'horn', NL), rod([.4, .7, 8], [.2, .88, 14], 1.5, 'horn'));
    s.push(rod([1.1, .7, 1], [1.85, .8, 1.4], 1.3, 'bone'), ell(.7, .5, .3, .5, .4, 1, 'fx_sand', NL)); for (let k = 0; k < 4; k++) s.push(cone(1.35 + k*.12, .62, .025, .01, 1.4, 3, 'bone', NL));
    return {w: 2, h: 1, solids: s}; };
  // a thorn scrub (1x1): a low thorny bush in dry country, grey twigs and a few leaves
  MODELS.fx_thorn = (v, sd) => { const s = [ell(.5, .5, .8, .16, .14, 1.4, 'grey', NL)];
    for (let k = 0; k < 9; k++){ const a = k/9*TAU + hh(k, 1, sd)*.4, L = .28 + hh(k, 2, sd)*.12; s.push(rod([.5, .5, 1], [.5 + Math.cos(a)*L, .5 + Math.sin(a)*L, 5 + hh(k, 3, sd)*6], .4, 'grey', NL)); if (k % 2) s.push(ell(.5 + Math.cos(a)*L*.8, .5 + Math.sin(a)*L*.8, 6 + hh(k, 3, sd)*5, .07, .06, 1, 'olive', NL)); }
    return {w: 1, h: 1, solids: s}; };
  // a spiny plant (1x1): a fleshy plant of the dry plain, its thick leaves in a rosette, a tall flower spike from its heart
  MODELS.fx_spiny = (v, sd) => { const s = [];
    for (let k = 0; k < 9; k++){ const a = k/9*TAU + hh(k, 1, sd)*.3; s.push(rod([.5, .5, .5], [.5 + Math.cos(a)*.34, .5 + Math.sin(a)*.34, 3 + hh(k, 2, sd)*5], 1, 'cgreen', NL)); }
    if (!(v & 1)) s.push(rod([.5, .5, 2], [.52, .5, 26], .6, 'olive'), ell(.52, .5, 26, .06, .06, 3, 'ochre', NL));
    return {w: 1, h: 1, solids: s}; };
  // a vent rock (1x1): a fumarole's crusted vent among cracked black rock, its throat glowing, yellow sulphur round its lip
  MODELS.fx_vent = (v, sd) => { const s = []; rock(s, .34, .38, .26, .24, 8, 'basalt', sd, 9); rock(s, .7, .66, .2, .2, 6, 'basalt', sd, 10);
    s.push(cone(.56, .5, .16, .08, 0, 5, 'rbasalt'), cyl(.56, .5, .07, 4.4, 5.2, 'fx_glow', NLS), ell(.56, .5, 5, .14, .12, .6, 'ochre', NL));
    return {w: 1, h: 1, solids: s}; };
  // a lava tongue (3x2): a cooled flow of black ropy rock tumbled to a stop, its edges crumbling in blocks, cracks still hot
  MODELS.fx_lavaflow = (v, sd) => { const s = [];
    for (let k = 0; k < 9; k++){ const t = k/8, x = .35 + t*2.3, y = 1 + Math.sin(t*3 + hh(k, 1, sd))*.25, w = .55 - t*.15, h = 6 - t*2 + hh(k, 2, sd)*1.5; s.push(ell(x, y, h*.3, .32, w, h, 'fx_lava', k ? NL : undefined)); }
    for (let k = 0; k < 12; k++){ const t = hh(k, 3, sd), x = .2 + t*2.6, y = hh(k, 4, sd) < .5 ? .3 + hh(k, 5, sd)*.2 : 1.5 + hh(k, 5, sd)*.25; s.push(slab(x, y, 0, .1, .08, 2 + hh(k, 6, sd)*2.4, hh(k, 7, sd)*TAU, .35, hh(k, 8, sd)*TAU, 'basalt')); }
    for (let k = 0; k < 3; k++) s.push(box(.8 + k*.6, .95 + k*.05, 4.6, .96 + k*.6, .99 + k*.05, 6.2, 'fx_glow', NLS));
    for (let k = 0; k < 5; k++) s.push(rod([.4 + k*.5, .7, 5], [.5 + k*.5, 1.3, 5.5], .5, 'basalt', NL));      // the ropes on its crust
    return {w: 3, h: 2, solids: s}; };

  /* ------------------------------------------------------------------ the north's ice */
  // an ice ridge (3x1): a pressure ridge of broken ice slabs heaved up and tilted every way, snow in their lee
  MODELS.fx_iceridge = (v, sd) => { const s = [ell(1.5, .5, 0, 1.4, .36, 4, 'snow', NL)];
    for (let k = 0; k < 11; k++){ const x = .18 + k*.264, h = 6 + Math.sin(k*.9 + 1)*4 + hh(k, 1, sd)*8; s.push(slab(x, .5 + (hh(k, 2, sd) - .5)*.3, -1, .12 + hh(k, 3, sd)*.05, .05, h, (hh(k, 4, sd) - .5)*1.2, .2 + hh(k, 5, sd)*.3, hh(k, 6, sd) < .5 ? Math.PI/2 : -Math.PI/2, k % 3 ? 'ice' : 'iceclear')); }
    for (let k = 0; k < 5; k++) s.push(ell(.3 + k*.6, .3, 2, .2, .1, 2.4, 'snow', NL));
    return {w: 3, h: 1, solids: s}; };
  // a frozen fall (2x1): a waterfall frozen down a black rock step, its icicles in organ pipes, a cone of ice at its foot
  MODELS.fx_frozenfall = (v, sd) => { const s = [];
    for (let k = 0; k < 5; k++) s.push(slab(.22 + k*.39, .3, 0, .22, .24, 30 + hh(k, 1, sd)*12, (hh(k, 2, sd) - .5)*.3, .04, Math.PI/2, 'crag'));
    for (let k = 0; k < 5; k++) s.push(ell(.22 + k*.39, .26, 33 + hh(k, 3, sd)*8, .22, .22, 3.6, 'snow', NL));
    for (let k = 0; k < 9; k++){ const x = .45 + k*.12, top = 30 - Math.abs(k - 4)*2, r = .07 + hh(k, 4, sd)*.05; s.push(cone(x, .58, r, r*.5, 2 + hh(k, 5, sd)*4, top, k % 2 ? 'ice' : 'iceclear', NL)); }
    s.push(cone(1, .72, .26, .1, 0, 9, 'ice'), ell(1, .76, .2, .7, .2, .8, 'iceclear', NLS));
    for (let k = 0; k < 4; k++) s.push(cone(.2 + k*.5, .52, .03, .005, 22 - k*2, 30 - k*2, 'iceclear', NL));
    return {w: 2, h: 1, solids: s}; };
  // seracs (2x2): towers of glacier ice cracked apart, blue in their clefts, snow on their tops
  MODELS.fx_seracs = (v, sd) => { const s = [ell(1, 1, .3, .9, .9, 1.4, 'snow', NL)];
    [[.55, .6, .3, 30], [1.4, .55, .28, 24], [1.25, 1.35, .32, 36], [.5, 1.45, .24, 16]].forEach(([x, y, r, h], i) => { s.push(slab(x, y, -1, r, r*.8, h, hh(i, 1, sd)*TAU, .08 + hh(i, 2, sd)*.1, hh(i, 3, sd)*TAU, 'ice'), slab(x + .06, y - .04, h*.8, r*.7, r*.6, h*.25, hh(i, 4, sd)*TAU, .2, hh(i, 5, sd)*TAU, 'iceclear'), ell(x, y, h + 1, r*.8, r*.7, 2.4, 'snow', NL)); });
    return {w: 2, h: 2, solids: s}; };
  // a snow drift (2x1): a wind-sculpted drift with a cornice riding over its lee, never a flat block
  MODELS.fx_drift = (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++){ const x = .2 + k*.32, h = 4 + Math.sin(k*.6 + .3)*5 + hh(k, 1, sd)*2; s.push(ell(x, .4, 0, .2, .34, h, 'snow', k ? NL : undefined)); }
    for (let k = 0; k < 4; k++) s.push(ell(.4 + k*.4, .6, 6 + hh(k, 2, sd)*2, .22, .14, 1.6, 'rimesnow', NL));
    s.push(rod([1.7, .74, 0], [1.72, .74, 7], .4, 'grey', NL)); return {w: 2, h: 1, solids: s}; };
  // a snowcapped boulder (1x1): a dark boulder under a cap of snow, icicles at its brow
  MODELS.fx_snowrock = (v, sd) => { const s = []; rock(s, .5, .5, .36, .32, 12, 'crag', sd, 11);
    s.push(ell(.5, .48, 11, .3, .26, 3, 'snow', NL), ell(.4, .56, 9, .16, .14, 2, 'snow', NL)); for (let k = 0; k < 4; k++) s.push(cone(.34 + k*.1, .8, .025, .005, 3, 7, 'iceclear', NL));
    s.push(ell(.5, .5, 0, .44, .42, 1.6, 'snow', NL)); return {w: 1, h: 1, solids: s}; };
  // a frozen log (2x1): a fallen trunk under a long hump of snow, its branches poking through rimed white
  MODELS.fx_frozenlog = (v, sd) => { const s = []; log(s, [.1, .5, 2.6], [1.85, .5, 2.4], 2.6, 'bark');
    s.push(rod([.2, .5, 4.6], [1.8, .5, 4.3], 2, 'snow', NL)); for (let k = 0; k < 4; k++) s.push(rod([.5 + k*.36, .5, 4], [.6 + k*.36, k % 2 ? .1 : .9, 9], .5, 'rime', NL));
    s.push(ell(1, .5, 0, .92, .44, 1.6, 'snow', NL)); return {w: 2, h: 1, solids: s}; };
  // old tusks (2x1): a mammoth's tusks curving up out of the snow in an arch, its skull half buried
  MODELS.fx_tusks = (v, sd) => { const s = [ell(.4, .5, 2, .32, .3, 5, 'bone'), ell(.4, .5, 0, .36, .42, 2, 'snow', NL)];
    for (const sg of [-1, 1]){ let p = [.6, .5 + sg*.14, 4]; for (let k = 1; k <= 6; k++){ const t = k/6, q = [.6 + t*1.25, .5 + sg*(.14 + t*.2), 4 + Math.sin(t*2.6)*16]; s.push(rod(p, q, 1.6 - t*.8, 'horn', k > 1 ? NL : undefined)); p = q; } }
    return {w: 2, h: 1, solids: s}; };
  // a wrecked sled (2x1): a sled broken on a rock, a runner snapped and curled up, its load of furs in the snow
  MODELS.fx_sledwreck = (v, sd) => { const s = [ell(1, .5, 0, .9, .4, 1.6, 'snow', NL)];
    s.push(rod([.15, .25, 1], [1.4, .25, 1], .7, 'tarwood'), rod([1.4, .25, 1], [1.6, .25, 4], .7, 'tarwood', NL), rod([.15, .75, 1], [.9, .75, 1.6], .7, 'tarwood'), rod([.9, .75, 1.6], [1.1, .92, 4.8], .7, 'tarwood', NL));
    for (let k = 0; k < 4; k++) s.push(box(.2 + k*.3, .2, 1.4, .26 + k*.3, .8, 2.4, 'tarwood'));
    s.push(ell(.5, .5, 4, .3, .22, 2.4, 'fur'), ell(1.5, .7, 1.5, .24, .16, 1.6, 'whitefur', NL), ell(1.4, .62, 2.4, .12, .1, 1.2, 'hide', NL)); rock(s, 1.75, .3, .2, .18, 5, 'crag', sd, 12);
    return {w: 2, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the coast */
  // a shell midden (2x2): a long low mound of shells where the shore folk ate for a thousand years, turf over its back,
  // its eroded face spilling white
  MODELS.fx_midden = (v, sd) => { const s = [ell(1, 1, 0, .86, .78, 7, 'turf'), ell(1, 1.3, 0, .8, .5, 6, 'fx_shell', NL)];
    for (let k = 0; k < 22; k++){ const x = .25 + hh(k, 1, sd)*1.5, y = 1.4 + hh(k, 2, sd)*.45; s.push(ell(x, y, 1 + hh(k, 3, sd)*3, .05, .04, .7, k % 4 ? 'fx_shell' : 'navy', NL)); }
    for (let k = 0; k < 5; k++) tuft(s, .4 + k*.3, .5 + hh(k, 4, sd)*.4, 5, 1.2, 'grass');
    s.push(ell(1.5, .8, 6, .12, .1, 1.4, 'rstone2', NL)); return {w: 2, h: 2, solids: s}; };
  // a wreck's ribs (4x2): a ship's bones on the shore, the keel sunk in the sand, the ribs standing black in two rows, the
  // sternpost higher, weed at their feet
  MODELS.fx_wreckribs = (v, sd) => { const s = [ell(2, 1, 0, 1.9, .86, 1.6, 'fx_sand', NL), rod([.2, 1, 1], [3.8, 1, 1.4], 2, 'tarwood')];
    for (let k = 0; k < 9; k++){ const x = .45 + k*.38, h = 14 - Math.abs(k - 4)*1.2 + hh(k, 1, sd)*4; for (const sg of [-1, 1]){ if (hh(k, sg + 5, sd) < .15) continue; s.push(rod([x, 1, 1], [x + .02, 1 + sg*.55, h*.55], 1.2, 'tarwood'), rod([x + .02, 1 + sg*.55, h*.55], [x + .04, 1 + sg*.62, h], 1, 'tarwood', NL)); } }
    s.push(rod([3.8, 1, 1], [3.92, 1, 22], 1.6, 'tarwood'), rod([.2, 1, 1], [.08, 1, 14], 1.4, 'tarwood'));
    for (let k = 0; k < 8; k++) s.push(ell(.4 + k*.45, k % 2 ? .3 : 1.7, .4, .14, .1, .8, 'kelp', NL));
    return {w: 4, h: 2, solids: s}; };
  // a wreck's bow (2x2): the forepart of a boat sunk by the stern in the sand, its stem raking up, planks sprung
  MODELS.fx_wreckbow = (v, sd) => { const s = [ell(1, 1, 0, .9, .86, 1.4, 'fx_sand', NL)];
    for (let k = 0; k < 5; k++){ const z = 1 + k*2.6, w = .55 - k*.02; s.push(rod([.3, 1 - w, z], [1.4, 1 - w*.4, z + 3], 1.1, k % 2 ? 'tarwood' : 'oak'), rod([.3, 1 + w, z], [1.4, 1 + w*.4, z + 3], 1.1, k % 2 ? 'tarwood' : 'oak')); }
    s.push(rod([1.4, 1, 1], [1.8, 1, 22], 1.8, 'tarwood'), ell(.4, 1, 1, .26, .5, 2, 'fx_sand', NL), rod([.5, .5, 9], [.2, .3, 14], .8, 'oak', NL));
    s.push(rod([1.78, 1, 18], [1.4, .3, .5], .25, 'rope', NL)); for (let k = 0; k < 3; k++) s.push(ell(.3 + k*.5, 1.85, .4, .14, .08, .8, 'kelp', NL));
    return {w: 2, h: 2, solids: s}; };
  // driftwood (2x1): bleached logs and roots thrown up by a storm in a tangle above the tide line
  MODELS.fx_driftwood = (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++){ const x = .15 + hh(k, 1, sd)*.6, y = .2 + hh(k, 2, sd)*.6, a = (hh(k, 3, sd) - .5)*1.2, L = .6 + hh(k, 4, sd)*.6; log(s, [x, y, 1.4 + k*.6], [Math.min(1.85, x + Math.cos(a)*L), Math.max(.15, Math.min(.85, y + Math.sin(a)*L*.5)), 1.4 + (k % 3)*.8], 1.4 + hh(k, 5, sd)*.8, 'grey'); }
    for (let k = 0; k < 5; k++){ const a = k*1.2; s.push(rod([1.65, .5, 3], [1.65 + Math.cos(a)*.28, .5 + Math.sin(a)*.3, 3 + Math.sin(k)*4], .5, 'grey', NL)); }
    for (let k = 0; k < 4; k++) s.push(ell(.2 + k*.5, .9, .3, .14, .06, .6, 'kelp', NL));
    return {w: 2, h: 1, solids: s}; };
  // a sea stack (2x2): a pillar of cliff rock left standing, its strata stepping, gulls' white on its ledges, a cave at its foot
  MODELS.fx_seastack = (v, sd) => { const s = [];
    for (let k = 0; k < 8; k++){ const r = .62 - k*.035 + (hh(k, 1, sd) - .5)*.08; s.push(prismN(1 + (hh(k, 2, sd) - .5)*.1, 1 + (hh(k, 3, sd) - .5)*.1, r, k*7, k*7 + 7, k % 2 ? 'searock' : 'crag', 7), ell(1, 1, k*7 + 7, r*.9, r*.8, .5, 'cream', NL)); }
    s.push(ell(1, 1, 57, .36, .32, 3, 'turf', NL), box(.85, 1.5, 0, 1.2, 1.6, 6, 'black', NLS));
    for (let k = 0; k < 6; k++) s.push(sph(.2 + hh(k, 4, sd)*1.6, k % 2 ? .15 : 1.85, 1, 1.6, 'searock', NL));
    return {w: 2, h: 2, solids: s}; };
  // an old anchor (1x1): a ship's anchor half sunk in the shingle, rusted, its stock of old timber, a length of chain
  MODELS.fx_anchor = (v, sd) => { const s = [rod([.5, .5, 0], [.5, .5, 14], 1.2, 'slagrust'), rod([.34, .5, 11], [.66, .5, 11], .9, 'pittimber'), cyl(.5, .5, .07, 14, 15, 'slagrust', NL)];
    s.push(rod([.5, .5, 1], [.2, .5, 4], 1, 'slagrust'), rod([.2, .5, 4], [.12, .5, 6], .9, 'slagrust', NL), ell(.5, .5, 0, .3, .28, 1.4, 'fx_sand', NL));
    for (let k = 0; k < 5; k++) s.push(sph(.55 + k*.08, .62 + k*.05, .5, .6, 'slagrust', NL));
    return {w: 1, h: 1, solids: s}; };
  // a kelp heap (1x1): a pile of storm-cast wrack drying above the tide line, for the fields
  MODELS.fx_kelpheap = (v, sd) => { const s = [];
    for (let k = 0; k < 7; k++){ const a = k*.9, d = k < 5 ? .2 : 0; s.push(ell(.5 + Math.cos(a)*d, .5 + Math.sin(a)*d, 1.6 + (k > 4 ? 2.6 : 0), .2, .16, 2.2, k % 2 ? 'kelp' : 'olive', k ? NL : undefined)); }
    for (let k = 0; k < 4; k++) s.push(rod([.5, .5, 3], [.5 + Math.cos(k*1.6)*.4, .5 + Math.sin(k*1.6)*.4, .5], .5, 'kelp', NL));
    return {w: 1, h: 1, solids: s}; };
  // whale bones (3x1): a stranded whale's backbone and a few ribs, long bleached, half in the sand
  MODELS.fx_whalebones = (v, sd) => { const s = [ell(1.5, .5, 0, 1.4, .42, 1.4, 'fx_sand', NL)];
    for (let k = 0; k < 12; k++){ const x = .2 + k*.22; s.push(ell(x, .5, 2 + Math.sin(k*.3)*1.2, .09, .12, 2, 'bone', k ? NL : undefined)); }
    for (let k = 0; k < 5; k++){ const x = .7 + k*.38; s.push(rod([x, .5, 2.6], [x + .1, .08 + (k % 2)*.84, 13 - k], 1, 'bone'), rod([x + .1, .08 + (k % 2)*.84, 13 - k], [x + .14, .1 + (k % 2)*.8, 15 - k], .7, 'bone', NL)); }
    s.push(ell(2.72, .5, 3, .22, .26, 4, 'bone')); return {w: 3, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the fen */
  // a bog oak (3x1): a black trunk of ancient oak rising out of the peat where the cutters found it, its root boss one end
  MODELS.fx_bogoak = (v, sd) => { const s = [ell(1.5, .5, 0, 1.4, .44, 1.2, 'peat', NL)];
    log(s, [.5, .5, 2.2], [2.8, .5, 1.6], 3.6, 'fx_bogwood', false); splinters(s, [2.8, .5, 1.6], [1, 0], 3.2, sd, 4, 5);
    s.push(ell(.4, .5, 3, .3, .4, 6, 'fx_bogwood'));
    for (let k = 0; k < 5; k++){ const a = k/5*Math.PI + hh(k, 1, sd)*.4; s.push(rod([.4, .5, 4], [.12, .5 + Math.cos(a)*.36, 2 + Math.sin(a)*8], 1, 'fx_bogwood', NL)); }
    s.push(ell(1.6, .2, .3, .3, .12, .5, 'dwater', NLS)); return {w: 3, h: 1, solids: s}; };
  // tussocks (2x2): the fen's tussock sedge in hummocks, standing in black water, cotton grass on their tops
  MODELS.fx_tussocks = (v, sd) => { const s = [ell(1, 1, .05, .9, .86, .3, 'dwater', NLS)];
    for (let k = 0; k < 7; k++){ const x = .35 + hh(k, 1, sd)*1.3, y = .35 + hh(k, 2, sd)*1.3, h = 4 + hh(k, 3, sd)*4; s.push(cone(x, y, .2, .14, 0, h*.5, 'peat'), ell(x, y, h*.6, .22, .2, h*.5, 'olive', NL));
      for (let j = 0; j < 5; j++){ const a = j*1.25 + k; s.push(rod([x, y, h*.7], [x + Math.cos(a)*.24, y + Math.sin(a)*.24, h*.5 + 3], .35, 'osier', NL)); }
      if (k % 2) s.push(sph(x, y, h + 1.6, .7, 'cream', NLS)); }
    return {w: 2, h: 2, solids: s}; };
  // an old trackway (3x1): a causeway of split timbers laid across the bog in the old days, sinking, broken, dark water between
  MODELS.fx_trackway = (v, sd) => { const s = [ell(1.5, .5, .05, 1.45, .42, .3, 'dwater', NLS)];
    for (let k = 0; k < 13; k++){ const x = .1 + k*.22, tilt = (hh(k, 1, sd) - .5)*.4; if (hh(k, 2, sd) < .15) continue; s.push(obox([x + .1, .5, .6], [1, 0, 0], nrm([0, K, tilt*2]), nrm([0, -tilt*2, K]), .09*K, .36*K, .7, k % 3 ? 'fx_bogwood' : 'pittimber')); }
    for (const y of [.1, .9]) s.push(rod([.05, y, .9], [2.95, y, .6], .8, 'fx_bogwood', NL));
    for (let k = 0; k < 5; k++) s.push(rod([.2 + k*.65, k % 2 ? .08 : .92, 0], [.2 + k*.65, k % 2 ? .08 : .92, 3.4], .6, 'pittimber', NL));
    return {w: 3, h: 1, solids: s}; };
  // a pollard willow (1x1): a squat old willow trunk cut back to a knuckled head, its new rods springing straight up
  MODELS.fx_pollard = (v, sd) => { const s = [cone(.5, .5, .2, .24, 0, 14, 'gnarl'), ell(.5, .5, 15, .28, .26, 3, 'gnarl')];
    for (let k = 0; k < 14; k++){ const a = k/14*TAU + hh(k, 1, sd)*.3, r = .1 + hh(k, 2, sd)*.12; s.push(rod([.5 + Math.cos(a)*.15, .5 + Math.sin(a)*.15, 16], [.5 + Math.cos(a)*(.18 + r), .5 + Math.sin(a)*(.18 + r), 30 + hh(k, 3, sd)*8], .4, k % 3 ? 'osier' : 'willow', NL)); }
    s.push(ell(.5, .5, 30, .3, .28, 5, 'willow', NL)); return {w: 1, h: 1, solids: s}; };
  // a peat hag (2x1): an eroded bank of black peat standing out of the bog, its turf cap overhanging ragged
  MODELS.fx_peathag = (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++){ const x = .2 + k*.32, h = 7 + hh(k, 1, sd)*4; s.push(slab(x, .5, -1, .2, .34, h, (hh(k, 2, sd) - .5)*.3, .05, 0, 'peat'), ell(x, .5, h, .22, .38, 2, 'olive', NL)); }
    s.push(ell(1, .9, .1, .9, .1, .3, 'dwater', NLS)); return {w: 2, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ fights in the open */
  // an abatis (3x1): an ambush's barricade of felled trees thrown across a track, their branches sharpened toward the way
  MODELS.fx_abatis = (v, sd) => { const s = [];
    log(s, [.1, .55, 3], [2.9, .5, 3.6], 3, 'bark'); log(s, [.2, .4, 7.5], [2.6, .62, 7], 2.4, 'bark');
    for (let k = 0; k < 9; k++){ const x = .25 + k*.32, dx = (hh(k, 1, sd) - .5)*.2, h = 9 + hh(k, 2, sd)*6; s.push(rod([x, .5, 5], [x + dx, .96, h], .7, 'bark', NL), cone(x + dx, .96, .02, .002, h, h + 1, 'newwood', NL)); }
    for (let k = 0; k < 5; k++) s.push(ell(.4 + k*.55, .2, 9 + hh(k, 3, sd)*3, .2, .14, 3, 'oakleaf', NL));
    return {w: 3, h: 1, solids: s}; };
  // a battle mound (2x2): the fallen of a fight in the open buried under a low mound, their swords stuck in it for markers,
  // a broken shield leant on it
  MODELS.fx_battlemound = (v, sd) => { const s = [ell(1, 1, 0, .82, .72, 7, 'earth'), ell(1, 1, 3, .6, .52, 4.4, 'turf', NL)];
    for (let k = 0; k < 6; k++){ const x = .5 + (k % 3)*.5, y = .7 + Math.floor(k/3)*.6, a = (hh(k, 1, sd) - .5)*.3; s.push(rod([x, y, 4], [x + a*.1, y, 14], .5, 'steel'), rod([x - .08, y, 11.4], [x + .08, y, 11.4], .5, 'iron', NL), sph(x + a*.1, y, 14.6, .6, 'iron', NL)); }
    s.push(obox([1.7, 1.6, 4], nrm([1, -1, 0]), nrm([.3, .3, 1]), nrm(cross(nrm([1, -1, 0]), nrm([.3, .3, 1]))), .22*K, .2*K, .5, (v & 1) ? 'red' : 'blue'));
    return {w: 2, h: 2, solids: s}; };
  // a sword grave (1x1): a single fighter's grave, a sword driven in for its cross, a helm hung on the hilt
  MODELS.fx_swordgrave = (v, sd) => { const s = [ell(.5, .6, 0, .32, .38, 3.4, 'earth'), box(.45, .2, 0, .55, .25, 12.6, 'steel'), box(.485, .25, 0, .515, .26, 12, 'pale', NL), box(.28, .18, 12.4, .72, .27, 14, 'gold'), rod([.5, .225, 14], [.5, .225, 16.2], .9, 'leather'), sph(.5, .225, 16.6, 1.2, 'gold')];      // a broad blade stood at its head, its hilt a cross
    for (let k = 0; k < 9; k++) s.push(sph(.5 + Math.cos(k*.7)*.34, .62 + Math.sin(k*.7)*.38, .9, 1.7, 'rstone2'));
    s.push(ell(.5, .7, 3.4, .15, .13, 1.6, 'flowers', NL)); return {w: 1, h: 1, solids: s}; };
  // the wrack of a fight (1x1): broken spears, a split shield, an arrow-stuck helm, left where they fell
  MODELS.fx_wrack = (v, sd) => { const s = [cyl(.36, .44, .2, 0, .8, (v & 1) ? 'red' : 'navy'), box(.32, .26, .8, .4, .6, 1, 'iron', NL)];
    s.push(rod([.1, .8, .6], [.9, .6, .6], .5, 'wood'), rod([.6, .2, .6], [.92, .45, .6], .5, 'wood', NL), cone(.92, .45, .03, .005, .3, 1.2, 'iron', NL), ell(.7, .75, 1.6, .12, .1, 2, 'iron'));
    for (let k = 0; k < 3; k++) s.push(rod([.7, .75, 2.4], [.7 + Math.cos(k*2)*.2, .75 + Math.sin(k*2)*.12, 6], .25, 'wood', NL));
    return {w: 1, h: 1, solids: s}; };
  fieldModels2(MODELS, MAT, P, {rock, log, slab, splinters, tuft, water, frond, NL, NLS});      // (the second wave, below)
}

/* ================================================================== the second wave (twice the art, 15 Dec: the open fields
   short of a full double): rock and scree, fallen and struck trees, root tangles, the beasts' dens and setts and their
   trails, the hunters' traps, butts and nets, cairns, crosses and holy wells, the hills' ruins (a fold, a shieling, a
   chapel's gable, a lime kiln, a quarry), fords and their bridges, the fen's flooded cuttings and carr, the north's drifts
   and talus, the ash country's glass and columns, the shore's pools and pans, and a siege's wreck. Built facing +y (the
   front, toward the eye; what stands tall keeps to the back), every natural or broken edge ragged. */
function fieldModels2(MODELS, MAT, P, H){
  const {box, cyl, cone, ell, rod, sph, gable, prismN, obox, R5, hh, K} = P, {rock, log, slab, splinters, tuft, water, frond, NL, NLS} = H, E = P.easeNext || (() => ({}));
  Object.assign(MAT, {
    fx_gorse: {r: R5('#fff2a0', '#ffd84a', '#e8b420', '#b88a14', '#7a5a0c')},                       // gorse in flower
    fx_heather: {r: R5('#e6aadc', '#c87ebe', '#9c5c98', '#6e3e70', '#46264a'), tex: 'rough'},      // ling in bloom
    fx_bracken: {r: R5('#f2b272', '#d68e4a', '#b26c32', '#864e22', '#583214'), tex: 'rough'},      // bracken gone rust
    fx_sulfur: {r: R5('#fff8a8', '#f4e264', '#d6be36', '#a68e20', '#6e5c12'), tex: 'rough'},       // a vent's yellow crust
    fx_obsid: {r: R5('#9a9ab4', '#545468', '#2c2c3a', '#18181f', '#0c0c10')},                      // volcanic glass, its edges lit
    fx_sphag: {r: R5('#ecd48e', '#cab262', '#aa8a4a', '#7e6034', '#523c20'), tex: 'rough'},        // bog moss, ochre and rust
    fx_salt: {r: R5('#ffffff', '#f4f2ec', '#dedad0', '#b8b2a4', '#86806e'), tex: 'rough'},         // salt dried in the pans
    fx_lichen: {r: R5('#e2e6c2', '#c4c89e', '#a0a47c', '#787c5a', '#505438'), tex: 'rough'},       // grey-green crust on old stone
    fx_mussel: {r: R5('#6e7694', '#4c5272', '#333752', '#202436', '#121420')},                     // mussel beds, blue-black
    fx_beech: {r: R5('#d8d4ca', '#bab6ac', '#98948c', '#74706a', '#4e4c48'), tex: 'grain'}});      // a beech's smooth grey bark
  const TAU = Math.PI*2, J = (sd, i, k) => hh(i, k, sd);
  // a ragged bed (heather, bracken, a drift, a bank): a low core and lumps round it at seeded angles, never one clean edge
  const bed = (s, cx, cy, rx, ry, h, m, sd, i, n, o) => { n = n || 7; s.push(ell(cx, cy, h*.25, rx*.74, ry*.74, h*.75, m, o));
    for (let k = 0; k < n; k++){ const a = (k + J(sd, i, k)*.7)/n*TAU, rr = .45 + J(sd, i, k + 20)*.25, f = .3 + J(sd, i, k + 40)*.2; s.push(ell(cx + Math.cos(a)*rx*rr, cy + Math.sin(a)*ry*rr, h*.15, rx*f, ry*f, h*(.4 + J(sd, i, k + 60)*.5), m, NL)); } return s; };
  // stones strewn over a patch (pebbles, rubble, chips, crumbs)
  const scatter = (s, x0, y0, x1, y1, n, r, m, sd, i, z) => { for (let k = 0; k < n; k++){ const rr = r*(.55 + J(sd, i, k + 60)*.7);
      s.push(ell(x0 + J(sd, i, k)*(x1 - x0), y0 + J(sd, i, k + 30)*(y1 - y0), (z || 0) + rr*.35, rr/K*(1 + J(sd, i, k + 90)*.4), rr/K, rr*.8, typeof m === 'string' ? m : m[k % m.length], NL)); } return s; };
  // a block turned yaw a and tipped b about its own length: a fallen stone, a snow block, a shard, a talus block
  const chunk = (s, x, y, z, a, b, l, w, h, m, o) => { const u = [Math.cos(a), Math.sin(a), 0], v0 = [-Math.sin(a), Math.cos(a), 0], cb = Math.cos(b), sb = Math.sin(b);
    s.push(obox([x, y, z], u, [v0[0]*cb, v0[1]*cb, sb], [-v0[0]*sb, -v0[1]*sb, cb], l*K/2, w*K/2, h/2, m, o)); return s; };
  // a dry-laid stone (its foot at z), and a dry-stone wall from (x0, y0) to (x1, y1): courses of seeded stones, each run
  // its own height so the top steps and gaps where it fell, never a straight cut
  const blk = (s, x, y, z, a, l, w, h, m) => chunk(s, x, y, z + h/2, a, 0, l, w, h, m || 'rstone2');
  const dyke = (s, x0, y0, x1, y1, ht, th, m, sd, i, cope, lo) => { const L = Math.hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0), n = Math.max(2, Math.round(L/.24));
    for (let k = 0; k < n; k++){ const t = (k + .5)/n, x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t, top = ht*((lo == null ? .55 : lo) + J(sd, i, k)*(1 - (lo == null ? .55 : lo))), nc = Math.max(1, Math.round(top/4)), ch = top/nc;
      for (let c = 0; c < nc; c++) blk(s, x + (J(sd, i, k*7 + c) - .5)*.04, y + (J(sd, i, k*5 + c + 3) - .5)*.04, c*ch, a + (J(sd, i, k*3 + c + 1) - .5)*.32, L/n*(1.04 + (c % 2)*.1), th*(1 - c*.06), ch*1.03, c === nc - 1 && cope && cope !== 'turf' ? cope : (J(sd, i, k*11 + c) < .25 ? 'rstone3' : m || 'rstone2'));
      if (cope === 'turf' && J(sd, i, k + 40) < .75) s.push(ell(x, y, top + .3, L/n*.5, th*.45, 1, 'turf', NL)); } return s; };
  // a stake, pointed (or its top broken off ragged)
  const stake = (s, x, y, z0, h, r, m, lx, ly, broke) => { lx = lx || 0; ly = ly || 0; s.push(rod([x, y, z0], [x + lx, y + ly, h], r, m || 'wood'));
    if (broke) s.push(cone(x + lx, y + ly, r/K*.8, .004, h - 1, h + 2.4, 'wood', NL), cone(x + lx + r/K*.4, y + ly, r/K*.5, .003, h - 1, h + 1.2, m || 'wood', NL));
    else s.push(cone(x + lx, y + ly, r/K, .003, h, h + r*2.4, m || 'wood', NL)); return s; };
  // a jagged top: spikes of wood (or rock) round a broken trunk's end
  const jag = (s, x, y, r, z, n, hm, m, sd, i) => { for (let k = 0; k < n; k++){ const a = k/n*TAU + J(sd, i, k)*.5; s.push(cone(x + Math.cos(a)*r*.55, y + Math.sin(a)*r*.55, r*.42, .006, z - 1, z + 1.2 + J(sd, i, k + 9)*hm, k % 3 ? m : 'wood', NL)); } return s; };
  // a crown of leaves: clumps round a centre, each its own size, the outline broken
  const crown = (s, x, y, z, rx, h, m, sd, i, n) => { n = n || 6; s.push(ell(x, y, z + h*.5, rx*.7, rx*.62, h*.5, m)); for (let k = 0; k < n; k++){ const a = (k + J(sd, i, k)*.6)/n*TAU, f = .4 + J(sd, i, k + 9)*.25;
      s.push(ell(x + Math.cos(a)*rx*.55, y + Math.sin(a)*rx*.5, z + h*(.3 + J(sd, i, k + 18)*.5), rx*f, rx*f*.9, h*(.28 + J(sd, i, k + 27)*.2), m, NL)); } return s; };
  // a stream crossing the piece front to back (along y) between x0 and x1, its banks ragged pools
  const streamY = (s, x0, x1, h, sd, i) => { for (let k = 0; k*.3 < h; k++){ const y = k*.3 + .15, w = (x1 - x0)/2*(.86 + J(sd, i, k)*.24), xc = (x0 + x1)/2 + (J(sd, i, k + 30) - .5)*.1;
      s.push(ell(xc, y, .1, w, .22, .6, 'water', NLS), sph(xc + w*(J(sd, i, k + 50) < .5 ? -1 : 1)*.95, y, .4, 1.3, 'rstone2', NL)); } return s; };
  // a headstone leant t toward b, its top rounded
  const headstone = (s, x, y, hx, h, a, t, b, m) => { s.push(slab(x, y, -1, hx, .05, h, a, t, b, m)); const w = [Math.sin(t)*Math.cos(b), Math.sin(t)*Math.sin(b), Math.cos(t)];
    s.push(ell(x + w[0]*(h - 1)/K, y + w[1]*(h - 1)/K, -1 + w[2]*(h - 1), hx*.98, .05, hx*K*.55, m, NL)); return s; };
  // a hoop of rods in the x-z plane (a wheel's rim, a creel's bow, a ring cross), k from a0 to a1, some left out
  const hoop = (s, cx, cy, cz, r, a0, a1, n, rr, m, skip) => { for (let k = 0; k < n; k++){ if (skip && skip(k)) continue; const p = a0 + (a1 - a0)*k/n, q = a0 + (a1 - a0)*(k + 1)/n;
      s.push(rod([cx + Math.cos(p)*r/K, cy, cz + Math.sin(p)*r], [cx + Math.cos(q)*r/K, cy, cz + Math.sin(q)*r], rr, m, NL)); } return s; };
  const hoopY = (s, cx, cy, cz, r, a0, a1, n, rr, m) => { for (let k = 0; k < n; k++){ const p = a0 + (a1 - a0)*k/n, q = a0 + (a1 - a0)*(k + 1)/n;
      s.push(rod([cx, cy + Math.cos(p)*r/K, cz + Math.sin(p)*r], [cx, cy + Math.cos(q)*r/K, cz + Math.sin(q)*r], rr, m, NL)); } return s; };

  /* ------------------------------------------------------------------ the woods: setts, earths, roots, struck and felled */
  // a badger sett (3x2): a bank along the back, its holes' mouths toward the front, each with its heap of spoil and the old
  // bedding dragged out on it, roots over the holes, the elder the badgers claw at its corner
  MODELS.fx_badgersett = (v, sd) => { const s = [];
    bed(s, 1.45, .55, 1.25, .42, 11, 'earth', sd, 1, 9); bed(s, 1.45, .45, 1.1, .32, 13, 'turf', sd, 2, 7);
    for (let k = 0; k < 4; k++){ const x = .45 + k*.66 + (J(sd, 3, k) - .5)*.14; s.push(ell(x, .92, 4, .15, .06, 3.2, 'black', NL), ell(x, .88, 7.4, .2, .09, 1.4, 'earth', NL));
      s.push(ell(x + (J(sd, 4, k) - .5)*.2, 1.32, .6, .26, .22, 3 + J(sd, 5, k)*1.6, 'clay'), ell(x + .05, 1.36, 3.4, .12, .1, 1, 'hay', NL)); }
    for (let k = 0; k < 5; k++) s.push(rod([.3 + k*.55, .7, 10], [.38 + k*.55, .96, 4], .5, 'bark', NL));
    s.push(cone(2.72, .3, .15, .11, 0, 20, 'bark'), ell(2.72, .43, 5, .1, .05, 3.6, 'wood', NL));
    for (let k = 0; k < 3; k++) s.push(rod([2.72, .3, 18], [2.72 + (k - 1)*.22, .2 + J(sd, 6, k)*.3, 24 + k*2], .9, 'bark', NL));
    crown(s, 2.68, .32, 22, .3, 9, 'leaf', sd, 7, 5); return {w: 3, h: 2, solids: s}; };
  // a fox's earth (2x1): a hummock under an old broken stump, the earth's mouth in its roots, bones and a feather outside
  MODELS.fx_foxearth = (v, sd) => { const s = [];
    bed(s, 1, .42, .82, .32, 9, 'earth', sd, 1, 8); bed(s, 1.05, .36, .62, .22, 11, 'turf', sd, 2, 6);
    s.push(cone(1.3, .34, .22, .17, 4, 17, 'bark')); jag(s, 1.3, .34, .17, 17, 6, 4, 'bark', sd, 3);
    for (let k = 0; k < 6; k++){ const a = k/6*TAU + J(sd, 4, k)*.4; s.push(rod([1.3, .34, 7], [1.3 + Math.cos(a)*.36, .34 + Math.sin(a)*.28, 1], 1, 'bark', NL)); }
    s.push(ell(.72, .7, 3, .16, .06, 3, 'black', NL), ell(.72, .66, 6, .2, .08, 1.2, 'bark', NL), ell(.7, .86, .2, .22, .1, 1.2, 'spoil', NLS));
    for (let k = 0; k < 4; k++) s.push(rod([.3 + J(sd, 5, k)*.5, .82 + J(sd, 6, k)*.12, .4], [.4 + J(sd, 7, k)*.5, .88 + J(sd, 8, k)*.1, .4], .4, 'bone', NL));
    s.push(ell(1.55, .86, .4, .08, .02, .4, 'cream', NL), sph(1.62, .8, .6, 1, 'rstone2', NL)); return {w: 2, h: 1, solids: s}; };
  // a root tangle (2x2): an old beech on the lip of a bank the rain has eaten, its roots bared and arching down the face,
  // stones caught in them
  MODELS.fx_roottangle = (v, sd) => { const s = [];
    bed(s, 1, .55, .86, .5, 12, 'earth', sd, 1, 9); bed(s, 1, .42, .78, .36, 14, 'turf', sd, 2, 6);
    s.push(cone(1, .5, .34, .22, 10, 36, 'fx_beech'), ell(1, .5, 12, .4, .36, 4, 'fx_beech', NL));
    for (let k = 0; k < 4; k++){ const a = -.9 + k*.6; s.push(rod([1, .5, 32], [1 + Math.sin(a)*.55, .45 + J(sd, 3, k)*.2, 42 + J(sd, 4, k)*4], 2.2, 'fx_beech', NL)); }
    crown(s, 1, .55, 36, .8, 20, v & 1 ? 'autumn' : 'leaf', sd, 5, 7);
    for (let k = 0; k < 9; k++){ const x = .25 + k*.19 + (J(sd, 6, k) - .5)*.08, mid = [x*.7 + .3, .98, 7 + J(sd, 7, k)*3], end = [x, 1.3 + J(sd, 8, k)*.5, 0];
      s.push(rod([1 + (x - 1)*.2, .7, 11], mid, .8 + J(sd, 9, k)*.6, 'gnarl', NL), rod(mid, end, .6 + J(sd, 10, k)*.4, 'gnarl', NL)); }
    for (let k = 0; k < 5; k++) s.push(sph(.4 + k*.3, 1.05 + J(sd, 11, k)*.3, 3 + J(sd, 12, k)*2, 1.6 + J(sd, 13, k), 'rstone2', NL));
    scatter(s, .2, 1.4, 1.8, 1.9, 6, 1.4, 'rstone2', sd, 14); return {w: 2, h: 2, solids: s}; };
  // a stilt-rooted tree (2x1): a tree grown on a stump that rotted away from under it, standing on arched roots over a gap
  MODELS.fx_rootarch = (v, sd) => { const s = [ell(1, .5, .2, .5, .3, .8, 'earth', NLS)];
    for (let k = 0; k < 7; k++){ const a = k/7*TAU + J(sd, 1, k)*.4, e = [1 + Math.cos(a)*.62, .5 + Math.sin(a)*.32, 0], m = [1 + Math.cos(a)*.4, .5 + Math.sin(a)*.22, 9 + J(sd, 2, k)*3];
      s.push(rod([1, .5, 12], m, 1.6, 'bark', NL), rod(m, e, 1.2, 'bark', NL)); }
    s.push(cone(1, .5, .2, .13, 11, 36, 'bark'), rod([1, .5, 28], [1.45, .4, 40], 1.4, 'bark', NL), rod([1, .5, 31], [.56, .55, 42], 1.2, 'bark', NL));
    crown(s, 1, .48, 34, .74, 18, 'oakleaf', sd, 3, 6); s.push(ell(1, .5, 1, .14, .1, 1.2, 'black', NL)); return {w: 2, h: 1, solids: s}; };
  // a lightning-cleft oak (2x2): the trunk split to the stump, its two halves fallen apart, the pale heart showing, a char
  // streak down each, the crown's limbs down round it
  MODELS.fx_cleftoak = (v, sd) => { const s = [cone(1, .9, .34, .3, 0, 9, 'bark')]; jag(s, 1, .9, .3, 9, 7, 5, 'char', sd, 1);
    for (const [ex, ey, ez, dx] of [[.22, .7, 26, -1], [1.78, 1.12, 22, 1]]){ const p = [1 + dx*.1, .9, 8], q = [ex, ey, ez];
      s.push(rod(p, q, 5, 'bark'), rod([p[0] - dx*.07, p[1], p[2] + 1], [q[0] - dx*.07, q[1], q[2] + 1], 3.6, 'wood', NL), rod([p[0] - dx*.02, p[1] + .1, p[2] + 2], [q[0] - dx*.02, q[1] + .1, q[2] + 2], 1.6, 'char', NL));
      splinters(s, q, [dx*.7, .3], 4, sd, dx > 0 ? 2 : 3, 4); }
    for (let k = 0; k < 4; k++){ const x = .3 + k*.45, y = 1.5 + J(sd, 4, k)*.3; s.push(rod([x, y, 1.6], [x + .4, y - .2, 1.2], 1.4, 'bark', NL), rod([x + .2, y - .1, 1.6], [x + .3, y + .2, 4], .6, 'bark', NL)); }
    scatter(s, .2, 1.2, 1.8, 1.9, 8, 1.6, ['autumn', 'oakleaf'], sd, 5); return {w: 2, h: 2, solids: s}; };
  // a felled stand (3x2): the stumps left by the woodcutters, each sawn top torn at its hinge, chips about, the brash piled,
  // an axe left bitten into one
  MODELS.fx_stumpfield = (v, sd) => { const s = [];
    const P0 = [[.4, .4], [1.2, .3], [2.2, .45], [.8, 1.1], [1.75, 1.05], [2.6, 1.3]];
    P0.forEach(([x, y], k) => { const r = .12 + J(sd, 1, k)*.07, h = 4 + J(sd, 2, k)*3; s.push(cone(x, y, r*1.25, r, 0, h, 'bark'), cone(x, y, r*.92, r*.9, h - .4, h + .3, 'wood', NL), cone(x + r*.4, y, r*.3, .01, h, h + 2 + J(sd, 3, k)*2, 'wood', NL));
      for (let j = 0; j < 3; j++){ const a = j*2.1 + J(sd, 4, k); s.push(rod([x, y, 1], [x + Math.cos(a)*r*2.4, y + Math.sin(a)*r*2, 0], 1.1, 'bark', NL)); } });
    s.push(rod([.6, 1.1, 5.2], [.74, 1.08, 9], .5, 'oak', NL), box(.52, 1.06, 4.4, .64, 1.12, 6.6, 'iron', NL));
    for (let k = 0; k < 7; k++){ const x = 1.6 + J(sd, 5, k)*1, y = 1.5 + J(sd, 6, k)*.35; s.push(rod([x, y, 1 + J(sd, 7, k)*3], [x + .4, y + (J(sd, 8, k) - .5)*.3, 1 + J(sd, 9, k)*3], .7, 'bark', NL)); }
    scatter(s, 1.6, 1.45, 2.7, 1.9, 10, 1.4, ['autumn', 'oakleaf'], sd, 11, 1.4); scatter(s, .1, .1, 2.9, 1.9, 22, .8, 'newwood', sd, 10); return {w: 3, h: 2, solids: s}; };
  // an ancient hollow oak (2x2): a pollard of five hundred years, its girth gone hollow with a dark door into it, burrs
  // on its bole, a few great limbs still leafing
  MODELS.fx_hollowoak = (v, sd) => { const s = [cone(1, .9, .62, .46, 0, 30, 'gnarl'), ell(1, .9, 30, .48, .44, 4, 'gnarl', NL)];
    s.push(ell(1, 1.46, 9, .2, .1, 9, 'black', NL), ell(.84, 1.44, 10, .06, .06, 8, 'gnarl', NL), ell(1.17, 1.42, 9, .06, .06, 8, 'gnarl', NL));
    for (let k = 0; k < 6; k++){ const a = k/6*TAU + J(sd, 1, k); s.push(ell(1 + Math.cos(a)*.56, .9 + Math.sin(a)*.5, 6 + J(sd, 2, k)*18, .12, .1, 3, 'gnarl', NL)); }
    for (let k = 0; k < 5; k++){ const a = k/5*TAU + J(sd, 3, k)*.5, e = [1 + Math.cos(a)*.55, .85 + Math.sin(a)*.5, 44 + J(sd, 4, k)*8]; s.push(rod([1, .9, 29], e, 3, 'gnarl', NL));
      if (!(k === 2 && (v & 1))) crown(s, e[0], e[1], e[2] - 4, .34, 12, 'oakleaf', sd, 5 + k, 4); }
    for (let k = 0; k < 6; k++) s.push(rod([1 + Math.cos(k)*.6, .9 + Math.sin(k)*.52, 2], [1 + Math.cos(k)*.85, .9 + Math.sin(k)*.7, 0], 2.2, 'gnarl', NL));
    return {w: 2, h: 2, solids: s}; };
  // a deer's lay (3x2): a bracken bed gone rust, a hollow pressed into it where the deer bedded down
  MODELS.fx_deerlay = (v, sd) => { const s = [];
    for (let k = 0; k < 13; k++){ const a = (k + J(sd, 1, k)*.6)/13*TAU, x = 1.5 + Math.cos(a)*1.0, y = 1 + Math.sin(a)*.64; s.push(ell(x, y, 1, .3 + J(sd, 2, k)*.12, .22 + J(sd, 3, k)*.08, 2.4 + J(sd, 4, k)*2, k % 3 ? 'fx_bracken' : 'autumn', k ? NL : undefined)); }
    for (let k = 0; k < 34; k++){ const a = J(sd, 5, k)*TAU, r = .62 + J(sd, 6, k)*.42, x = 1.5 + Math.cos(a)*r*1.12, y = 1 + Math.sin(a)*r*.72, b = a + (J(sd, 7, k) - .5)*1.6, L = .3 + J(sd, 8, k)*.14, z = 9 + J(sd, 9, k)*5, m = k % 5 === 0 && !(v & 1) ? 'leaf' : k % 3 ? 'fx_bracken' : 'autumn';
      s.push(rod([x, y, 1], [x + Math.cos(b)*L*.4, y + Math.sin(b)*L*.4, z], .45, m, NL), rod([x + Math.cos(b)*L*.4, y + Math.sin(b)*L*.4, z], [x + Math.cos(b)*L, y + Math.sin(b)*L, z - 3], 1.3, m, NL)); }
    s.push(ell(1.5, 1, .4, .5, .36, 1.4, 'straw', NL), ell(1.36, .96, 1.2, .2, .14, .8, 'fx_bracken', NL));
    return {w: 3, h: 2, solids: s}; };
  // a stag's rub (1x1): a sapling frayed and bent where a stag cleaned his antlers, its bark hanging in strips, the ground
  // pawed bare under it
  MODELS.fx_rubtree = (v, sd) => { const s = [ell(.5, .62, .1, .3, .22, .6, 'earth', NLS)];
    s.push(rod([.5, .5, 0], [.58, .46, 26], 1.2, 'bark'), rod([.505, .5, 6], [.53, .49, 16], 1.3, 'wood', NL));
    for (let k = 0; k < 5; k++){ const a = k*1.3 + J(sd, 1, k); s.push(rod([.51 + Math.cos(a)*.05, .5 + Math.sin(a)*.04, 16], [.52 + Math.cos(a)*.08, .5 + Math.sin(a)*.06, 9 + J(sd, 2, k)*3], .35, 'bark', NL)); }
    for (let k = 0; k < 4; k++) s.push(rod([.55, .47, 18 + k*2], [.55 + (k % 2 ? .25 : -.22), .44 + J(sd, 3, k)*.1, 22 + k*2], .45, 'bark', NL), ell(.55 + (k % 2 ? .28 : -.25), .44, 23 + k*2, .09, .07, 2, 'birchleaf', NL));
    for (let k = 0; k < 3; k++) s.push(ell(.4 + k*.1, .7 + J(sd, 4, k)*.1, .4, .03, .05, .3, 'black', NLS));
    return {w: 1, h: 1, solids: s}; };
  // a salt lick (2x1): a clay bank licked into hollows by the deer, the mud before it trodden to slots
  MODELS.fx_saltlick = (v, sd) => { const s = [];
    bed(s, 1, .3, .86, .26, 9, 'earth', sd, 1, 7); bed(s, 1, .26, .7, .16, 11, 'turf', sd, 7, 6); s.push(ell(1, .5, 3.6, .7, .06, 3.4, 'clay', NL));
    for (let k = 0; k < 4; k++) s.push(ell(.45 + k*.38, .55, 4 + J(sd, 2, k)*2, .14, .05, 2.4, 'fx_mud', NL));
    for (let k = 0; k < 4; k++) s.push(ell(.3 + k*.45, .78 + J(sd, 3, k)*.08, .1, .28, .14, .5, 'fx_mud', NLS));
    for (let k = 0; k < 10; k++){ const x = .2 + J(sd, 4, k)*1.6, y = .7 + J(sd, 5, k)*.25; s.push(ell(x, y, .5, .02, .03, .2, 'black', NLS), ell(x + .03, y, .5, .02, .03, .2, 'black', NLS)); }
    scatter(s, .1, .1, 1.9, .3, 4, 1.6, 'rstone2', sd, 6); return {w: 2, h: 1, solids: s}; };
  // a blackthorn thicket (2x2): a dense spiny brake on dark stems, white with blossom, or blue with sloes
  MODELS.fx_blackthorn = (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++){ const x = .4 + J(sd, 1, k)*1.2, y = .4 + J(sd, 2, k)*1.1; s.push(rod([x, y, 0], [x + (J(sd, 3, k) - .5)*.3, y + (J(sd, 4, k) - .5)*.3, 14], 1.2, 'dark', NL)); }
    for (let k = 0; k < 8; k++){ const x = .35 + J(sd, 5, k)*1.3, y = .35 + J(sd, 6, k)*1.2, r = .28 + J(sd, 7, k)*.16; s.push(ell(x, y, 10 + J(sd, 8, k)*8, r, r*.9, 6 + J(sd, 9, k)*3, k % 2 ? 'hedge' : 'yew', k ? NL : undefined)); }
    for (let k = 0; k < 14; k++){ const a = J(sd, 10, k)*TAU, x = 1 + Math.cos(a)*.75, y = 1 + Math.sin(a)*.7; s.push(rod([1 + Math.cos(a)*.5, 1 + Math.sin(a)*.46, 10 + J(sd, 11, k)*8], [x, y, 8 + J(sd, 12, k)*12], .3, 'dark', NL)); }
    for (let k = 0; k < 24; k++) s.push(sph(.3 + J(sd, 13, k)*1.4, .3 + J(sd, 14, k)*1.4, 14 + J(sd, 15, k)*10, .7, v & 1 ? 'navy' : 'cream', NLS));
    return {w: 2, h: 2, solids: s}; };
  // a hazel copse (2x2): three coppice stools, their rods sprung straight up, and a faggot of cut rods tied and left
  MODELS.fx_hazelcopse = (v, sd) => { const s = [];
    [[.55, .5], [1.45, .55], [1, 1.2]].forEach(([x, y], i) => { s.push(ell(x, y, 1, .24, .22, 3, 'gnarl'));
      for (let k = 0; k < 10; k++){ const a = k/10*TAU + J(sd, i, k)*.4, r = .1 + J(sd, i, k + 20)*.1, e = [x + Math.cos(a)*(r + .12), y + Math.sin(a)*(r + .1), 28 + J(sd, i, k + 40)*10];
        s.push(rod([x + Math.cos(a)*.1, y + Math.sin(a)*.1, 2], [e[0] + Math.cos(a)*.12, e[1] + Math.sin(a)*.1, e[2]], .5, 'bark', NL), ell(e[0] + Math.cos(a)*.1, e[1] + Math.sin(a)*.08, e[2] - 4, .13, .11, 5, k % 3 ? 'leaf' : 'hedge', NL), ell(e[0], e[1], e[2] - 11, .1, .09, 3.4, 'leaf', NL)); } });
    for (let k = 0; k < 7; k++) s.push(rod([.2, 1.72 + (k % 3)*.04, 1 + Math.floor(k/3)*1.4], [1.6, 1.68 + (k % 3)*.05, 1 + Math.floor(k/3)*1.4], .7, 'bark', NL));
    s.push(rod([.6, 1.74, -.5], [.6, 1.74, 4.6], 2.4, 'rope', NL), rod([1.2, 1.72, -.5], [1.2, 1.72, 4.6], 2.4, 'rope', NL)); return {w: 2, h: 2, solids: s}; };
  // gorse (2x1): three spiny clumps on the hill, yellow with flower
  MODELS.fx_gorse = (v, sd) => { const s = [];
    [[.42, .5, .34, 13], [1.1, .42, .4, 15], [1.62, .6, .3, 11]].forEach(([x, y, r, h], i) => { s.push(ell(x, y, h*.45, r, r*.85, h*.55, 'yew'));
      for (let k = 0; k < 5; k++){ const a = k/5*TAU + J(sd, i, k); s.push(ell(x + Math.cos(a)*r*.6, y + Math.sin(a)*r*.5, h*.4, r*.45, r*.4, h*.35, 'hedge', NL)); }
      for (let k = 0; k < 14; k++){ const a = J(sd, i + 5, k)*TAU, e = .2 + J(sd, i + 9, k)*.7, rr = Math.sqrt(1 - e*e); s.push(sph(x + Math.cos(a)*r*rr*.95, y + Math.sin(a)*r*.85*rr*.95, h*.45 + h*.55*e, .7, v & 1 && k % 3 ? 'yew' : 'fx_gorse', NLS)); } });
    return {w: 2, h: 1, solids: s}; };
  // heather moor (3x2): a bed of ling in bloom, a strip of it burnt back for the grouse and greening again, grey stones in it
  MODELS.fx_heather = (v, sd) => { const s = [];
    bed(s, 1.5, 1, 1.3, .8, 5, 'fx_heather', sd, 1, 12); bed(s, 1.2, .8, .7, .5, 6, v & 1 ? 'fx_heather' : 'hedge', sd, 2, 6);
    s.push(ell(2.2, 1.2, .3, .55, .55, 1, 'char', NL), ell(2.2, 1.2, .6, .4, .4, 1, 'ash', NL));
    for (let k = 0; k < 6; k++) s.push(ell(2 + J(sd, 3, k)*.4, 1 + J(sd, 4, k)*.4, 1, .06, .05, 1.2, 'grass', NL));
    rock(s, .55, .55, .2, .16, 7, 'stone', sd, 5, 'fx_lichen'); rock(s, 1.9, .5, .14, .12, 5, 'stone', sd, 6); return {w: 3, h: 2, solids: s}; };
  // a burnt stand (3x2): a wildfire's leavings, the trees black snags with broken tops, one down across the ash, green
  // shoots coming
  MODELS.fx_burntstand = (v, sd) => { const s = [];
    bed(s, 1.5, 1, 1.3, .8, 2, 'ash', sd, 1, 9);
    [[.45, .4, 40], [1.3, .3, 30], [2.4, .5, 44], [.9, 1.0, 20], [2.0, 1.1, 26]].forEach(([x, y, h], k) => { s.push(cone(x, y, .13, .07, 0, h, 'char'), ell(x, y, 1, .2, .18, 2, 'char', NL)); jag(s, x, y, .08, h, 5, 4, 'char', sd, 2 + k);
      for (let j = 0; j < 2; j++){ const a = J(sd, 8, k*2 + j)*TAU, z = h*(.4 + J(sd, 9, k*2 + j)*.4); s.push(rod([x, y, z], [x + Math.cos(a)*.25, y + Math.sin(a)*.2, z + 5], .7, 'char', NL)); } });
    log(s, [.4, 1.5, 2.4], [2.6, 1.6, 2], 2.6, 'char'); splinters(s, [2.62, 1.6, 2], [1, 0], 2.6, sd, 9, 4);
    for (let k = 0; k < 8; k++) s.push(ell(.3 + J(sd, 10, k)*2.4, .3 + J(sd, 11, k)*1.4, 1, .07, .06, 1.6, k % 2 ? 'grass' : 'leaf', NL));
    return {w: 3, h: 2, solids: s}; };
  // a pillow mound (3x1): the warreners' long made mound for the coneys, grassed, its burrows along its flank, sandy scrapes
  MODELS.fx_pillowmound = (v, sd) => { const s = [];
    bed(s, 1.5, .45, 1.32, .36, 8, 'earth', sd, 1, 10); bed(s, 1.5, .42, 1.2, .28, 9, 'turf', sd, 2, 8);
    for (let k = 0; k < 5; k++){ const x = .4 + k*.55 + (J(sd, 3, k) - .5)*.14; s.push(ell(x, .78, 3, .09, .04, 2, 'black', NL), ell(x + .04, .92, .2, .16, .08, 1, 'fx_sand', NLS)); }
    for (let k = 0; k < 4; k++) s.push(sph(.5 + k*.6 + J(sd, 4, k)*.2, .88, .5, .6, 'black', NLS)); return {w: 3, h: 1, solids: s}; };
  // an otter's holt (2x1): an alder's roots arched over the river bank, the holt's mouth under them, the slide worn down the
  // mud to the water, the otter's mark on a stone
  MODELS.fx_otterholt = (v, sd) => { const s = []; water(s, 0, 2, .84, .16, sd, 1);
    bed(s, 1, .32, .88, .26, 10, 'earth', sd, 2, 8); bed(s, 1.05, .26, .7, .18, 12, 'turf', sd, 3, 6);
    s.push(cone(1.25, .3, .16, .12, 8, 34, 'bark')); crown(s, 1.25, .3, 32, .42, 14, 'leaf', sd, 4, 6);
    for (let k = 0; k < 7; k++){ const x = .75 + k*.13, m = [x, .58, 6 + J(sd, 5, k)*2]; s.push(rod([1.25, .32, 10], m, 1, 'bark', NL), rod(m, [x - .05, .7, 0], .8, 'bark', NL)); }
    s.push(ell(1.05, .58, 3, .14, .05, 3, 'black', NL), ell(.48, .62, 2.6, .12, .12, 3.4, 'fx_mud', NL), sph(1.7, .66, 1, 1.8, 'rstone2', NL), ell(1.7, .66, 2.6, .04, .03, .5, 'spoil', NL));
    return {w: 2, h: 1, solids: s}; };
  // a fallen crack willow (3x1): split down the middle in a gale, one half standing pale-faced, the other down in the
  // stream and sprouting a row of new rods along its back
  MODELS.fx_willowfall = (v, sd) => { const s = []; water(s, 0, 3, .55, .3, sd, 1);
    s.push(cone(.35, .4, .22, .17, 0, 14, 'gnarl'), rod([.33, .4, 13], [.18, .3, 32], 3.6, 'gnarl'), rod([.39, .42, 13], [.24, .33, 31], 2.6, 'wood', NL));
    jag(s, .18, .3, .1, 32, 4, 3, 'gnarl', sd, 2); for (let k = 0; k < 6; k++){ const a = k*1.05; s.push(rod([.2, .3, 30], [.2 + Math.cos(a)*.3, .3 + Math.sin(a)*.2, 40 + J(sd, 9, k)*4], .5, 'osier', NL)); } crown(s, .22, .3, 34, .42, 12, 'willow', sd, 3, 6);
    log(s, [.5, .48, 10], [2.8, .58, 3], 3.6, 'gnarl', false); s.push(rod([.52, .52, 11.4], [2.8, .62, 4.6], 2.4, 'wood', NL)); splinters(s, [.5, .48, 10], [-.6, .2], 3.4, sd, 4, 5);
    for (let k = 0; k < 9; k++){ const x = .8 + k*.22, z0 = 10 - (x - .5)*3; s.push(rod([x, .54, z0 + 2], [x + (J(sd, 5, k) - .5)*.1, .52 + (J(sd, 6, k) - .5)*.1, z0 + 12 + J(sd, 7, k)*6], .4, 'osier', NL));
      if (k % 2) s.push(ell(x, .52, z0 + 12 + J(sd, 8, k)*5, .08, .07, 3, 'willow', NL)); }
    return {w: 3, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the hunters' traps, butts and nets */
  // a deadfall (2x1): a heavy log propped on a figure-four of sticks over a bait, weighted with stones, to drop on whatever
  // takes it
  MODELS.fx_deadfall = (v, sd) => { const s = [ell(1, .5, .1, .9, .36, .5, 'turf', NLS)];
    log(s, [.15, .5, 2.6], [1.72, .5, 8.4], 2.8, 'bark'); s.push(sph(.85, .5, 7.4, 2, 'rstone2'), sph(1.15, .48, 8.4, 1.8, 'rstone2'));
    s.push(rod([1.58, .5, 0], [1.58, .5, 6], .5, 'newwood'), rod([1.42, .52, 1], [1.8, .5, 6.4], .45, 'newwood', NL), rod([1.36, .5, 2.4], [1.78, .5, 2.4], .45, 'newwood', NL));
    s.push(ell(1.5, .58, .6, .07, .05, .8, 'fx_meat', NL)); return {w: 2, h: 1, solids: s}; };
  // a pitfall (2x2): a pit dug on the run, sharpened stakes in its bottom, its cover of branches and leaves fallen in at the
  // front where something went through
  MODELS.fx_pitfall = (v, sd) => { const s = [ell(1, 1, .1, .56, .5, .4, 'black', NLS)];
    for (let k = 0; k < 12; k++){ const a = (k + J(sd, 1, k)*.6)/12*TAU; s.push(ell(1 + Math.cos(a)*.7, 1 + Math.sin(a)*.64, .5, .2, .16, 2 + J(sd, 2, k)*1.6, 'earth', NL)); }
    for (let k = 0; k < 6; k++) s.push(cone(.7 + J(sd, 3, k)*.6, 1.05 + J(sd, 4, k)*.3, .02, .003, 0, 3 + J(sd, 5, k)*2, 'newwood', NL));
    for (let k = 0; k < 6; k++){ const y = .5 + k*.08; s.push(rod([.36, y, 2], [1.64, y + (J(sd, 6, k) - .5)*.1, 2.2], .7, 'bark', NL)); }
    s.push(rod([.5, 1.2, 2], [.95, 1.0, -1], .7, 'bark', NL)); scatter(s, .4, .4, 1.6, .9, 9, 1.2, ['autumn', 'oakleaf'], sd, 7, 2);
    return {w: 2, h: 2, solids: s}; };
  // a grouse butt (2x2): a horseshoe of turf-capped dry stone on the moor, open at the back, a plank shelf inside
  MODELS.fx_butts = (v, sd) => { const s = [ell(1, 1, .1, .6, .55, .5, 'earth', NLS)], c = [1, 1], r = .72, a0 = -Math.PI/2 + .6, a1 = -Math.PI/2 + TAU - .6, n = 7;
    for (let k = 0; k < n; k++){ const p = a0 + (a1 - a0)*k/n, q = a0 + (a1 - a0)*(k + 1)/n; dyke(s, c[0] + Math.cos(p)*r, c[1] + Math.sin(p)*r, c[0] + Math.cos(q)*r, c[1] + Math.sin(q)*r, 15, .24, 'rstone2', sd, k + 1, 'turf', .8); }
    s.push(box(.6, 1.48, 10, 1.4, 1.58, 11, 'oak', NL), rod([.7, 1.52, 0], [.7, 1.52, 10], .6, 'oak', NL), rod([1.3, 1.52, 0], [1.3, 1.52, 10], .6, 'oak', NL));
    return {w: 2, h: 2, solids: s}; };
  // a fowler's net (3x1): a net slung between two poles across a ride, its trigger line pegged out, a wooden decoy below
  MODELS.fx_fowlnet = (v, sd) => { const s = [];
    for (const x of [.2, 2.8]) s.push(rod([x, .45, 0], [x + (x < 1 ? .04 : -.04), .45, 29], 1, 'wood'), ell(x, .45, .4, .1, .08, 1, 'earth', NL));
    for (let k = 0; k < 5; k++){ const z = 5 + k*5.4, sag = 1.6 + k*.3; s.push(rod([.22, .45, z], [1.5, .45, z - sag], .25, 'rope', NL), rod([1.5, .45, z - sag], [2.78, .45, z], .25, 'rope', NL)); }
    for (let k = 1; k < 11; k++){ const x = .22 + k*.233, sag = 1.6*Math.sin(Math.PI*k/11); s.push(rod([x, .45, 5 - sag], [x, .45, 26.6 - sag*1.3], .22, 'rope', NL)); }
    s.push(rod([2.82, .45, 29], [2.4, .9, 1], .2, 'rope', NL)); stake(s, 2.4, .9, 0, 2.4, .6, 'newwood');
    s.push(ell(1.3, .8, 1.4, .12, .07, 1.6, 'wood'), sph(1.4, .8, 3, 1, 'wood', NL), ell(1.47, .8, 3, .04, .02, .4, 'ochre', NL)); return {w: 3, h: 1, solids: s}; };
  // a falconer's weathering (1x1): a block perch and a bow perch on the turf before a wattle screen, a lure on its line
  MODELS.fx_hawkblock = (v, sd) => { const s = [ell(.5, .55, .1, .44, .38, .5, 'turf', NLS)];
    for (let k = 0; k < 6; k++) s.push(rod([.1 + k*.16, .14, 0], [.1 + k*.16, .14, 17], .55, 'wood', NL));
    for (let k = 0; k < 5; k++) s.push(rod([.06, .14 + (k % 2)*.02, 2 + k*3.2], [.94, .14 + ((k + 1) % 2)*.02, 2 + k*3.2], .6, 'osier', NL));
    s.push(cyl(.32, .55, .09, 0, 5, 'oak'), ell(.32, .55, 5.2, .09, .09, .8, 'leather', NL), rod([.32, .55, 5], [.32, .55, 7], .2, 'iron', NL));
    hoopY(s, .7, .5, 0, 5, 0, Math.PI, 6, .6, 'wood'); s.push(rod([.7, .38, 4.6], [.7, .62, 4.6], .5, 'leather', NL));
    s.push(ell(.55, .85, .5, .07, .05, .6, 'leather', NL), ell(.6, .85, .8, .05, .02, .6, 'cream', NL), rod([.55, .85, .3], [.3, .62, .3], .15, 'rope', NL));
    return {w: 1, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the hills: cairns, crosses, folds and the old works */
  // a tumbled cairn (2x2): a burial cairn robbed and spread, its kerb of edge-set stones still ringing it
  MODELS.fx_tumbledcairn = (v, sd) => { const s = [];
    for (let k = 0; k < 11; k++){ const a = k/11*TAU + J(sd, 1, k)*.2; if (J(sd, 2, k) < .14) continue; s.push(slab(1 + Math.cos(a)*.78, 1 + Math.sin(a)*.72, -1, .12, .05, 4 + J(sd, 3, k)*5, a + Math.PI/2, .1 + J(sd, 4, k)*.25, a, k % 3 ? 'rstone2' : 'fx_lichen')); }
    bed(s, 1, .95, .56, .5, 8, 'rstone2', sd, 5, 9); rock(s, 1.1, .9, .2, .18, 12, 'rstone2', sd, 6, 'fx_lichen');
    scatter(s, .3, .3, 1.7, 1.7, 22, 2, ['rstone2', 'rstone3', 'stone'], sd, 7); return {w: 2, h: 2, solids: s}; };
  // a cist (2x1): a stone box grave opened long ago, one side slab fallen in, its capstone slid off askew beside it
  MODELS.fx_cist = (v, sd) => { const s = [];
    bed(s, .8, .5, .62, .4, 3, 'turf', sd, 1, 7); s.push(ell(.75, .5, .4, .26, .14, 1, 'earth', NL));
    s.push(slab(.75, .3, -1, .32, .04, 8, 0, .08, -Math.PI/2, 'rstone2'), slab(.75, .72, -1, .3, .04, 7, 0, .5, -Math.PI/2, 'rstone2'));
    s.push(slab(.4, .5, -1, .2, .04, 7, Math.PI/2, .05, Math.PI, 'rstone2'), slab(1.1, .5, -1, .2, .04, 6, Math.PI/2, .12, 0, 'rstone3'));
    chunk(s, 1.5, .52, 2, .5, .25, .62, .44, 2.6, 'fx_lichen'); tuft(s, 1.85, .25, 0, 2); tuft(s, .2, .8, 0, 2); return {w: 2, h: 1, solids: s}; };
  // a sheepfold (3x3): a round dry-stone fold on the hill, its gate gap toward the front, a run of its wall tumbled, a
  // rowan grown out of the back of it
  MODELS.fx_sheepfold = (v, sd) => { const s = [ell(1.5, 1.5, .1, 1.1, 1.05, .5, 'turf', NLS)], n = 12, r = 1.22;
    for (let k = 0; k < n; k++){ const p = Math.PI/2 + .32 + (TAU - .64)*k/n, q = Math.PI/2 + .32 + (TAU - .64)*(k + 1)/n, low = k === 3 || k === 4;
      dyke(s, 1.5 + Math.cos(p)*r, 1.5 + Math.sin(p)*r*.96, 1.5 + Math.cos(q)*r, 1.5 + Math.sin(q)*r*.96, low ? 5 : 12, .2, 'rstone2', sd, k + 1, null, low ? .3 : .7); }
    scatter(s, .1, .6, .55, 1.6, 10, 2, ['rstone2', 'rstone3'], sd, 20);
    s.push(rod([1.6, .26, 6], [1.7, .2, 34], 1.6, 'bark'), rod([1.66, .22, 26], [1.4, .3, 36], .9, 'bark', NL)); crown(s, 1.62, .25, 30, .38, 12, 'leaf', sd, 21, 6);
    for (let k = 0; k < 8; k++) s.push(sph(1.4 + J(sd, 22, k)*.45, .14 + J(sd, 23, k)*.3, 30 + J(sd, 24, k)*8, .9, 'red', NLS));
    return {w: 3, h: 3, solids: s}; };
  // a shieling (2x2): the summer hut of the herds, roofless, its dry-stone walls standing higher at the back, a doorway in
  // the front, the hearth stone inside, nettles in the corner
  MODELS.fx_shieling = (v, sd) => { const s = [ell(1, 1, .1, .6, .6, .5, 'turf', NLS)];
    dyke(s, .25, .3, 1.75, .3, 15, .22, 'rstone2', sd, 1, 'turf', .7); dyke(s, .25, .38, .25, 1.7, 12, .22, 'rstone2', sd, 2, 'turf', .5); dyke(s, 1.75, .38, 1.75, 1.7, 11, .22, 'rstone2', sd, 3, 'turf', .4);
    dyke(s, .33, 1.7, .82, 1.7, 7, .22, 'rstone2', sd, 4, 'turf', .5); dyke(s, 1.22, 1.7, 1.67, 1.7, 6, .22, 'rstone2', sd, 5, 'turf', .4);
    chunk(s, 1, .7, .7, .3, .05, .42, .34, 1.4, 'stone'); s.push(ell(1, .72, 1.5, .14, .12, .4, 'char', NL), ell(1.5, .55, 2, .16, .14, 4, 'hedge', NL), ell(1.42, .62, 3, .1, .08, 3, 'yew', NL));
    return {w: 2, h: 2, solids: s}; };
  // an old lime kiln (2x2): a squat round kiln of rubble stone with its draw arch at the front, the ramp of earth up to its
  // pot behind, its rim broken and grassed, a sapling in it, the last burning's lime spilt white
  MODELS.fx_limekiln = (v, sd) => { const s = []; bed(s, 1, .34, .95, .4, 13, 'earth', sd, 9, 8); bed(s, 1, .28, .85, .32, 15, 'turf', sd, 10, 7);
    s.push(cone(1, .92, .74, .62, 0, 21, 'rstone2'));
    for (let k = 0; k < 12; k++){ const a = k/12*TAU + J(sd, 1, k)*.2; blk(s, 1 + Math.cos(a)*.58, .92 + Math.sin(a)*.56, 21, a + Math.PI/2, .3, .16, 1 + J(sd, 2, k)*4, k % 3 ? 'rstone2' : 'rstone3'); if (k % 2) s.push(ell(1 + Math.cos(a)*.56, .92 + Math.sin(a)*.54, 25, .1, .08, 1.6, 'turf', NL)); }
    s.push(ell(1, 1.58, 4.6, .2, .06, 6, 'black', NL));
    for (let k = 0; k < 7; k++){ const a = Math.PI*k/6; blk(s, 1 + Math.cos(a)*.24, 1.6, 4 + Math.sin(a)*7, 0, .12, .1, 2.4, 'rstone3'); }
    s.push(ell(1, 1.8, .2, .3, .16, 1, 'lime', NLS), rod([.6, .6, 22], [.56, .58, 36], .6, 'bark', NL)); crown(s, .56, .58, 32, .16, 6, 'leaf', sd, 3, 4);
    return {w: 2, h: 2, solids: s}; };
  // an old quarry (3x2): a hillside's face worked back in benches, its lip ragged with turf, the spoil spilt before it, a
  // squared block left with its wedge holes and a row of iron feathers still in it
  MODELS.fx_quarry = (v, sd) => { const s = [];
    for (let k = 0; k < 7; k++){ const x = .25 + k*.42, h1 = 14 + J(sd, 1, k)*8, h2 = h1 + 8 + J(sd, 2, k)*6;
      chunk(s, x, .5, h1/2, (J(sd, 3, k) - .5)*.1, 0, .46, .5, h1, 'stone'); chunk(s, x + (J(sd, 4, k) - .5)*.06, .3, h1 + (h2 - h1)/2, (J(sd, 5, k) - .5)*.12, 0, .46, .4, h2 - h1, k % 2 ? 'stone' : 'rstone');
      s.push(ell(x, .25, h2 + .6, .26, .16, 2, 'turf', NL)); }
    bed(s, 1.5, 1.2, 1.2, .5, 5, 'rstone2', sd, 6, 10); scatter(s, .2, .9, 2.8, 1.9, 24, 2.2, ['rstone2', 'stone', 'rstone3'], sd, 7, 2);
    chunk(s, 2.1, 1.45, 3.2, .3, 0, .7, .4, 6.4, 'stone');
    for (let k = 0; k < 4; k++) s.push(box(1.86 + k*.14, 1.43, 6.4, 1.9 + k*.14, 1.47, 8, 'iron', NL));
    return {w: 3, h: 2, solids: s}; };
  // millstones (2x1): two left at the quarry, one lying with its eye cut and a crack through it, one leant on a rock half
  // dressed
  MODELS.fx_millstones = (v, sd) => { const s = [];
    s.push(cyl(.55, .55, .36, 0, 3, 'stone'), cyl(.55, .55, .07, 2.8, 3.2, 'black', NL), box(.3, .53, 2.9, .8, .57, 3.2, 'dark', NL));
    rock(s, 1.5, .22, .3, .16, 9, 'rstone2', sd, 1); s.push(rod([1.44, .36, 8], [1.48, .5, 7.2], 7.4, 'stone'), rod([1.43, .34, 8], [1.49, .52, 7.2], 1.2, 'black', NL));
    scatter(s, .1, .8, 1.9, .98, 10, 1, ['rstone2', 'stone'], sd, 2); return {w: 2, h: 1, solids: s}; };
  // a beacon (1x1): on its pile of stones an iron basket on a pole, the faggots stacked at its foot for the night it is lit
  MODELS.fx_beaconpile = (v, sd) => { const s = []; bed(s, .5, .5, .36, .32, 6, 'rstone2', sd, 1, 7);
    s.push(rod([.5, .5, 4], [.5, .5, 28], .9, 'iron'));
    for (let k = 0; k < 8; k++){ const a = k/8*TAU; s.push(rod([.5 + Math.cos(a)*.1, .5 + Math.sin(a)*.1, 27], [.5 + Math.cos(a)*.17, .5 + Math.sin(a)*.17, 34], .4, 'iron', NL)); }
    for (const z of [28, 33.6]) for (let k = 0; k < 8; k++){ const a = k/8*TAU, b = (k + 1)/8*TAU, r = z > 30 ? .17 : .11; s.push(rod([.5 + Math.cos(a)*r, .5 + Math.sin(a)*r, z], [.5 + Math.cos(b)*r, .5 + Math.sin(b)*r, z], .35, 'iron', NL)); }
    s.push(ell(.5, .5, 30, .12, .12, 3, 'char', NL));
    for (let k = 0; k < 7; k++){ const a = k/7*TAU + .3; s.push(rod([.5 + Math.cos(a)*.3, .5 + Math.sin(a)*.28, 0], [.5 + Math.cos(a)*.06, .5 + Math.sin(a)*.06, 12], .8, 'wood', NL)); }
    return {w: 1, h: 1, solids: s}; };
  // a high cross (1x1): a ring-headed cross of old carved stone on a rough stepped base, one arm chipped, crusted with lichen
  MODELS.fx_highcross = (v, sd) => { const s = []; bed(s, .5, .5, .38, .36, 3, 'rstone2', sd, 1, 7);
    for (let k = 0; k < 4; k++){ const a = k*Math.PI/2 + J(sd, 2, k)*.2; blk(s, .5 + Math.cos(a)*.15, .5 + Math.sin(a)*.15, 2.4, a, .3, .16, 3.6, 'rstone'); }
    s.push(box(.44, .45, 6, .56, .55, 25, 'stone'), box(.42, .44, 6, .58, .56, 7, 'stone', NL));
    s.push(box(.28, .46, 23.6, .72, .54, 27.8, 'stone'), box(.445, .46, 25, .555, .54, 34, 'stone'), ell(.29, .5, 25.4, .02, .04, 1.6, 'rstone3', NL));
    hoop(s, .5, .5, 25.7, 6, 0, TAU, 12, 1, 'stone'); s.push(ell(.5, .5, 33, .06, .045, 1.2, 'stone', NL));
    for (let k = 0; k < 6; k++) s.push(ell(.44 + J(sd, 3, k)*.12, .55, 8 + J(sd, 4, k)*20, .04, .01, 1.4, 'fx_lichen', NL));
    return {w: 1, h: 1, solids: s}; };
  // lone graves (2x1): two old headstones leaning in the long grass, one broken across with its top lying in front
  MODELS.fx_lonegraves = (v, sd) => { const s = [];
    s.push(ell(.55, .55, 0, .24, .34, 1.4, 'turf', NL), ell(1.4, .5, 0, .24, .32, 1.2, 'turf', NL));
    headstone(s, .55, .22, .18, 12, 0, .18, -Math.PI/2 + .3, 'stone'); headstone(s, 1.4, .2, .17, 7, 0, .1, Math.PI/2, 'stone'); s.push(ell(.5, .19, 6, .08, .01, 2, 'fx_lichen', NL));
    chunk(s, 1.45, .72, .6, .2, .1, .34, .2, 1.2, 'stone');
    for (let k = 0; k < 9; k++) tuft(s, .15 + J(sd, 1, k)*1.7, .1 + J(sd, 2, k)*.8, 0, .7 + J(sd, 3, k)*.5); return {w: 2, h: 1, solids: s}; };
  // a ruined chapel (3x3): the east gable standing with its lancet window, its top broken, the side walls fallen to stumps,
  // the altar stone left, a young ash grown in the nave
  MODELS.fx_ruinchapel = (v, sd) => { const s = [ell(1.5, 1.5, .1, 1.2, 1.15, .5, 'turf', NLS)];
    for (let k = 0; k < 11; k++){ const x = .3 + (k + .5)*2.4/11, prof = 22 + 26*(1 - Math.abs(x - 1.5)/1.2), top = prof - (Math.abs(x - 1.5) < .3 ? 6 + J(sd, 1, k)*6 : J(sd, 2, k)*7), nc = Math.round(top/4), ch = top/nc;
      for (let c = 0; c < nc; c++){ const z = c*ch; if (Math.abs(x - 1.5) < .2 && z > 16 && z < 34) continue; blk(s, x, .35 + (J(sd, 3, k*13 + c) - .5)*.03, z, (J(sd, 4, k*7 + c) - .5)*.1, 2.4/11*1.05, .3, ch*1.02, J(sd, 5, k*5 + c) < .2 ? 'rstone3' : 'rstone'); } }
    s.push(box(1.36, .2, 15.6, 1.64, .5, 16.4, 'stone', NL));
    dyke(s, .3, .55, .3, 2.6, 14, .28, 'rstone', sd, 6, null, .2); dyke(s, 2.7, .55, 2.7, 2.6, 12, .28, 'rstone', sd, 7, null, .15);
    dyke(s, .42, 2.65, 1.1, 2.65, 5, .28, 'rstone', sd, 8, null, .2);
    chunk(s, 1.5, .8, 3.4, 0, 0, .8, .4, 6.8, 'stone'); scatter(s, .5, 1.1, 2.5, 2.5, 18, 2, ['rstone', 'rstone3'], sd, 9);
    s.push(rod([2.2, 1.9, 0], [2.24, 1.86, 30], 1.4, 'birch')); crown(s, 2.22, 1.85, 26, .4, 12, 'leaf', sd, 10, 6);
    return {w: 3, h: 3, solids: s}; };
  // a broken stair (2x1): a flight of stone steps up the side of a keep long gone, climbing to nothing, the stub of its
  // wall beside it, the top step broken off
  MODELS.fx_ruinstair = (v, sd) => { const s = [];
    for (let k = 0; k < 6; k++){ const x = .3 + k*.2, top = 4 + k*4; chunk(s, x + .1, .5, top/2, (J(sd, 1, k) - .5)*.05, 0, .21, .5, top, k % 2 ? 'rstone' : 'rstone2'); }
    chunk(s, 1.48, .44, 26, .1, .2, .14, .3, 2.4, 'rstone2');
    dyke(s, 1.62, .25, 1.9, .25, 30, .3, 'rstone', sd, 2, null, .45); dyke(s, .25, .2, 1.55, .2, 22, .14, 'rstone', sd, 3, null, .2);
    scatter(s, .1, .8, 1.9, .98, 9, 2, ['rstone', 'rstone3'], sd, 4); return {w: 2, h: 1, solids: s}; };
  // a holy well (2x2): a spring rising in a stone-kerbed basin under a little gabled hood with a niche for the saint, a
  // thorn beside it hung with rags for cures
  MODELS.fx_holywell = (v, sd) => { const s = [];
    for (let k = 0; k < 12; k++){ const a = k/12*TAU; blk(s, 1 + Math.cos(a)*.46, 1.2 + Math.sin(a)*.4, 0, a + Math.PI/2, .28, .14, 3 + J(sd, 1, k)*2, k % 4 ? 'rstone2' : 'moss'); }
    s.push(ell(1, 1.2, .2, .38, .32, 2.4, 'water', NLS));
    s.push(box(.6, .3, 0, .74, .82, 15, 'rstone'), box(1.26, .3, 0, 1.4, .82, 14, 'rstone'), box(.74, .3, 0, 1.26, .44, 15, 'rstone'), gable(.54, .26, 1.46, .86, 14, 22, 'y', 'slate'));
    s.push(ell(1, .46, 8, .12, .03, 4, 'black', NL), ell(1, .47, 6.4, .05, .02, 2, 'cream', NL), ell(.72, .55, 20, .1, .12, 2, 'moss', NL), ell(1.3, .6, 18, .1, .1, 2, 'moss', NL));
    s.push(rod([1.7, .5, 0], [1.66, .46, 20], 1.4, 'gnarl')); crown(s, 1.66, .5, 18, .3, 9, 'hedge', sd, 2, 5);
    const RG = ['red', 'cream', 'blue', 'ochre', 'green']; for (let k = 0; k < 7; k++){ const x = 1.42 + J(sd, 3, k)*.48, y = .3 + J(sd, 4, k)*.4, z = 16 + J(sd, 5, k)*7; s.push(box(x - .02, y - .01, z - 4, x + .02, y + .01, z, RG[k % 5], NL)); }
    return {w: 2, h: 2, solids: s}; };
  // a ruined well (1x1): a ring of dry stones round dark water, its windlass post leant over and the crossbar down
  MODELS.fx_ruinwell = (v, sd) => { const s = [ell(.5, .5, .2, .2, .2, .5, 'dwater', NLS)];
    for (let k = 0; k < 10; k++){ const a = k/10*TAU; const t = 5 + J(sd, 1, k)*6; blk(s, .5 + Math.cos(a)*.32, .5 + Math.sin(a)*.32, 0, a + Math.PI/2, .22, .12, t*.55, 'rstone2'); blk(s, .5 + Math.cos(a)*.32, .5 + Math.sin(a)*.32, t*.55, a + Math.PI/2 + .1, .2, .11, t*.45, k % 3 ? 'rstone2' : 'moss'); }
    s.push(rod([.12, .4, 0], [.2, .36, 16], 1.2, 'oak'), rod([.3, .86, .6], [.9, .72, .6], .8, 'oak', NL)); return {w: 1, h: 1, solids: s}; };
  // bee skeps (2x1): three straw hives on a plank stand on stones, each under its straw hackle against the rain
  MODELS.fx_skeps = (v, sd) => { const s = [];
    for (const x of [.25, 1, 1.75]) blk(s, x, .5, 0, 0, .2, .4, 5, 'rstone2');
    s.push(box(.12, .3, 5, 1.88, .7, 6.2, 'oak'));
    for (const [x, i] of [[.4, 0], [1, 1], [1.6, 2]]){ s.push(cone(x, .5, .2, .06, 6.2, 15, 'straw'), cone(x, .5, .23, .02, 11, 19, 'thatch', NL));
      for (const z of [7.8, 9.6, 11.4]) s.push(cone(x, .5, .2 - (z - 6.2)*.014 + .01, .2 - (z - 6.2)*.014, z, z + .4, 'rope', NL));
      s.push(ell(x, .68, 6.8, .04, .02, .7, 'black', NL)); }
    return {w: 2, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ fords and bridges */
  // a clapper bridge (3x1): great slabs laid pier to pier across a stream, their edges rough as they were split
  MODELS.fx_clapper = (v, sd) => { const s = []; streamY(s, .55, 2.45, 1, sd, 1);
    for (const [x, i] of [[.4, 0], [1.5, 1], [2.6, 2]]){ for (let c = 0; c < 3; c++) blk(s, x + (J(sd, 2, i*3 + c) - .5)*.05, .5, c*2.8, (J(sd, 3, i*3 + c) - .5)*.3, .36, .5 - c*.04, 2.9, 'rstone2'); }
    for (const [x0, i] of [[.45, 0], [1.55, 1]]){ chunk(s, x0 + .5, .5, 9.4, (J(sd, 4, i) - .5)*.06, (J(sd, 5, i) - .5)*.06, 1.18, .5, 2, 'stone');
      for (let k = 0; k < 4; k++) s.push(ell(x0 + .1 + k*.3, k % 2 ? .25 : .75, 9.3, .14, .05, 1.1, 'rstone2', NL)); }
    return {w: 3, h: 1, solids: s}; };
  // a broken footbridge (2x1): a plank bridge over a brook, one plank still across on its stone footings, the other down in
  // the water, a handrail post leant over and its rail sagging
  MODELS.fx_plankbridge = (v, sd) => { const s = []; streamY(s, .4, 1.6, 1, sd, 1);
    for (const x of [.25, 1.75]){ bed(s, x, .5, .2, .36, 4, 'rstone2', sd, x > 1 ? 3 : 2, 5); }
    chunk(s, 1, .45, 5, 0, .02, 1.6, .16, 1.4, 'newwood'); chunk(s, 1.05, .66, 1.2, .2, .35, 1.1, .15, 1.2, 'wood');
    s.push(rod([.22, .3, 3], [.22, .3, 15], .8, 'wood'), rod([1.78, .3, 3], [1.62, .36, 12], .8, 'wood'), rod([.22, .3, 14], [1.0, .32, 10], .5, 'wood', NL), rod([1.0, .32, 10], [1.64, .35, 11.6], .5, 'wood', NL));
    return {w: 2, h: 1, solids: s}; };
  // a ford's depth posts (2x1): two posts in the stream with their depths cut and banded, a guide rope slung between, a
  // gravel spit on the near side
  MODELS.fx_fordposts = (v, sd) => { const s = []; water(s, 0, 2, .45, .32, sd, 1);
    for (const x of [.45, 1.55]){ s.push(rod([x, .45, 0], [x, .45, 19], 1.2, 'oak'), sph(x, .45, 19.4, 1.1, 'oak', NL));
      for (const [z, m] of [[5, 'black'], [9, 'red'], [13, 'black']]) s.push(cyl(x, .45, 1.3/K, z, z + 1, m, NL)); }
    s.push(rod([.45, .45, 17], [1, .45, 13.6], .4, 'rope', NL), rod([1, .45, 13.6], [1.55, .45, 17], .4, 'rope', NL));
    scatter(s, .2, .8, 1.8, .98, 14, 1.2, ['rstone2', 'grey'], sd, 2); return {w: 2, h: 1, solids: s}; };
  // a gravel bar (3x1): a pebble spit mid-stream, water either side, a bleached branch lodged on it from the last flood
  MODELS.fx_gravelbar = (v, sd) => { const s = []; water(s, 0, 3, .14, .14, sd, 1); water(s, 0, 3, .88, .12, sd, 2);
    bed(s, 1.5, .52, 1.25, .26, 2.2, 'rstone2', sd, 3, 9); scatter(s, .2, .32, 2.8, .72, 34, 1.1, ['rstone2', 'grey', 'stone'], sd, 4, 1);
    log(s, [.6, .4, 2.6], [2.2, .62, 1.8], 1.6, 'grey'); for (let k = 0; k < 4; k++) s.push(rod([.9 + k*.35, .45 + k*.04, 2.4], [1.05 + k*.35, k % 2 ? .3 : .78, 4 + J(sd, 5, k)*3], .5, 'grey', NL));
    return {w: 3, h: 1, solids: s}; };
  // a ruined watermill (3x2): the mill's back wall standing ragged over its leat, the great wheel broken in the race, its
  // rim and paddles half gone, the sluice posts and a runner stone leant on the wall
  MODELS.fx_ruinmill = (v, sd) => { const s = []; water(s, 0, 3, 1.42, .3, sd, 1);
    dyke(s, .15, .5, 2.4, .5, 34, .36, 'rstone', sd, 2, null, .4); dyke(s, .2, .62, .2, 1.05, 14, .3, 'rstone', sd, 3, null, .3);
    s.push(box(.9, .44, 16, 1.2, .56, 17, 'stone', NL));
    const cx = 1.5, cy = 1.3, cz = 12, R = 11; s.push(rod([cx, .56, cz], [cx, 1.6, cz], 1.4, 'iron'), cyl(cx, cy, .14, cz - 1.6, cz + 1.6, 'oak'));
    hoop(s, cx, cy - .08, cz, R, 0, TAU, 14, .8, 'oak', k => k === 3 || k === 4 || k === 9); hoop(s, cx, cy + .08, cz, R, 0, TAU, 14, .8, 'oak', k => k >= 2 && k <= 5);
    for (let k = 0; k < 8; k++){ if (k === 2 || k === 5) continue; const a = k/8*TAU; s.push(rod([cx, cy, cz], [cx + Math.cos(a)*R/K, cy, cz + Math.sin(a)*R], .7, 'oak', NL)); }
    for (let k = 0; k < 14; k++){ if (k === 3 || k === 4 || k === 9 || k === 10) continue; const a = k/14*TAU; chunk(s, cx + Math.cos(a)*R/K, cy, cz + Math.sin(a)*R, 0, 0, .05, .22, 2.6, 'wood'); }
    for (const x of [2.55, 2.85]) s.push(rod([x, 1.15, 0], [x, 1.15, 15], 1, 'oak'));
    s.push(box(2.55, 1.12, 4, 2.85, 1.18, 9, 'wood', NL), rod([2.2, .78, 7], [2.24, .9, 6.4], 7, 'stone'));
    return {w: 3, h: 2, solids: s}; };

  /* ------------------------------------------------------------------ the fen: cuttings, pools, carr */
  // a flooded peat cutting (3x2): the old diggings gone to dark water in ragged pools, the baulks of peat left between,
  // the last cut face stepped at the back, cotton grass nodding on the baulks
  MODELS.fx_peatflood = (v, sd) => { const s = [];
    for (const [x, y, rx, ry] of [[.7, 1.2, .5, .5], [1.75, 1.3, .55, .45], [2.5, .9, .35, .5]]) for (let k = 0; k < 3; k++) s.push(ell(x + (J(sd, 1, k + x*10) - .5)*.2, y + (J(sd, 2, k + x*10) - .5)*.2, .1, rx*(.7 + J(sd, 3, k)*.3), ry*(.7 + J(sd, 4, k)*.3), .5, 'dwater', NLS));
    for (let k = 0; k < 9; k++){ const x = .2 + k*.32 + (J(sd, 10, k) - .5)*.1, y = .28 + (J(sd, 11, k) - .5)*.16, h = 4 + J(sd, 5, k)*6, slump = J(sd, 12, k) < .25; if (J(sd, 13, k) < .12) continue;
      s.push(slab(x, y, -1, .14 + J(sd, 14, k)*.08, .16 + J(sd, 15, k)*.08, h, (J(sd, 6, k) - .5)*.6, slump ? .35 : .05, Math.PI/2, 'peat'), ell(x, y - .02, h - .8, .2, .2, 1.4 + J(sd, 16, k), 'olive', NL)); }
    for (const [x, y] of [[1.22, 1.1], [2.15, 1.5], [1.4, 1.75]]){ s.push(ell(x, y, .4, .12, .3, 3, 'peat'), ell(x, y, 2.8, .1, .26, 1, 'olive', NL)); }
    for (let k = 0; k < 16; k++){ const x = .2 + J(sd, 7, k)*2.6, y = .55 + J(sd, 8, k)*.2; s.push(rod([x, y, 3], [x + .02, y, 7 + J(sd, 9, k)*2], .2, 'olive', NL), sph(x + .02, y, 7.4 + J(sd, 9, k)*2, .8, 'cream', NLS)); }
    return {w: 3, h: 2, solids: s}; };
  // a bog pool (2x2): a dark eye of water, its rim of sphagnum in rust and ochre lumps, bogbean on it, a dead birch stick
  MODELS.fx_bogpool = (v, sd) => { const s = [ell(1, 1, .1, .5, .44, .5, 'dwater', NLS)];
    for (let k = 0; k < 20; k++){ const a = (k + J(sd, 1, k)*.9)/20*TAU, r = .56 + J(sd, 2, k)*.3, sz = .08 + J(sd, 3, k)*.16; s.push(ell(1 + Math.cos(a)*r, 1 + Math.sin(a)*r*.88, .4, sz, sz*.9, .8 + J(sd, 4, k)*2.4, k % 4 === 1 ? 'moss' : k % 4 === 3 ? 'olive' : 'fx_sphag', NL)); }
    for (let k = 0; k < 6; k++) s.push(ell(.8 + J(sd, 5, k)*.4, .8 + J(sd, 6, k)*.4, .5, .05, .04, .2, 'leaf', NLS));
    s.push(rod([.4, .5, 0], [.5, .42, 16], .8, 'birch'), rod([.48, .44, 11], [.32, .36, 14], .4, 'birch', NL)); jag(s, .5, .42, .04, 16, 3, 2, 'birch', sd, 7);
    return {w: 2, h: 2, solids: s}; };
  // cotton grass (2x1): a wet hollow white with its nodding heads
  MODELS.fx_cottongrass = (v, sd) => { const s = []; bed(s, 1, .5, .82, .36, 2.4, 'olive', sd, 1, 8);
    for (let k = 0; k < 36; k++){ const x = .25 + J(sd, 2, k)*1.5, y = .2 + J(sd, 3, k)*.6, h = 6 + J(sd, 4, k)*2.4, dx = (J(sd, 5, k) - .5)*.08; s.push(rod([x, y, 1.6], [x + dx, y, h], .2, 'olive', NL), sph(x + dx, y, h + .4, .9, 'cream', NLS)); }
    return {w: 2, h: 1, solids: s}; };
  // alder carr (2x2): alders standing on their stilted root stools in black water
  MODELS.fx_aldercarr = (v, sd) => { const s = [ell(1, 1, .1, .86, .82, .5, 'dwater', NLS)];
    [[.55, .5, 40], [1.45, .7, 46], [.85, 1.4, 34]].forEach(([x, y, h], i) => {
      for (let k = 0; k < 7; k++){ const a = k/7*TAU + J(sd, i, k)*.5, m = [x + Math.cos(a)*.18, y + Math.sin(a)*.16, 4 + J(sd, i + 3, k)*2]; s.push(rod([x, y, 7], m, 1.1, 'gnarl', NL), rod(m, [x + Math.cos(a)*.3, y + Math.sin(a)*.27, 0], .9, 'gnarl', NL)); }
      s.push(cone(x, y, .12, .08, 5, h, 'bark')); for (let k = 0; k < 3; k++){ const a = k*2.1 + J(sd, i + 6, k); s.push(rod([x, y, h*.6], [x + Math.cos(a)*.25, y + Math.sin(a)*.22, h*.85], .6, 'bark', NL)); }
      crown(s, x, y, h - 8, .3, 14, 'yew', sd, i + 9, 5); });
    return {w: 2, h: 2, solids: s}; };
  // a sunk punt (2x1): a fowler's flat-bottomed punt half under in the reeds, water in it to the thwart, its pole stuck up
  MODELS.fx_sunkpunt = (v, sd) => { const s = [ell(1, .5, .1, .9, .4, .5, 'dwater', NLS)], tilt = .06;
    chunk(s, 1, .5, .8, 0, 0, 1.6, .4, 1.4, 'wood'); for (const y of [.3, .7]) s.push(obox([1, y, 2.2], [Math.cos(tilt), 0, Math.sin(tilt)], [0, 1, 0], [-Math.sin(tilt), 0, Math.cos(tilt)], .82*K, .02*K, 1.8, 'wood'));
    s.push(box(.18, .3, .6, .24, .7, 3.4, 'wood'), box(1.76, .3, .6, 1.82, .7, 4.4, 'wood'), box(.9, .3, 2.6, 1, .7, 3.2, 'wood', NL), ell(.8, .5, 1.6, .5, .16, .5, 'dwater', NLS));
    s.push(rod([1.5, .5, 0], [1.62, .42, 26], .7, 'wood'));
    for (let k = 0; k < 22; k++){ const x = J(sd, 1, k)*2, y = J(sd, 2, k) < .5 ? .05 + J(sd, 3, k)*.15 : .82 + J(sd, 3, k)*.15; s.push(rod([x, y, 0], [x + (J(sd, 4, k) - .5)*.1, y, 10 + J(sd, 5, k)*8], .3, k % 4 ? 'olive' : 'straw', NL)); }
    return {w: 2, h: 1, solids: s}; };
  // bog pine stumps (2x2): the stumps of a forest drowned in the bog and bared by the cutters, black, their roots splayed
  MODELS.fx_bogstumps = (v, sd) => { const s = []; bed(s, 1, 1, .86, .8, 2, 'peat', sd, 1, 9);
    [[.5, .55, 9], [1.4, .5, 6], [1.2, 1.35, 8], [.5, 1.4, 4]].forEach(([x, y, h], i) => { s.push(cone(x, y, .17, .12, 0, h, 'fx_bogwood')); jag(s, x, y, .12, h, 5, 3, 'fx_bogwood', sd, 2 + i);
      for (let k = 0; k < 6; k++){ const a = k/6*TAU + J(sd, 6 + i, k)*.5; s.push(rod([x, y, 2], [x + Math.cos(a)*(.3 + J(sd, 10 + i, k)*.12), y + Math.sin(a)*(.26 + J(sd, 14 + i, k)*.1), .4], 1, 'fx_bogwood', NL)); } });
    return {w: 2, h: 2, solids: s}; };

  /* ------------------------------------------------------------------ the north: drifts, avalanche, ice and stone */
  // firs drifted under (2x2): a deep drift with two young firs buried to their crowns, snow on each tier
  MODELS.fx_snowpines = (v, sd) => { const s = []; bed(s, 1, 1, .82, .76, 12, 'snow', sd, 1, 10);
    for (const [x, y, z0, i] of [[.7, .7, 8, 0], [1.35, 1.2, 6, 1]]){ for (let t = 0; t < 3; t++){ const z = z0 + t*5, r = .3 - t*.08; s.push(cone(x, y, r, .02, z, z + 7, 'pine'), cone(x + .02, y, r*.7, .01, z + 1.8, z + 6, 'snow', NL)); }
      for (let k = 0; k < 4; k++){ const a = k*1.6 + J(sd, 2 + i, k); s.push(ell(x + Math.cos(a)*.24, y + Math.sin(a)*.2, z0 + 1, .1, .08, 2, 'snow', NL)); } }
    return {w: 2, h: 2, solids: s}; };
  // avalanche debris (3x2): the slide's tongue of tumbled snow blocks, trees snapped and carried in it, rocks and ice
  MODELS.fx_avalanche = (v, sd) => { const s = []; bed(s, 1.5, 1, 1.32, .8, 6, 'snow', sd, 1, 11);
    for (let k = 0; k < 12; k++){ const x = .3 + J(sd, 2, k)*2.4, y = .3 + J(sd, 3, k)*1.4, sz = .18 + J(sd, 4, k)*.2; chunk(s, x, y, 4 + J(sd, 5, k)*8, J(sd, 6, k)*TAU, (J(sd, 7, k) - .5)*1, sz*1.2, sz, sz*K*.8, k % 5 ? 'snow' : 'ice'); }
    for (let k = 0; k < 3; k++){ const p = [.4 + k*.8, .4 + J(sd, 8, k)*.6, 6 + k*2], q = [p[0] + .7, p[1] + .5, 3 + J(sd, 9, k)*8]; log(s, p, q, 2, 'bark', false); splinters(s, p, [-.7, -.4], 2, sd, 10 + k, 4); }
    rock(s, 2.4, .5, .22, .2, 10, 'stone', sd, 13); rock(s, .6, 1.5, .18, .14, 7, 'stone', sd, 14); return {w: 3, h: 2, solids: s}; };
  // a frozen pond (2x2): ice with its cracks, a fishing hole chipped through it and a stick for the line, reed stubs and
  // drifted snow round the rim
  MODELS.fx_icepond = (v, sd) => { const s = [ell(1, 1, .1, .7, .62, .5, 'ice', NLS)];
    for (let k = 0; k < 14; k++){ const a = (k + J(sd, 1, k)*.6)/14*TAU; s.push(ell(1 + Math.cos(a)*.8, 1 + Math.sin(a)*.72, .5, .2 + J(sd, 2, k)*.08, .16, 1.6 + J(sd, 3, k)*2.4, 'snow', NL)); }
    for (let k = 0; k < 5; k++){ const a = J(sd, 4, k)*TAU; s.push(rod([1, 1, .62], [1 + Math.cos(a)*.6, 1 + Math.sin(a)*.5, .62], .18, 'dwater', NLS)); }
    s.push(ell(1.25, 1.2, .4, .08, .07, .3, 'dwater', NLS)); for (let k = 0; k < 5; k++) s.push(ell(1.25 + Math.cos(k*1.3)*.1, 1.2 + Math.sin(k*1.3)*.09, .7, .04, .03, .5, 'ice', NL));
    s.push(rod([1.45, 1.4, 0], [1.3, 1.26, 6], .4, 'wood', NL), rod([1.3, 1.26, 6], [1.26, 1.21, .5], .1, 'rope', NL));
    for (let k = 0; k < 10; k++){ const a = Math.PI + J(sd, 5, k)*1.4; s.push(rod([1 + Math.cos(a)*.66, 1 + Math.sin(a)*.58, 0], [1 + Math.cos(a)*.66, 1 + Math.sin(a)*.58, 3 + J(sd, 6, k)*4], .25, 'straw', NL)); }
    return {w: 2, h: 2, solids: s}; };
  // a hunter's snow hole (2x1): a drift dug out for the night, its low mouth toward the front, skis stood up in the snow
  MODELS.fx_snowhole = (v, sd) => { const s = []; bed(s, .85, .42, .72, .36, 13, 'snow', sd, 1, 9);
    s.push(ell(.85, .8, 3, .16, .05, 4, 'black', NL), ell(.85, .82, 7.4, .22, .06, 1.4, 'snow', NL), ell(.85, .92, .2, .24, .1, .8, 'snow', NLS));
    for (const [x, a] of [[1.6, .04], [1.72, -.03]]) chunk(s, x, .5, 11, a, .06, .04, .12, 24, 'wood');
    s.push(rod([1.85, .62, 0], [1.9, .58, 18], .4, 'wood', NL), cyl(1.85, .62, .05, 3, 3.4, 'leather', NL)); return {w: 2, h: 1, solids: s}; };
  // talus (3x2): the great angular blocks fallen from a cliff, piled steepest at the back, lichen on the oldest
  MODELS.fx_talus = (v, sd) => { const s = [];
    for (let k = 0; k < 24; k++){ const y = J(sd, 1, k)*1.7 + .15, x = .2 + J(sd, 2, k)*2.6, back = 1 - y/2, sz = .18 + J(sd, 3, k)*.22*(.6 + back);
      chunk(s, x, y, sz*K*.4 + back*J(sd, 4, k)*18, J(sd, 5, k)*TAU, (J(sd, 6, k) - .5)*.8, sz*1.3, sz, sz*K*.9, k % 4 ? 'stone' : k % 8 ? 'crag' : 'fx_lichen'); }
    scatter(s, .1, .8, 2.9, 1.9, 14, 1.6, ['stone', 'rstone2'], sd, 7); return {w: 3, h: 2, solids: s}; };
  // a whaleback (2x1): bedrock the ice smoothed into a long back, scored along its length, its lee end plucked into steps
  MODELS.fx_whaleback = (v, sd) => { const s = [ell(.95, .5, 0, .85, .38, 12, 'stone'), ell(.55, .42, 0, .45, .3, 9, 'stone', NL), ell(1.25, .58, 0, .45, .28, 10, 'stone', NL)];
    for (let k = 0; k < 5; k++) chunk(s, 1.55 + k*.08, .38 + J(sd, 1, k)*.24, 10 - k*2, .4*(J(sd, 2, k) - .5), .15 + J(sd, 6, k)*.2, .18, .34, 4 + J(sd, 7, k)*3, 'crag');
    scatter(s, 1.7, .2, 1.98, .8, 6, 1.6, 'crag', sd, 8);
    for (let k = 0; k < 6; k++){ const y = .38 + k*.05, f = x => 12*Math.sqrt(Math.max(0, 1 - ((x - .95)/.85)**2 - ((y - .5)/.38)**2)) + .2; s.push(rod([.5, y, f(.5)], [1.2, y, f(1.2)], .18, 'dark', NL)); }
    for (let k = 0; k < 4; k++) s.push(ell(.5 + J(sd, 3, k)*.9, .32 + J(sd, 4, k)*.36, 9 + J(sd, 5, k)*2, .1, .08, 2, 'fx_lichen', NL));
    return {w: 2, h: 1, solids: s}; };
  // a moraine (3x1): a ridge of grit and mixed boulders the ice dropped
  MODELS.fx_moraine = (v, sd) => { const s = []; bed(s, 1.5, .5, 1.32, .36, 7, 'spoil', sd, 1, 11);
    [[.4, .45, .2, 10], [.95, .55, .26, 15], [1.6, .4, .18, 9], [2.1, .55, .24, 13], [2.65, .48, .16, 8]].forEach(([x, y, r, h], k) => rock(s, x, y, r, r*.8, h, k % 2 ? 'stone' : 'crag', sd, 2 + k, 'fx_lichen'));
    scatter(s, .1, .1, 2.9, .9, 20, 1.4, ['stone', 'rstone2', 'grey'], sd, 9); return {w: 3, h: 1, solids: s}; };
  // a pass shrine (2x1): a cairn on the saddle with two poles and their banners, a line of prayer flags run out to a peg,
  // a horned skull on the stones and the offerings of who came over
  MODELS.fx_passshrine = (v, sd) => { const s = []; bed(s, .55, .5, .42, .36, 9, 'rstone2', sd, 1, 8); rock(s, .55, .5, .2, .18, 11, 'rstone2', sd, 2);
    s.push(rod([.45, .42, 6], [.42, .4, 34], .7, 'wood'), rod([.7, .55, 6], [.74, .56, 29], .7, 'wood'));
    chunk(s, .52, .4, 28, 0, 0, .18, .02, 9, v & 1 ? 'blue' : 'red'); chunk(s, .81, .56, 24, 0, 0, .16, .02, 8, 'cream');
    const F = ['red', 'blue', 'cream', 'green', 'ochre']; for (let k = 0; k < 9; k++){ const t = (k + .5)/9, x = .45 + (1.85 - .45)*t, z = 33 - 27*t - Math.sin(Math.PI*t)*5; s.push(box(x - .04, .5 - .01, z - 2.6, x + .04, .5 + .01, z, F[k % 5], NL)); }
    s.push(rod([.45, .45, 33], [1.85, .5, 3], .15, 'rope', NL)); stake(s, 1.85, .5, 0, 3, .5, 'wood');
    s.push(ell(.6, .66, 9.6, .07, .06, 1.6, 'bone', NL), rod([.56, .66, 10.6], [.44, .7, 13], .5, 'horn', NL), rod([.64, .66, 10.6], [.76, .7, 13], .5, 'horn', NL));
    return {w: 2, h: 1, solids: s}; };
  // a marmot colony (2x1): the burrows' mound of earth and grey stones, its holes toward the front, the sentinel's flat rock
  MODELS.fx_marmots = (v, sd) => { const s = []; bed(s, 1, .5, .82, .36, 5, 'earth', sd, 1, 9);
    for (let k = 0; k < 3; k++){ const x = .45 + k*.5; s.push(ell(x, .78, 2, .08, .04, 2, 'black', NL), ell(x, .9, .2, .14, .08, .8, 'spoil', NLS)); }
    rock(s, 1.5, .3, .26, .18, 9, 'stone', sd, 2, 'fx_lichen'); scatter(s, .2, .2, 1.8, .8, 12, 1.6, ['stone', 'rstone2'], sd, 3, 1);
    for (let k = 0; k < 5; k++) tuft(s, .2 + J(sd, 4, k)*1.6, .15 + J(sd, 5, k)*.7, 0, 1.5);
    { const p = E(), dn = p.k ? 1.6 : 0, lx = .04*(p.look || 0), m = v & 1 ? 'hide' : 'fur';      // the sentinel up on the mound by a hole: standing watch, looking about, dropping low; now and then a second one peeks from a hole
      s.push(ell(1.18, .7, 4.4 - dn*.5, .06, .05, 2.6 - dn*.5, m, NL), sph(1.18 + lx, .7, 7.6 - dn, .7, m, NL), sph(1.18 + lx*1.4, .74, 7.4 - dn, .28, 'hide', NLS));
      if (p.ear || p.stamp) s.push(sph(.45, .8, 2.3, .7, m, NL), sph(.45, .84, 2.1, .25, 'hide', NLS)); }
    return {w: 2, h: 1, solids: s}; };
  // a tarn (2x2): a little mountain pool ringed with boulders and moss, a rock standing up out of it
  MODELS.fx_tarn = (v, sd) => { const s = [ell(1, 1, .1, .62, .56, .5, 'water', NLS), ell(1.05, 1.05, .2, .36, .32, .5, 'dwater', NLS)];
    for (let k = 0; k < 8; k++){ const a = k/8*TAU + J(sd, 1, k)*.4, r = .7 + J(sd, 2, k)*.1; rock(s, 1 + Math.cos(a)*r, 1 + Math.sin(a)*r*.92, .17 + J(sd, 3, k)*.1, .14 + J(sd, 4, k)*.08, 3 + J(sd, 5, k)*4, 'stone', sd, 6 + k, k % 2 ? 'moss' : null); }
    rock(s, .82, .9, .18, .14, 6, 'stone', sd, 20); return {w: 2, h: 2, solids: s}; };
  // an iced ledge (2x1): a rock ledge overhanging, a row of icicles hung off its lip, glazed and drifted on top
  MODELS.fx_iceledge = (v, sd) => { const s = []; rock(s, .6, .24, .5, .2, 14, 'crag', sd, 1); rock(s, 1.4, .26, .5, .2, 16, 'crag', sd, 2);
    for (let k = 0; k < 4; k++) chunk(s, .3 + k*.45, .42, 12 + J(sd, 3, k)*2, (J(sd, 4, k) - .5)*.2, (J(sd, 5, k) - .5)*.2, .5, .36, 3, 'crag');
    for (let k = 0; k < 14; k++){ const x = .15 + k*.12 + (J(sd, 6, k) - .5)*.04, L = 3 + J(sd, 7, k)*7; s.push(cone(x, .58, .004, .03, 10.6 - L, 10.8, 'ice', NL)); }
    for (let k = 0; k < 6; k++) s.push(ell(.2 + k*.32, .4, 15 + J(sd, 9, k)*2, .18, .12, 2.4, k % 2 ? 'snow' : 'ice', NL));
    return {w: 2, h: 1, solids: s}; };
  // a drifted wall (3x1): a field wall half buried by a drift, the wind's crest ragged along its top, its stones out at one end
  MODELS.fx_driftwall = (v, sd) => { const s = []; dyke(s, .15, .45, 2.85, .45, 11, .22, 'rstone2', sd, 1, null, .7);
    bed(s, 1.75, .55, 1.15, .4, 13, 'snow', sd, 2, 10); for (let k = 0; k < 6; k++) s.push(ell(1 + k*.3, .48, 12 + J(sd, 3, k)*3, .16, .1, 2, 'snow', NL));
    s.push(ell(.4, .45, 11.2, .24, .12, 1.4, 'snow', NL)); return {w: 3, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the ash country */
  // obsidian (2x1): a ridge where a flow cooled to glass, black shards standing on edge, their splinters about
  MODELS.fx_obsidian = (v, sd) => { const s = [ell(1, .5, 0, .86, .36, 3, 'ash')];
    for (let k = 0; k < 9; k++){ const x = .25 + k*.18 + (J(sd, 1, k) - .5)*.08, h = 6 + J(sd, 2, k)*10; chunk(s, x, .5 + (J(sd, 3, k) - .5)*.3, h/2, J(sd, 4, k)*TAU, (J(sd, 5, k) - .5)*.5, .2 + J(sd, 6, k)*.12, .06, h, 'fx_obsid'); }
    scatter(s, .1, .1, 1.9, .9, 18, .8, 'fx_obsid', sd, 7); return {w: 2, h: 1, solids: s}; };
  // basalt columns (2x2): a cluster of six-sided columns at their own heights, their tops broken, toppled lengths before them
  MODELS.fx_basalt = (v, sd) => { const s = [];
    for (let k = 0; k < 13; k++){ const row = Math.floor(k/4), col = k % 4, x = .35 + col*.36 + (row % 2)*.18, y = .3 + row*.3, h = (30 - row*6)*(.55 + J(sd, 1, k)*.45);
      s.push(prismN(x, y, .17, 0, h, k % 3 ? 'basalt' : 'rbasalt', 6)); if (J(sd, 2, k) < .6) chunk(s, x + (J(sd, 3, k) - .5)*.06, y, h + .8, J(sd, 4, k)*TAU, (J(sd, 5, k) - .5)*.5, .2, .16, 2, 'basalt'); }
    for (let k = 0; k < 3; k++){ const x = .4 + k*.5, y = 1.55 + J(sd, 6, k)*.25; chunk(s, x, y, 3, (J(sd, 7, k) - .5)*.6, 0, .55, .28, 5.6, 'basalt'); }
    scatter(s, .1, 1.3, 1.9, 1.95, 10, 1.4, ['basalt', 'ash'], sd, 8); return {w: 2, h: 2, solids: s}; };
  // a charred snag (1x1): a tree the flow burnt where it stood, leaning, its stubs black, ash drifted round its foot
  MODELS.fx_charsnag = (v, sd) => { const s = []; bed(s, .5, .55, .36, .32, 2.4, 'ash', sd, 1, 7);
    s.push(rod([.5, .5, 0], [.62, .38, 33], 2.6, 'char'), ell(.5, .5, 1, .16, .14, 2, 'char', NL)); jag(s, .62, .38, .1, 33, 4, 3, 'char', sd, 2);
    for (let k = 0; k < 3; k++){ const t = .4 + k*.18, p = [.5 + .12*t, .5 - .12*t, 33*t], a = k*2.2 + J(sd, 3, k); s.push(rod(p, [p[0] + Math.cos(a)*.34, p[1] + Math.sin(a)*.26, p[2] + 8], 1, 'char', NL)); }
    s.push(rod([.6, .4, 28], [.46, .3, 38], 1.4, 'char', NL)); jag(s, .46, .3, .05, 38, 3, 2, 'char', sd, 4);
    return {w: 1, h: 1, solids: s}; };
  // a sulphur vent (2x1): a yellow crust heaped round a breathing hole, its crystals pricking up, the ground stained round it
  MODELS.fx_sulfur = (v, sd) => { const s = [ell(1, .5, .1, .82, .4, .5, 'ochre', NLS)];
    for (let k = 0; k < 10; k++){ const a = (k + J(sd, 1, k)*.6)/10*TAU; s.push(ell(1 + Math.cos(a)*.3, .5 + Math.sin(a)*.2, .5, .16 + J(sd, 2, k)*.08, .12, 2 + J(sd, 3, k)*2.4, 'fx_sulfur', NL)); }
    s.push(ell(1, .5, 1.4, .1, .07, 1.2, 'black', NL)); for (let k = 0; k < 9; k++){ const a = J(sd, 4, k)*TAU, r = .2 + J(sd, 5, k)*.2; s.push(cone(1 + Math.cos(a)*r, .5 + Math.sin(a)*r*.6, .02, .002, 2, 4 + J(sd, 6, k)*2, 'fx_sulfur', NL)); }
    rock(s, 1.65, .4, .12, .1, 4, 'basalt', sd, 7, 'fx_sulfur'); return {w: 2, h: 1, solids: s}; };
  // an ash-buried fence (3x1): grey ash dunes over a field, the fence posts standing out at angles, a rail and a cart wheel's
  // rim half under
  MODELS.fx_ashposts = (v, sd) => { const s = []; bed(s, 1.5, .5, 1.34, .36, 7, 'ash', sd, 1, 11);
    for (let k = 0; k < 5; k++){ const x = .3 + k*.6, h = 9 + J(sd, 2, k)*5; s.push(rod([x, .45, 2], [x + (J(sd, 3, k) - .5)*.2, .45 + (J(sd, 4, k) - .5)*.1, h], 1, 'grey')); jag(s, x, .45, .05, h, 3, 1.4, 'grey', sd, 5 + k); }
    s.push(rod([.3, .45, 9], [.9, .46, 7.6], .6, 'grey', NL)); hoopY(s, 2.2, .65, 1.5, 8, .2, Math.PI - .2, 7, .6, 'iron'); return {w: 3, h: 1, solids: s}; };
  // a lava bomb (1x1): a twisted spindle of rock flung out of the mountain, sat in the ring of ash it threw up landing
  MODELS.fx_lavabomb = (v, sd) => { const s = [];
    for (let k = 0; k < 10; k++){ const a = (k + J(sd, 1, k)*.5)/10*TAU; s.push(ell(.5 + Math.cos(a)*.38, .5 + Math.sin(a)*.36, .4, .12, .1, 1.6 + J(sd, 2, k)*1.2, 'ash', NL)); }
    s.push(ell(.5, .5, 5.4, .24, .19, 5.6, 'fx_lava'), ell(.3, .58, 4.6, .1, .06, 2.4, 'fx_lava', NL), ell(.72, .42, 6.4, .1, .06, 2.4, 'fx_lava', NL), ell(.55, .5, 9.4, .12, .1, 2, 'fx_lava', NL));
    for (let k = 0; k < 4; k++){ const a = k*1.5 + J(sd, 3, k); s.push(rod([.5 + Math.cos(a)*.18, .5 + Math.sin(a)*.14, 3 + k], [.5 + Math.cos(a + .6)*.2, .5 + Math.sin(a + .6)*.16, 6 + k], .22, 'black', NL)); }
    return {w: 1, h: 1, solids: s}; };
  // a cinder cone (2x2): a little heap of scoria thrown up by a vent, its crater at the top rimmed with darker lumps
  MODELS.fx_cinderhill = (v, sd) => { const s = [ell(1, 1, 0, .86, .8, 7, 'rbasalt'), ell(1, 1, 4, .58, .52, 9.6, 'rbasalt', NL)];
    for (let k = 0; k < 10; k++){ const a = (k + J(sd, 1, k)*.6)/10*TAU; s.push(ell(1 + Math.cos(a)*.66, 1 + Math.sin(a)*.6, 2, .22, .2, 3 + J(sd, 2, k)*3, 'rbasalt', NL)); }
    s.push(ell(1, 1, 13.4, .3, .26, .6, 'black', NL)); for (let k = 0; k < 9; k++){ const a = k/9*TAU; s.push(ell(1 + Math.cos(a)*.34, 1 + Math.sin(a)*.3, 12.4 + J(sd, 3, k)*1.4, .1, .08, 2 + J(sd, 4, k)*1.6, 'basalt', NL)); }
    scatter(s, .1, 1.5, 1.9, 1.95, 12, 1.2, ['slag', 'basalt'], sd, 5); return {w: 2, h: 2, solids: s}; };
  // a fissure (3x1): a crack in the ground, its lips heaved up ragged, the heat showing red down in it
  MODELS.fx_fissure = (v, sd) => { const s = []; bed(s, 1.5, .14, 1.34, .14, 2, 'ash', sd, 1, 8); bed(s, 1.5, .86, 1.34, .14, 2, 'ash', sd, 11, 8);
    s.push(ell(1.5, .5, 1.2, 1.2, .14, 1.4, 'fx_glow', {noLine: true, noShadow: true, glow: 1}), ell(1.3, .5, 1.4, .5, .09, 1.6, 'fx_glow', {noLine: true, noShadow: true, glow: 1}));
    for (let k = 0; k < 10; k++){ const x = .25 + k*.28, w = .05 + J(sd, 2, k)*.03; for (const sg of [-1, 1]) chunk(s, x, .5 + sg*(.2 + w), 2 + J(sd, 3, k*2 + sg)*2, (J(sd, 4, k*2 + sg) - .5)*.3, sg*(.3 + J(sd, 5, k)*.3), .3, .14, 3.4 + J(sd, 6, k*2 + sg)*2.4, k % 3 ? 'basalt' : 'rbasalt'); }
    return {w: 3, h: 1, solids: s}; };

  /* ------------------------------------------------------------------ the shore */
  // a rock pool (2x2): a shelf of shore rock round a pool, weed in it, limpets on the rock, a crab in the shallows
  MODELS.fx_rockpool = (v, sd) => { const s = [ell(1, 1, .1, .5, .42, .5, 'water', NLS), ell(1, 1.02, .2, .3, .24, .5, 'dwater', NLS)];
    for (let k = 0; k < 12; k++){ const a = (k + J(sd, 1, k)*.5)/12*TAU, r = .62 + J(sd, 2, k)*.16; s.push(ell(1 + Math.cos(a)*r, 1 + Math.sin(a)*r*.9, 1, .22 + J(sd, 3, k)*.1, .18, 2.4 + J(sd, 4, k)*3, 'searock', NL)); }
    for (let k = 0; k < 6; k++) s.push(ell(.8 + J(sd, 5, k)*.4, .8 + J(sd, 6, k)*.4, .7, .06, .04, .8, 'olive', NL));
    for (let k = 0; k < 12; k++){ const a = J(sd, 7, k)*TAU, r = .66 + J(sd, 8, k)*.14; s.push(cone(1 + Math.cos(a)*r, 1 + Math.sin(a)*r*.9, .025, .004, 3.6 + J(sd, 9, k)*2, 4.6 + J(sd, 9, k)*2, 'pale', NL)); }
    s.push(ell(1.25, 1.2, .9, .05, .04, .6, 'red', NL)); return {w: 2, h: 2, solids: s}; };
  // tide stakes (3x1): the black stumps of an old fish weir in the sand, two lines run together to its trap, wattle rotting
  // between them and weed hung on them
  MODELS.fx_tidestakes = (v, sd) => { const s = [ell(1.5, .5, .1, 1.4, .42, .5, 'fx_sand', NLS)];
    for (let k = 0; k < 14; k++){ const side = k % 2 ? 1 : -1, t = Math.floor(k/2)/6, x = .2 + t*2.4, y = .5 + side*.34*(1 - t), h = 4 + J(sd, 1, k)*6;
      stake(s, x, y, 0, h, 1, 'fx_bogwood', (J(sd, 2, k) - .5)*.08, 0, J(sd, 3, k) < .6); if (k % 3 === 0) s.push(ell(x, y, h*.6, .05, .04, 1.2, 'olive', NL)); }
    for (let k = 0; k < 4; k++){ const t0 = k/6, t1 = (k + 1)/6; for (const sg of [-1, 1]) s.push(rod([.2 + t0*2.4, .5 + sg*.34*(1 - t0), 2.4], [.2 + t1*2.4, .5 + sg*.34*(1 - t1), 2.6], .6, 'osier', NL)); }
    return {w: 3, h: 1, solids: s}; };
  // creels (2x1): lobster creels stacked on the shingle, their bows and netting, a coil of rope and the cork floats
  MODELS.fx_creels = (v, sd) => { const s = []; scatter(s, .05, .05, 1.95, .95, 22, 1.2, ['rstone2', 'grey'], sd, 1);
    const creel = (x, y, z) => { s.push(box(x - .3, y - .2, z, x + .3, y + .2, z + .8, 'wood')); for (const dx of [-.26, 0, .26]) hoopY(s, x + dx, y, z + .8, .2*K, 0, Math.PI, 6, .5, 'wood');
      for (const a of [.4, .9, 1.4, 1.75, 2.25, 2.75]) s.push(rod([x - .26, y + Math.cos(a)*.2, z + .8 + Math.sin(a)*.2*K], [x + .26, y + Math.cos(a)*.2, z + .8 + Math.sin(a)*.2*K], .3, 'rope', NL)); };
    creel(.4, .32, 0); creel(1.06, .36, 0); creel(.72, .34, 4.8);
    s.push(cyl(1.55, .65, .18, 0, 1.4, 'rope'), cyl(1.55, .65, .06, 1.2, 1.6, 'black', NL)); for (let k = 0; k < 3; k++) s.push(sph(1.5 + k*.12, .88, 1.4, 1.4, k % 2 ? 'cream' : 'red', NL));
    return {w: 2, h: 1, solids: s}; };
  // a boat noost (3x1): a hollow dug in the shingle and walled in dry stone on three sides, a small boat turned keel up in
  // it for the winter, weighted down with stones on ropes
  MODELS.fx_noost = (v, sd) => { const s = []; bed(s, 1.5, .4, 1.36, .4, 4, 'rstone2', sd, 1, 10);
    dyke(s, .2, .16, 2.8, .16, 9, .18, 'rstone2', sd, 2, null, .6); dyke(s, .16, .22, .16, .8, 7, .18, 'rstone2', sd, 3, null, .5); dyke(s, 2.84, .22, 2.84, .8, 7, .18, 'rstone2', sd, 4, null, .5);
    s.push(ell(1.5, .55, 0, 1.12, .3, 6.4, 'wood'), rod([.42, .55, 6], [2.58, .55, 6], .8, 'oak', NL));
    for (const z of [2.4, 4.6]) s.push(rod([.5, .55 - .3*Math.sqrt(1 - (z/6.4)**2)*.96, z], [2.5, .55 - .3*Math.sqrt(1 - (z/6.4)**2)*.96, z], .2, 'dark', NL));
    for (const x of [1, 2]) s.push(rod([x, .55, 6.4], [x, .9, .5], .2, 'rope', NL), sph(x, .92, .6, 1.4, 'rstone2', NL));
    return {w: 3, h: 1, solids: s}; };
  // mussel rocks (2x1): shore rocks crusted at their feet with mussel beds, barnacles white on their backs, weed strands
  MODELS.fx_mussels = (v, sd) => { const s = [];
    rock(s, .5, .45, .3, .24, 7, 'searock', sd, 1); rock(s, 1.3, .5, .36, .26, 9, 'searock', sd, 2); rock(s, 1.75, .3, .16, .14, 5, 'searock', sd, 3);
    for (let k = 0; k < 46; k++){ const a = J(sd, 4, k)*TAU, c = k % 2 ? [.5, .45, .32] : [1.3, .5, .38]; s.push(ell(c[0] + Math.cos(a)*c[2], c[1] + Math.sin(a)*c[2]*.75, .6 + J(sd, 5, k)*1.4, .035, .02, .7, 'fx_mussel', NL)); }
    for (let k = 0; k < 14; k++) s.push(sph(.3 + J(sd, 6, k)*1.3, .3 + J(sd, 7, k)*.4, 6 + J(sd, 8, k)*2.4, .5, 'pale', NLS));
    for (let k = 0; k < 4; k++) s.push(ell(.4 + k*.4, .82, .3, .14, .04, .5, 'olive', NL)); return {w: 2, h: 1, solids: s}; };
  // salt pans (2x2): shallow pans kerbed with rough stones, brine in them drying to a crust, a salt rake leant on its heap
  MODELS.fx_saltpans = (v, sd) => { const s = [];
    for (const [x0, y0, i] of [[.1, .1, 0], [1.02, .1, 1], [.1, 1.02, 2], [1.02, 1.02, 3]]){ const x1 = x0 + .82, y1 = y0 + .82;
      s.push(ell((x0 + x1)/2, (y0 + y1)/2, .1, .34, .34, .4, i === 3 ? 'fx_salt' : 'water', NLS)); if (i === 1) s.push(ell(x0 + .5, y0 + .4, .5, .2, .14, .3, 'fx_salt', NLS));
      for (let k = 0; k < 4; k++){ const t = (k + .5)/4; blk(s, x0 + t*(x1 - x0), y0, 0, (J(sd, i, k) - .5)*.3, .22, .1, 1.6 + J(sd, i, k + 8)*1.2, 'rstone2'); blk(s, x0, y0 + t*(y1 - y0), 0, Math.PI/2 + (J(sd, i, k + 4) - .5)*.3, .22, .1, 1.6 + J(sd, i, k + 12)*1.2, 'rstone2'); } }
    for (let k = 0; k < 4; k++){ const t = (k + .5)/4; blk(s, 1.84, .1 + t*1.74, 0, Math.PI/2, .22, .1, 1.8, 'rstone2'); blk(s, .1 + t*1.74, 1.84, 0, 0, .22, .1, 1.8, 'rstone2'); }
    s.push(cone(1.5, 1.5, .22, .02, 0, 6, 'fx_salt'), ell(1.42, 1.56, 1.6, .14, .1, 2, 'fx_salt', NL), rod([1.3, 1.8, 0], [1.55, 1.45, 8], .5, 'wood', NL), box(1.22, 1.72, 0, 1.4, 1.86, 1, 'wood', NL));
    return {w: 2, h: 2, solids: s}; };

  /* ------------------------------------------------------------------ what a fight in the open leaves */
  // a burnt palisade (3x1): the stockade of a fort that was taken, its stakes black and broken to ragged heights, a run of
  // it pulled down forward with its rail
  MODELS.fx_palisade = (v, sd) => { const s = [ell(1.5, .45, .1, 1.4, .2, .5, 'earth', NLS)];
    for (let k = 0; k < 12; k++){ const x = .15 + k*.2, h = (k > 6 && k < 10) ? 0 : 10 + J(sd, 1, k)*16; if (!h) continue; stake(s, x, .4, 0, h, 1.8, k % 3 ? 'wood' : 'char', 0, 0, J(sd, 2, k) < .5); if (k % 2) s.push(rod([x, .41, h*.4], [x, .41, h*.75], 1.9, 'char', NL)); }
    s.push(rod([.1, .3, 12], [1.35, .3, 12], .9, 'oak', NL));
    for (let k = 0; k < 3; k++){ const x = 1.6 + k*.2; s.push(rod([x, .45, 1.6], [x + .04, .95, 1.4], 1.8, k % 2 ? 'char' : 'wood')); }
    s.push(rod([1.5, .75, 3.2], [2.3, .76, 3.2], .8, 'oak', NL)); return {w: 3, h: 1, solids: s}; };
  // a wrecked trebuchet (3x2): a siege engine burnt and broken where it stood, one trestle down, its arm snapped and lying,
  // the counterweight box split and its stones spilt
  MODELS.fx_trebuchet = (v, sd) => { const s = [];
    for (const y of [.55, 1.45]) s.push(rod([.2, y, 1.6], [2.8, y, 1.6], 1.6, 'oak'));
    for (const x of [.4, 1.4, 2.6]) s.push(rod([x, .5, 1.6], [x, 1.5, 1.6], 1.2, 'oak', NL));
    s.push(rod([1, .55, 1.6], [1.5, .55, 28], 1.3, 'oak'), rod([2, .55, 1.6], [1.5, .55, 28], 1.3, 'oak'), rod([1.5, .45, 28], [1.5, .9, 27], 1.4, 'iron'));
    s.push(rod([1.1, 1.5, 1.6], [1.4, 1.7, 14], 1.3, 'char'), rod([2, 1.5, 1.6], [1.62, 1.4, 4], 1.3, 'oak')); splinters(s, [1.4, 1.7, 14], [.3, .5], 1.3, sd, 1, 3);
    log(s, [.2, 1.85, 1], [1.4, 1.1, 5], 2, 'oak', false); splinters(s, [1.4, 1.1, 5], [.8, -.5], 2, sd, 2, 5);
    chunk(s, 2.45, 1, 4, .2, .25, .6, .55, 8, 'oak'); scatter(s, 2.0, .7, 2.95, 1.9, 12, 2.4, ['rstone2', 'rstone3'], sd, 3);
    s.push(rod([.25, .4, 4], [.25, .7, 4], 4, 'oak'), cyl(2.75, 1.75, .2, 0, 1.2, 'oak', NL)); return {w: 3, h: 2, solids: s}; };
}
