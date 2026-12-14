/* Twice the art: the field zone's new 3D pieces (their data in src/world/more/field.js). Each a solid of the props'
   ray-caster (view/propart.js), built facing +y, painted once and cached (one picture per prop and variant). Edges of
   anything natural or broken are ragged, never straight cut (the user: "there should never be any environmental asset
   that is straight cut"): a rock is a core and lumps and a broken slab, a ruin's top steps down course by course, a
   fallen tree's end splinters, snow and ice ride up in ridges. Heights in px: a hero 25 px = 175 cm, so 1 px = 7 cm.
   The open fields away from the towns: the woods' windfalls, the moors' boulders, tors and stone rings, the ruins in the
   wilds, the hunters' gear, the wayside, the fords, the desert's grit, the north's ice, the coast's wrecks and shells,
   the fen's bog oak, and what a fight in the open leaves. Laid past a road scene's edge (src/world/scenedress209.js). */
export function fieldModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, prismN, obox, wedge, R5, hh, K} = P;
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
  // a fallen oak (3x1): the trunk down along x, its torn root plate reared up at one end with the earth in its roots, the
  // crown's broken limbs at the other, a branch propping it off the ground
  MODELS.fx_fallenoak = (v, sd) => { const s = [], z = 4.2;
    log(s, [.62, .52, z], [2.55, .48, 3.4], 3.8, 'bark', false);
    s.push(ell(.32, .5, 9, .14, .42, 11, 'earth'), ell(.3, .5, 12, .12, .36, 8, 'turf', NL), ell(.36, .32, 5, .12, .2, 6, 'earth', NL), ell(.34, .7, 4, .1, .18, 5, 'earth', NL));      // the root plate on end, ragged
    for (let k = 0; k < 7; k++){ const a = k/7*TAU + hh(k, 1, sd), r = .34 + hh(k, 2, sd)*.08; s.push(rod([.4, .5, 9], [.36 + (hh(k, 3, sd) - .5)*.08, .5 + Math.cos(a)*r, 9 + Math.sin(a)*11], .7 + hh(k, 4, sd)*.4, 'bark', NL)); }
    s.push(ell(.45, .5, .3, .2, .34, 1.4, 'earth', NLS));      // the pit it tore out
    for (const [y1, z1] of [[.12, 9], [.88, 11], [.3, 13]]) s.push(rod([2.4, .48, 4], [2.9, y1, z1], 1.4, 'bark'), rod([2.9, y1, z1], [2.96, y1 + (y1 < .5 ? -.06 : .06), z1 + 3], .6, 'bark', NL));
    s.push(rod([2.1, .5, 3.6], [2.2, .9, 0], 1.3, 'bark'), rod([1.6, .45, 7], [1.75, .15, 11], .9, 'bark', NL));
    if (v & 1) for (let k = 0; k < 4; k++) s.push(ell(2.55 + hh(k, 5, sd)*.3, .2 + k*.2, 8 + hh(k, 6, sd)*6, .12, .1, 2.4, 'oakleaf', NL));      // a few leaves still on it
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
    if (!(v & 1)) for (let k = 0; k < 4; k++) s.push(ell(2.3 + k*.18, .3 + hh(k, 6, sd)*.4, 4 + hh(k, 7, sd)*4, .16, .14, 2.6, 'birchleaf', NL));
    return {w: 3, h: 1, solids: s}; };
  // a fallen pine (4x1): a long trunk, its stubs of branches, the crown still green and spread at its far end
  MODELS.fx_fallenpine = (v, sd) => { const s = [];
    log(s, [.15, .5, 3.6], [3.3, .5, 2.6], 3.2, 'bark');
    for (let k = 0; k < 6; k++){ const x = 1.1 + k*.36, up = hh(k, 1, sd) < .5; s.push(rod([x, .5, 4], [x + .1, up ? .5 : (k % 2 ? .1 : .9), up ? 9 : 2], .6, 'bark', NL)); }
    for (let k = 0; k < 6; k++){ const a = k/6*TAU + hh(k, 2, sd); s.push(ell(3.45 + Math.cos(a)*.2, .5 + Math.sin(a)*.28, 4 + hh(k, 3, sd)*4, .24, .2, 4, 'pine', NL)); }
    s.push(ell(3.6, .5, 6, .3, .32, 5, 'pine'), ell(.2, .5, .4, .2, .3, 1.2, 'earth', NLS));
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
  MODELS.fx_drums = (v, sd) => { const s = [box(.12, .12, 0, .88, .88, 2.4, 'marble'), cyl(.5, .45, .3, 2.4, 9, 'marble'), cone(.5, .45, .3, .26, 9, 10.5, 'marble', NL)];
    for (let k = 0; k < 5; k++) s.push(cone(.5 + Math.cos(k*1.26)*.22, .45 + Math.sin(k*1.26)*.22, .05, .02, 9, 11.5 + hh(k, 1, sd)*2, 'lime', NL));
    s.push(rod([.2, .88, 3.6], [.75, .9, 3.6], 3.4, 'marble'), ell(.5, .45, 10, .12, .1, .6, 'lichen', NL)); return {w: 1, h: 1, solids: s}; };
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
  MODELS.fx_wreckcart = (v, sd) => { const s = [];
    s.push(obox([1, .42, 6.2], [1, 0, 0], [0, .17, .985], [0, -.985, .17], .72*K, .2*K, 5.4, 'wood'), rod([.38, .62, 1], [1.62, .62, 1], 1, 'oak'));
    s.push(cyl(.55, .8, .3, 0, 1.2, 'wood', {cut: [cyl(.55, .8, .24, -1, 3, 'wood')]}), cyl(.55, .8, .06, 0, 1.6, 'oak', NL));      // the wheel come off, lying flat
    s.push(obox([1.45, .16, 6.4], [1, 0, 0], [0, 1, 0], [0, 0, 1], .3*K, .04*K, 6.2, 'wood', {cut: [obox([1.45, .16, 6.4], [1, 0, 0], [0, 1, 0], [0, 0, 1], .24*K, .2*K, 5, 'wood')]}));      // the other wheel still on, upright
    s.push(rod([1.8, .5, 2], [1.96, .9, .5], .9, 'oak'));      // the shafts
    for (let k = 0; k < 3; k++) s.push(ell(.3 + k*.3, .88 - k*.03, 1.4, .14, .08, 1.6, 'burlap', NL));
    return {w: 2, h: 1, solids: s}; };
  // a broken wheel (1x1): a cart wheel with spokes gone, leant against a stone
  MODELS.fx_brokenwheel = (v, sd) => { const s = []; rock(s, .5, .3, .26, .2, 6, 'rstone3', sd, 8);
    const c = [.5, .48, 7.4], R = 6.6; for (let k = 0; k < 12; k++){ if (k === 4 || k === 5) continue; const a0 = k/12*TAU, a1 = (k + 1)/12*TAU; s.push(rod([c[0] + Math.cos(a0)*R/K, c[1] + .02, c[2] + Math.sin(a0)*R], [c[0] + Math.cos(a1)*R/K, c[1] + .02, c[2] + Math.sin(a1)*R], .8, 'wood', NL)); }
    for (let k = 0; k < 6; k++){ if (k === 2) continue; const a = k/6*TAU; s.push(rod([c[0], c[1], c[2]], [c[0] + Math.cos(a)*R*.95/K, c[1], c[2] + Math.sin(a)*R*.95], .4, 'wood', NL)); }
    s.push(rod([c[0], c[1] - .04, c[2]], [c[0], c[1] + .06, c[2]], 1.4, 'oak'), rod([.5, .74, .4], [.8, .8, .4], .4, 'wood', NL));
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
  MODELS.fx_swordgrave = (v, sd) => { const s = [ell(.5, .6, 0, .3, .36, 3, 'earth'), rod([.5, .3, 0], [.5, .3, 16], .55, 'steel'), rod([.38, .3, 12], [.62, .3, 12], .55, 'iron'), sph(.5, .3, 16.6, .7, 'iron', NL), ell(.5, .3, 13.6, .1, .09, 2.2, 'iron')];
    for (let k = 0; k < 6; k++) s.push(sph(.5 + Math.cos(k)*.26, .62 + Math.sin(k)*.3, .8, 1.1, 'rstone2', NL));
    s.push(ell(.5, .65, 2.4, .12, .1, 1, 'flowers', NL)); return {w: 1, h: 1, solids: s}; };
  // the wrack of a fight (1x1): broken spears, a split shield, an arrow-stuck helm, left where they fell
  MODELS.fx_wrack = (v, sd) => { const s = [cyl(.36, .44, .2, 0, .8, (v & 1) ? 'red' : 'navy'), box(.32, .26, .8, .4, .6, 1, 'iron', NL)];
    s.push(rod([.1, .8, .6], [.9, .6, .6], .5, 'wood'), rod([.6, .2, .6], [.92, .45, .6], .5, 'wood', NL), cone(.92, .45, .03, .005, .3, 1.2, 'iron', NL), ell(.7, .75, 1.6, .12, .1, 2, 'iron'));
    for (let k = 0; k < 3; k++) s.push(rod([.7, .75, 2.4], [.7 + Math.cos(k*2)*.2, .75 + Math.sin(k*2)*.12, 6], .25, 'wood', NL));
    return {w: 1, h: 1, solids: s}; };
}
