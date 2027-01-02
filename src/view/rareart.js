/* Pieces a stranger could not name (the look over, 2 Jan): the sentry's box, the army's forge, the rope walk's bays, the
   cabin on a ship's deck, a stack of cut turf, the rope round a ring, the great horn on its stand, a harrow, a street being
   mended and a game of quoits. Each is made of what gives the real thing away. Their looks are o.v & 1023 as before. View only. */
export function rareProps(MODELS, MAT, {box, cyl, cone, ell, rod, gable, pent, obox, R5, hh, K}){ const NL = {noLine: true}, LT = {noLine: true, noShadow: true}, DRY = {noLine: true, noSnow: true}, T = 6.2832;
  Object.assign(MAT, {boxred: {r: R5('#d0705c', '#b04a40', '#8c3434', '#662630', '#441c28')}, boxpale: {r: R5('#f4ead2', '#dfd0b0', '#bfae90', '#948470', '#685c56')}, hemp: {r: R5('#f0dcae', '#d8bc84', '#b29462', '#846a48', '#584636')}, hornbone: {r: R5('#f2e2bc', '#d9bc8a', '#b08c5c', '#7c5c40', '#4c382e')}, sodsoil: {r: R5('#8a6a4a', '#6c5038', '#523c2c', '#3c2c22', '#281e1a'), tex: 'rough'}, sodgrass: {r: R5('#a8be5c', '#86a044', '#688036', '#4c622a', '#364820'), tex: 'leaf'}, bellow: {r: R5('#c88a5c', '#a4683e', '#7e4c2e', '#5a3524', '#3a221c')}});
  const seg = (s, pts, r, m, o) => { for (let i = 1; i < pts.length; i++) s.push(rod(pts[i - 1], pts[i], typeof r === 'function' ? r(i/(pts.length - 1)) : r, m, o)); };
  const ring = (s, x, y, z, r, w, m, n = 12) => seg(s, Array.from({length: n + 1}, (_, i) => [x + Math.cos(i/n*T)*r, y + Math.sin(i/n*T)*r, z]), w, m, NL);
  const coil = (s, x, y, n, r, z = 0) => { for (let i = 0; i < n; i++) ring(s, x, y, z + 1.1 + i*1.9, r - i*.02, 1.05, 'hemp', 10); };
  /* a sentry's box: barber stripes on its boards, a peaked roof with a gilt knob, dark inside, his halberd stood against it */
  MODELS.sentrybox = v => { const s = [], W = 4, H = 42, band = (i, z) => ((z + i*2) >> 2) & 1 ? 'boxred' : 'boxpale';
    s.push(box(.1, .1, 0, .9, .18, H, 'dark'), box(.1, .18, 0, .17, .84, H, 'oak'), box(.16, .18, 0, .84, .84, 2, 'wood', NL));
    for (let j = 0; j < W; j++) for (let k = 0; k < H/2; k += 2){ const y = .18 + j*.165; s.push(box(.83, y, k*2, .9, y + .165, Math.min(H, k*2 + 4), band(j, k), NL)); }      /* (the side to the street, its stripes running up across the boards) */
    for (const x of [.1, .8]) for (let k = 0; k < H; k += 4) s.push(box(x, .82, k, x + .1, .9, Math.min(H, k + 4), (k >> 2) & 1 ? 'boxred' : 'boxpale', NL));
    s.push(box(.1, .82, H - 5, .9, .9, H, 'boxred'));
    s.push(box(.04, .04, H, .96, .96, H + 2, 'navy'), cone(.5, .5, .56, .04, H + 1.6, H + 12, 'slate'));
    s.push(cyl(.5, .5, .035, H + 11, H + 13.4, 'gold', DRY), ell(.5, .5, H + 14, .07, .07, 1.7, 'gold', DRY), box(.34, .2, 3, .68, .42, 10, 'wood', NL));
    s.push(rod([.99, .72, 0], [.93, .6, 43], .5, 'newwood'), obox([.945, .62, 37], [0, 1, 0], [1, 0, 0], [0, 0, 1], 2.6, .4, 2.8, 'steel'), cone(.93, .6, .03, .004, 42, 48, 'steel', NL));
    return {w: 1, h: 1, solids: s}; };
  /* the smith's forge that goes with the army: a fire of coals on an iron table, its hood and pipe on a back plate, the big
     leather bellows blowing into it, and before it the anvil on its block with the hammer on it, and the bucket */
  MODELS.fieldforge = v => { const s = [];
    for (const [x, y] of [[.1, .12], [.94, .12], [.1, .7], [.94, .7]]) s.push(rod([x, y, 0], [x, y, 12], 1, 'iron'));
    s.push(box(.06, .08, 11, .98, .74, 14.4, 'iron'), box(.14, .16, 14.4, .9, .66, 15, 'ember', LT)); for (let i = 0; i < 9; i++) s.push(ell(.24 + hh(i, 1, 4)*.56, .24 + hh(i, 2, 4)*.34, 15, .07, .06, 1.6, i % 3 ? 'coal' : 'ember', LT));
    s.push(box(.08, .06, 14, .96, .12, 31, 'iron'), pent(.08, .06, .96, .5, 38, 29, 'y', 'iron'), cyl(.5, .2, .09, 35, 49, 'iron'), cyl(.5, .2, .13, 48, 50, 'dark', NL));
    /* the bellows: two boards, the leather folded between them, widest at the back, its nozzle in the fire, the pole that works it */
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++){ const t = i/5, w = .05 + t*.25 + (j & 1 ? .035 : 0), e = j === 0 || j === 6, h = 1.2 + t*6; if (e) s.push(box(1.14 + t*.6, .31 - w - .03, 13 + (j ? h - .9 : -h - .6), 1.27 + t*.6, .31 + w + .03, 13 + (j ? h + .7 : -h + .9), 'newwood', NL)); else s.push(box(1.14 + t*.58, .31 - w, 13 - h + (j - 1)*h*.4, 1.26 + t*.58, .31 + w, 13 - h + j*h*.4, j & 1 ? 'bellow' : 'leather', NL)); }
    s.push(rod([1.18, .3, 13.4], [.84, .36, 15], .8, 'iron'), rod([1.8, .3, 0], [1.8, .3, 24], .9, 'oak'), rod([1.84, .3, 20], [1.3, .5, 25], .7, 'newwood'), box(1.3, .12, 0, 1.38, .48, 9, 'oak', NL));
    s.push(cyl(1.28, .78, .15, 0, 7, 'bark'), box(1.12, .7, 7, 1.44, .86, 8.4, 'iron'), box(1.2, .73, 8.4, 1.36, .83, 10, 'iron', NL), box(1.08, .69, 10, 1.44, .87, 12.6, 'steel'), cone(1.5, .78, .07, .02, 10.2, 12.4, 'steel', NL), rod([1.2, .76, 13.3], [1.36, .9, 13.3], .45, 'newwood', NL), box(1.14, .7, 12.6, 1.24, .8, 14.6, 'iron', NL));
    s.push(cyl(1.78, .76, .13, 0, 7, 'oak'), cyl(1.78, .76, .1, 6.8, 7.2, 'water', NL)); return {w: 2, h: 1, solids: s}; };
  /* the rope walk (bays of one along its length): the roof over its stores behind, and out in front of it the rope being
     made: three yarns running the whole length on their trestles, at one end the great wheel that twists them, at the other
     the sledge that draws up as they shorten, coils of finished rope all along */
  MODELS.ropebay = v => { const k = v & 3, post = (v >> 2) & 1, s = [], H0 = 25, H1 = 33, LOW = 13, roof = v & 16 ? 'thatch' : 'wood', sag = x => LOW - 1.6*Math.sin(x*3.14);
    if (post || k) for (const y of [.12, 1.72]) s.push(box(.43, y - .06, 0, .57, y + .06, H0, 'oak')); s.push(gable(-.01, -.12, 1.01, 1.96, H0, H1, 'x', roof), box(-.01, .89, H1 - 1, 1.01, .95, H1 + .5, 'oak', NL));
    if (post && !k){ for (const [x, y, z] of [[.3, .55, 0], [.62, .95, 0], [.36, .72, 6.4]]) s.push(box(x - .2, y - .26, z, x + .2, y + .26, z + 6.4, 'boxpale'), box(x - .21, y - .06, z, x + .21, y + .02, z + 6.5, 'hemp', NL)); }      /* (the hemp as it comes, in bales) */
    else for (let i = 0; i < 3; i++) for (let j = 0; j < 2 - (i & 1); j++) coil(s, .28 + j*.46 - (i & 1)*-.2, .5 + i*.5, 3 - i%2, .18);
    for (const y of [2.16, 2.46, 2.76]) seg(s, [0, .25, .5, .75, 1].map(x => [x, k === 2 && x > .5 ? 2.46 + (y - 2.46)*(1 - x)*2 : y, post || k ? LOW : sag(x)]), 1.15, 'hemp');
    if (!k && post){ for (const y of [2.06, 2.86]) s.push(rod([.5, y, 0], [.5, y, 15], 1, 'oak')); s.push(box(.46, 2.02, 10.6, .54, 2.9, 12, 'newwood')); for (const y of [2.06, 2.31, 2.61, 2.86]) s.push(rod([.5, y, 12], [.5, y, 16], .5, 'oak', NL)); }
    if (k === 1){ s.push(box(.06, 2.02, 0, .2, 2.16, 27, 'oak'), box(.06, 2.78, 0, .2, 2.92, 27, 'oak'), box(.06, 2.02, 25, .2, 2.92, 28, 'oak'), box(0, 1.98, 0, .5, 2.96, 2, 'oak'));
      const c = [.34, 2.47, 15], R = 11, at = (a, r) => [c[0], c[1] + Math.cos(a)*r/K, c[2] + Math.sin(a)*r]; seg(s, Array.from({length: 19}, (_, i) => at(i/18*T, R)), 1.2, 'newwood'); for (let i = 0; i < 6; i++) s.push(rod(c, at(i/6*T, R), .55, 'newwood', NL)); s.push(rod([.1, c[1], c[2]], [.52, c[1], c[2]], 1.3, 'iron'), rod([.5, c[1], c[2]], [.5, c[1] + .22, c[2] - 3], .6, 'iron', NL)); }
    if (k === 2){ s.push(box(.5, 2.1, 1.4, .98, 2.84, 3, 'newwood'), box(.46, 2.16, 0, 1, 2.26, 1.4, 'oak'), box(.46, 2.68, 0, 1, 2.78, 1.4, 'oak'), box(.84, 2.4, 3, .92, 2.54, 15, 'oak'), ell(.66, 2.3, 3, .13, .12, 5, 'stone'), ell(.7, 2.66, 3, .12, .11, 4, 'stone')); }
    return {w: 1, h: 3, solids: s}; };
  /* the cabin on a ship's deck: planks laid lengthwise and tarred seams, brass-rimmed round lights, a roof cambered like the
     deck with a rail round it, the ladder up, a lantern on its crook, a coil and a belaying rail: never a garden shed */
  MODELS.deckhouse = v => { const k = v & 1, s = [], wall = k ? 'boxpale' : 'newwood', H = 24;
    s.push(box(.1, .12, 0, 1.9, 1.88, H, wall), box(.07, .09, 0, 1.93, 1.91, 2.4, 'dark'), box(.07, .09, H - 2.4, 1.93, 1.91, H - .4, k ? 'navy' : 'boxred'));
    for (let z = 7; z < H - 4; z += 5) s.push(box(.095, 1.872, z, 1.9, 1.89, z + 1.05, k ? 'grey' : 'wood', LT), box(1.892, .12, z, 1.91, 1.88, z + 1.05, k ? 'grey' : 'wood', LT));
    for (let i = 0; i < 7; i++){ const y0 = .02 + i*.28, q = Math.abs(i - 3); s.push(box(.0, y0, H - .4, 2, y0 + .28, H + 2.6 - q*q*.22, i & 1 ? 'wood' : 'newwood', NL)); } s.push(box(0, 1.96, H - .6, 2, 2, H + 1.2, 'oak'), box(1.97, .02, H - .6, 2, 2, H + 1.4, 'oak'));
    const port = (x, y, z, side) => { for (let i = 0; i < 12; i++){ const a = i/12*T, b = (i + 1)/12*T, P = t => side ? [x, y + Math.cos(t)*3.5/K, z + Math.sin(t)*3.5] : [x + Math.cos(t)*3.5/K, y, z + Math.sin(t)*3.5]; s.push(rod(P(a), P(b), .8, 'brass', NL)); } s.push(side ? ell(x - .02, y, z - 3, .03, .15, 6, 'lampglass', LT) : ell(x, y - .02, z - 3, .15, .03, 6, 'lampglass', LT)); };
    port(.5, 1.9, 14, 0); port(1.02, 1.9, 14, 0); port(1.915, .42, 14, 1);
    s.push(box(1.9, .86, 0, 1.94, 1.4, 19.5, 'oak'), box(1.93, .92, 2, 1.95, 1.34, 18, k ? 'boxred' : 'navy', NL), rod([1.97, 1.28, 9], [1.97, 1.28, 11], .5, 'brass', NL), box(1.9, .82, 0, 2, 1.44, 1.6, 'wood', NL));
    for (const x of [1.42, 1.7]) s.push(rod([x, 1.99, 0], [x, 1.9, H + 7], .65, 'newwood')); for (let z = 3; z < H; z += 4) s.push(rod([1.42, 1.985 - z*.003, z], [1.7, 1.985 - z*.003, z], .5, 'newwood', NL));
    /* the rail round the roof, a skylight in it, a coil made up on the planks */
    const post = [[.08, .1], [.72, .1], [1.34, .1], [1.92, .1], [1.92, 1], [1.92, 1.9], [.08, 1], [.08, 1.9], [.72, 1.9], [1.3, 1.9]]; for (const [x, y] of post) s.push(rod([x, y, H], [x, y, H + 8], .7, 'boxpale', NL)); for (const [a, b] of [[[.08, .1], [1.92, .1]], [[1.92, .1], [1.92, 1.9]], [[.08, .1], [.08, 1.9]], [[.08, 1.9], [1.3, 1.9]]]) s.push(rod([...a, H + 8.4], [...b, H + 8.4], .95, 'oak'), rod([...a, H + 5], [...b, H + 5], .35, 'hemp', NL));
    s.push(gable(.62, .66, 1.3, 1.24, H + 4.6, H + 7.6, 'x', 'glass'), box(.6, .64, H + 2, 1.32, 1.26, H + 4.6, 'oak')); coil(s, .36, 1.5, 2, .19, H + 1.6);
    s.push(rod([1.95, 1.9, H + 7], [2, 1.96, H + 13], .7, 'iron'), cyl(1.94, 1.88, .09, H + 8, H + 12.6, 'lampglass', NL), cone(1.94, 1.88, .13, .03, H + 12.6, H + 15, 'brass', NL));
    return {w: 2, h: 2, solids: s}; };
  /* cut turf for a roof: sods a hand thick, each green on its top and brown below, laid up like slices, some slipped, one
     rolled, the turf spade stood in it. Three heaps */
  MODELS.turfstack = v => { const k = (v & 1023) % 3, s = [], h = (a, b) => hh(a, b, 410 + k), sod = (x, y, z, a, t) => { const u = [Math.cos(a), Math.sin(a), 0], w = [-Math.sin(a), Math.cos(a), 0]; s.push(obox([x, y, z + 1.3], u, w, [0, 0, 1], t*K, .17*K, 1.3, 'sodsoil', NL), obox([x, y, z + 3], u, w, [0, 0, 1], t*K, .17*K, .55, 'sodgrass', NL)); };
    const N = [4, 3, 3][k]; for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++){ if (i === N - 1 && j === (k & 1)) continue; sod(.42 + (h(i*2 + j, 1) - .5)*.1, .3 + j*.37, i*3.5, (h(i*2 + j, 2) - .5)*.34, .27 + h(i*2 + j, 3)*.05); }
    sod(.78, .8, 0, 1.2 + k, .2);
    for (let i = 0; i < 9; i++){ const a = i/9*T*1.6, r = (1 + i*.34)/K; s.push(rod([.84 + Math.cos(a)*r, .2, 3.8 + Math.sin(a)*r*K], [.84 + Math.cos(a)*r, .52, 3.8 + Math.sin(a)*r*K], .9, i % 3 ? 'sodsoil' : 'sodgrass', i ? NL : undefined)); }      /* (one rolled up, its green turned in) */
    s.push(rod([.14, .84, 1], [.2, .7, 18], .6, 'newwood'), rod([.12, .7, 18], [.28, .7, 18], .7, 'newwood'), obox([.13, .86, 2.6], [1, 0, 0], [0, .3, .95], [0, -.95, .3], 2.2, 2.6, .4, 'steel'));
    return {w: 1, h: 1, solids: s}; };
  /* the rope round a ring: two fat ropes bound in red, hanging a little between the posts, each post padded, with its knob */
  MODELS.ringrope = v => { const s = []; for (const [z, m] of [[8, 'hemp'], [15, 'hemp']]) seg(s, [0, .25, .5, .75, 1].map(t => [t, .5, z - ((v % 2) ? 1.4 - Math.abs(t - .5)*2.8 : 0)*-1]), 1.15, m);
    if (!(v % 2)) for (const z of [8, 15]) for (const x of [.22, .78]) s.push(rod([x, .5, z], [x + .1, .5, z], 1.5, 'boxred', NL));
    if (v % 2){ s.push(box(.4, .4, 0, .6, .6, 19, 'oak'), cyl(.5, .5, .19, 5, 18, 'boxred'), cyl(.5, .5, .2, 10, 12, 'boxpale', NL), ell(.5, .5, 19, .13, .13, 3, 'gold'), cyl(.5, .5, .24, 0, 1.6, 'stone', NL)); }
    else for (const x of [.3, .5, .7]) s.push(obox([x, .5, 12.6], [1, 0, 0], [0, 0, 1], [0, 1, 0], 1.5, 1.8, .2, x === .5 ? 'boxpale' : 'boxred', LT));
    return {w: 1, h: 1, solids: s}; };
  /* the great horn: a beast's horn longer than a man, curving up to its wide mouth, bound in bronze, slung by straps in a
     carved crutch at either end */
  MODELS.hornstand = v => { const s = [], at = t => { const a = -2.5 + t*2.2; return [1.05 + Math.cos(a)*.98, .5, 21 + Math.sin(a)*13 + t*t*4]; }, R = t => .9 + Math.pow(t, 1.5)*5.4, n = 15;
    for (let i = 0; i < n; i++) s.push(rod(at(i/n), at((i + 1)/n), R(i/n), 'hornbone', {noLine: i % 5 > 0, noSnow: true}));
    for (const t of [.16, .42, .68, .95]) s.push(rod(at(t), at(t + .035), R(t) + .7, t > .9 ? 'brass' : 'bronze', DRY)); const e = at(1), f = at(1.02); s.push(rod(e, f, R(1) + .7, 'brass', DRY), rod(at(1.02), at(1.035), R(1) - 1.2, 'soot', {...LT, noSnow: true}), ell(at(0)[0], .5, at(0)[2] - 1.4, .07, .07, 2.8, 'brass', NL));
    for (const x of [.56, 1.42]){ for (const q of [-1, 1]) s.push(rod([x, .5 + q*.4, 0], [x, .5 - q*.2, 19], 1.15, 'oak')); s.push(rod([x, .5, 12], [x, .5, 13.4], 1.8, 'leather', NL)); } s.push(rod([.5, .5, 5], [1.48, .5, 5], 1, 'oak')); for (const x of [.8, 1.12]) s.push(rod([x, .5, 11], [x + .03, .58, 5.6], .4, 'boxred', NL));
    return {w: 2, h: 1, solids: s}; };
  /* a spike harrow stood up on its edge to clear it: a heavy frame of beams crossed, an iron tooth through every crossing
     with the earth still on it, its chain and ring on the ground */
  MODELS.ox_harrow = v => { const s = [], up = .34, at = (u, w, d = 0) => [.08 + u*.84, .8 - w*up + d*.16, 1 + w*18 + d*3.2];
    for (const u of [0, .33, .67, 1]) s.push(rod(at(u, 0), at(u, 1), 1.25, 'newwood')); for (const w of [.06, .36, .66, .96]) s.push(rod(at(-.03, w, .12), at(1.03, w, .12), 1.05, 'wood'));
    for (const u of [0, .33, .67, 1]) for (const w of [.06, .36, .66, .96]) s.push(rod(at(u, w, .2), at(u, w, 1.3), .6, 'steel', NL)); s.push(rod([.5, .46, 16], [.5, .08, 0], 1, 'oak'));
    seg(s, [at(.5, 0), [.55, .92, .8], [.7, .97, .8], [.86, .9, .8]], .6, 'iron', NL); ring(s, .92, .84, .9, .07, .5, 'iron', 8); for (let i = 0; i < 5; i++) s.push(ell(.15 + hh(i, 1, 9)*.7, .84 + hh(i, 2, 9)*.1, 0, .06, .05, 1.6, 'earth', LT)); return {w: 1, h: 1, solids: s}; };
  /* a street being mended: a square of its setts taken up, the sand bed raked, the new ones going down in their rows, the
     rest in a heap, the paviour's rammer standing by and a striped trestle with a lamp to keep the carts off */
  MODELS.tx_roadmending = (v, sd) => { const s = [], h = (a, b) => hh(a, b, 510 + (v & 3)); s.push(box(.06, .08, 0, 1.22, .94, .8, 'straw', NL), box(.02, .04, 0, 1.26, .1, 1.5, 'oak', NL), box(.02, .92, 0, 1.26, .98, 1.5, 'oak', NL));
    for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++){ if (c > 3 + (r*7 + (v & 3)) % 3 - 1) continue; const x = .09 + c*.16 + (r & 1)*.05, y = .13 + r*.158; s.push(box(x, y, 0, x + .14, y + .135, 2.4 + h(r*6 + c, 1)*.5, ['stone', 'grey', 'rstone2'][Math.floor(h(r*6 + c, 2)*3)], NL)); }
    for (let i = 0; i < 15; i++){ const t = i/15, a = h(i, 3)*T, q = .2*(1 - t), z = t*7; s.push(obox([1.04 + Math.cos(a)*q, .36 + Math.sin(a)*q, z + 1.3], [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), .2], [0, -.2, 1], 1.5, 1.3, 1.3, i % 3 ? 'stone' : 'grey')); }
    for (const y of [.14, .88]) s.push(rod([1.5, y, 0], [1.66, y, 15], .9, 'newwood'), rod([1.84, y, 0], [1.68, y, 15], .9, 'newwood')); for (let i = 0; i < 6; i++) s.push(box(1.64, .06 + i*.15, 11.5, 1.72, .21 + i*.15, 16, i & 1 ? 'boxpale' : 'boxred', NL));
    s.push(rod([1.68, .5, 16], [1.68, .5, 17.4], .5, 'iron', NL), cyl(1.68, .5, .08, 16.6, 20.4, 'lampglass', NL), cone(1.68, .5, .11, .02, 20.4, 22.4, 'iron', NL));
    s.push(cyl(1.3, .74, .1, 0, 6, 'oak'), cyl(1.3, .74, .11, 0, 1.4, 'iron', NL), rod([1.3, .74, 6], [1.3, .74, 20], .7, 'newwood'), rod([1.22, .74, 19.6], [1.38, .74, 19.6], .6, 'newwood', NL)); return {w: 2, h: 1, solids: s}; };
  /* quoits: two pits of wet clay boarded round, an iron hob standing in each, the heavy rings thrown at it, one round the
     hob, one leaning on it, one short; two more hung on the post that keeps the score */
  MODELS.tx_quoits = v => { const s = [], h = (a, b) => hh(a, b, 530 + (v & 3)); for (const x of [.36, 1.62]){ s.push(box(x - .34, .14, 0, x + .34, .86, 1.8, 'newwood', {cut: [box(x - .28, .2, 1, x + .28, .8, 9, 'clay')]}), cyl(x, .5, .035, 0, 9, 'steel'), ell(x, .5, 8.6, .05, .05, 1.4, 'steel', NL)); ring(s, x, .5, 2.2, .14, .95, x < 1 ? 'boxred' : 'navy'); }
    const lean = (x, y, m) => seg(s, Array.from({length: 11}, (_, i) => { const a = i/10*T; return [x + Math.cos(a)*.13, y + Math.sin(a)*.06, 3.2 + Math.sin(a)*-2.2]; }), .9, m, NL); lean(.5 + h(1, 1)*.04, .64, 'navy'); ring(s, 1.42, .7, 1.9, .13, .9, 'boxred'); ring(s, 1 + h(2, 1)*.1, .5 + h(3, 1)*.2, .9, .13, .9, 'boxred');
    s.push(rod([.98, .12, 0], [.98, .12, 15], 1, 'oak'), box(.78, .1, 8, 1.18, .17, 15, 'boxpale')); return {w: 2, h: 1, solids: s}; };
}
