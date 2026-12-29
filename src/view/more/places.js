/* The models of the new places on today's map (src/world/more/places.js; world-growth/new-places.md). Sallowbar's lifting
   bridge is a balance bridge: a timber leaf hinged at the west bank, a tall frame at its foot, and over each side a beam
   that rocks on the frame, chained to the leaf's far end and weighted with stone at the other, so two people can wind it
   up. The beam and the leaf turn by the same angle, so the chain hangs straight. Hartsmend's pens hold beasts that are
   mending: each breathes, looks about, twitches an ear (P.easeNext), none alike. */
/* the bridge's stages, down (0) to stood on end (LIFT_N), and its angle at each (degrees) */
export const LIFT_N = 8, LIFT_TOP = 74, liftAngle = v => LIFT_TOP*(1 - Math.cos(Math.PI*Math.min(1, v/LIFT_N)))/2;
/* the lighthouse's measures, read by its painter for the lamp, the windows and whoever is up on the ring (view/sightview.js) */
export const TOWER = {deck: 262, ring: 1.16, lamp: 289, panes: [66, 118, 170, 222]}, towerR = z => .86 + .62*Math.pow(1 - z/TOWER.deck, 1.7);
export function placesModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, obox, hh, K, easeNext: E, easeLive} = P, NN = {noShadow: true, noLine: true}, NL = {noLine: true};
  const LEN = 5*K, PIVOT = 62;      /* (the leaf's length, and how high the beams rock) */
  // a point of the leaf: d along it from the hinge (px), h above its deck; x the hinge's own cell, y as it stands
  const leafAt = (a, hx, d, h) => { const c = Math.cos(a), s = Math.sin(a); return [hx + (d*c - h*s)/K, d*s + h*c]; };

  MODELS.px_liftpost = (lk) => { const s = [];
    s.push(box(.08, .08, 0, .92, .92, 5, 'stone'), box(.16, .16, 5, .84, .84, 7, 'pale'));
    s.push(box(.34, .34, 7, .66, .66, PIVOT - 4, 'oak'), rod([.12, .5, 6], [.42, .5, 40], 1.7, 'oak'));
    for (const z of [12, 34, 52]) s.push(box(.32, .32, z, .68, .68, z + 1.8, 'iron', NL));
    s.push(box(.3, .3, PIVOT - 4, .7, .7, PIVOT - 2, 'pale', NL));
    return {w: 1, h: 1, solids: s}; };
  // the head beam between the posts, braced at each end, the king's shield and a lantern on it, the axle over it
  MODELS.px_liftlintel = () => { const s = [];
    s.push(box(.3, .1, PIVOT - 12, .7, 7.9, PIVOT - 5, 'oak'));
    for (const [y0, y1] of [[.7, 1.6], [7.3, 6.4]]) s.push(rod([.5, y0, PIVOT - 28], [.5, y1, PIVOT - 11], 1.8, 'oak'));
    for (let k = 1; k < 8; k++) s.push(box(.28, k - .06, PIVOT - 12.4, .72, k + .06, PIVOT - 4.6, 'iron', NL));
    s.push(rod([.5, .2, PIVOT], [.5, 7.8, PIVOT], 1.3, 'iron'));
    s.push(box(.7, 3.62, PIVOT - 19, .76, 4.38, PIVOT - 4, 'crimson'), box(.72, 3.9, PIVOT - 17, .78, 4.1, PIVOT - 6, 'gold', NL), box(.72, 3.7, PIVOT - 13, .78, 4.3, PIVOT - 10.6, 'gold', NL));
    for (const y of [2.4, 5.6]) s.push(rod([.74, y, PIVOT - 12], [.74, y, PIVOT - 17], .35, 'iron', NN), box(.66, y - .08, PIVOT - 22, .82, y + .08, PIVOT - 17, 'lampglass', NN), box(.64, y - .1, PIVOT - 17, .84, y + .1, PIVOT - 16, 'iron', NL));
    return {w: 1, h: 8, solids: s}; };
  // one side's balance beam at stage v (the look's low four bits), its stone weight behind and its chain down to the leaf;
  // from stage 1 the leaf's own rail with it (stage 0's stands in the street's parapets)
  MODELS.px_liftbeam = (lk) => { const v = lk & 15, a = liftAngle(v)*Math.PI/180, c = Math.cos(a), sn = Math.sin(a), px = 2.5, s = [];
    const at = (d, h) => [px + (d*c - h*sn)/K, .5, PIVOT + d*sn + h*c], U = [c, 0, sn], V = [0, 1, 0], W = [-sn, 0, c];
    const f = LEN + 2, b = 2.1*K, mid = at((f - b)/2, 0);
    s.push(obox(mid, U, V, W, (f + b)/2, 3.1, 3, 'oak'));
    for (const d of [-b*.55, f*.3, f*.66, f*.94]) s.push(obox(at(d, 0), U, V, W, 1, 3.5, 3.4, 'iron', NL));
    s.push(obox(at(-b + 9, -5), U, V, W, 10, 6, 8, 'wood'), obox(at(-b + 9, 4), U, V, W, 8.6, 5, 2.6, 'stone', NL), obox(at(-b + 9, -5), U, V, W, 10.4, 6.4, 1, 'iron', NL));
    const T = at(f - 2, -3), [lx, lz] = leafAt(a, 3, LEN - 3, 3), n = 12;
    for (let k = 0; k < n; k++){ const t0 = k/n, t1 = (k + .72)/n; s.push(rod([T[0] + (lx - T[0])*t0, .5, T[2] + (lz - T[2])*t0], [T[0] + (lx - T[0])*t1, .5, T[2] + (lz - T[2])*t1], k % 2 ? .75 : .5, 'iron', NN)); }
    if (v){ const Q = (d, h) => { const [x, z] = leafAt(a, 3, d, h); return [x, .5, z]; };
      for (let k = 0; k <= 5; k++) s.push(obox(Q(3 + k*(LEN - 6)/5, 7), U, V, W, 1.2, 1.3, 7.4, 'oak'));
      s.push(obox(Q(LEN/2, 13.6), U, V, W, LEN/2, 1.2, 1.3, 'wood'), obox(Q(LEN/2, 7), U, V, W, LEN/2, .8, .8, 'wood', NL), obox(Q(LEN/2, -2), U, V, W, LEN/2, 3, 2, 'oak')); }
    return {w: 8, h: 1, solids: s}; };
  // the leaf: planks across it, some newer than others, worn paler where the wheels run, iron at its lip; its stringers under
  const leaf = v => { const a = liftAngle(v)*Math.PI/180, c = Math.cos(a), sn = Math.sin(a), s = [], U = [c, 0, sn], V = [0, 1, 0], W = [-sn, 0, c], N = 13, q = LEN/N;
    const at = (d, y, h) => { const [x, z] = leafAt(a, 0, d, h); return [x, y, z]; };
    for (let k = 0; k < N; k++){ const m = ['oak', 'wood', 'oak', 'newwood', 'wood'][(k*7 + (k >> 2)) % 5]; s.push(obox(at((k + .5)*q, 3 + ((k*5) % 3 - 1)*.02, 0), U, V, W, q/2 - .35, 3*K - 1, 1.5, k === N - 1 ? 'oak' : m)); }
    s.push(obox(at(LEN/2, 3, -1.4), U, V, W, LEN/2 - 1, 3*K - 2, .5, 'bark', NL));      /* (the under-boarding, so no daylight shows between the planks) */
    for (const y of [1.7, 4.3]) s.push(obox(at(LEN/2, y, 1.6), U, V, W, LEN/2 - 2, 3.4, .25, 'wood', NN));
    s.push(obox(at(LEN - .8, 3, 0), U, V, W, 1.1, 3*K, 2, 'iron'), obox(at(1.6, 3, 0), U, V, W, 1.4, 3*K, 2, 'iron'));
    for (const y of [.5, 2.1, 3.9, 5.5]) s.push(obox(at(LEN/2, y, -4), U, V, W, LEN/2 - 1, 2.4, 2.6, 'oak', NL));
    for (const d of [.3, .72]) s.push(obox(at(LEN*d, 3, -3.4), U, V, W, 1.6, 2.9*K, 1.6, 'wood', NL));
    for (const y of [1, 3.1, 5.2]) s.push(sph(...at(LEN*.97, y, 2.4), 1, 'moss', NN));
    return s; };
  MODELS.px_liftleaf = (lk) => ({w: 5, h: 6, solids: leaf(lk & 15)});
  MODELS.px_liftleafup = (lk) => ({w: 2, h: 6, solids: leaf(LIFT_N)});

  // an ore barge going down the river along +y, three cells wide and six long: a tarred hull riding deep under a coloured
  // strake, its cargo heaped amidships (the look's low two bits: iron ore, sawn timber, casks and sacks for the capital),
  // a cuddy with a stovepipe astern, a mast with its sail furled on the yard (why the bar has to be lifted at all)
  MODELS.px_barge = (lk, sd) => { const k = (lk & 3) % 3, s = [], deck = 11, top = {cut: [box(-2, -2, deck, 6, 9, 90, 'wood'), ell(1.5, 3, deck + 5, 1.04, 2.6, 14, 'wood')]};
    s.push(ell(1.5, 3, deck, 1.24, 2.88, 16, 'black', top), ell(1.5, 3, deck, 1.27, 2.91, 16, ['pred', 'pgreen', 'pblue'][k], {noLine: true, cut: [...top.cut, box(-2, -2, -30, 6, 9, deck - 3, 'wood')]}));
    s.push(box(.62, 1.1, 3, 2.38, 4.5, 4.6, 'oak', NL));
    for (const y of [.95, 4.35]) s.push(box(.42, y, 6, 2.58, y + .22, deck + .4, 'oak'));
    if (k === 0) for (let i = 0; i < 34; i++){ const u = ((i*37) % 31)/31, w = ((i*23) % 19)/19 - .5; s.push(ell(1.5 + w*1.2, 1.35 + u*2.8, 8 + 5*(1 - Math.abs(w)*1.5), .22, .25, 4, ['slagrust', 'slag', 'bark', 'russet', 'slag'][i % 5])); }
    else if (k === 1) for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) s.push(rod([.82 + i*.27 + r*.13, 1.3 + (i % 2)*.09, 7.4 + r*4.6], [.82 + i*.27 + r*.13, 4.2 - (i*3 % 4)*.05, 7.4 + r*4.6], 2.5, i % 2 ? 'birch' : 'newwood'));
    else { for (let i = 0; i < 12; i++){ const x = .82 + (i % 3)*.5, y = 1.5 + Math.floor(i/3)*.56; s.push(cyl(x, y, .22, 4.6, 16, 'wood'), cyl(x, y, .235, 7, 8, 'iron', NL), cyl(x, y, .235, 13, 14, 'iron', NL)); } for (let i = 0; i < 5; i++) s.push(ell(.8 + i*.34, 3.95 + (i % 2)*.12, 9, .2, .24, 5, 'sackcloth')); }
    s.push(box(.78, 4.6, 5, 2.22, 5.3, 18, 'wood'), box(.7, 4.52, 18, 2.3, 5.38, 19.8, 'tarcloth'), box(1.3, 5.29, 7, 1.7, 5.33, 15, 'oak', NL), cyl(1.98, 4.8, .07, 19, 27, 'iron'), cyl(1.98, 4.8, .1, 27, 28.2, 'iron', NL));
    s.push(rod([1.5, .72, 8], [1.5, .72, 66], 1.4, 'oak'), rod([.92, .3, 50], [2.1, 1.16, 58], .8, 'oak'), rod([.98, .36, 48.4], [2.02, 1.1, 55.4], 2.2, 'sail')); for (let i = 0; i < 4; i++) s.push(sph(1.1 + i*.27, .45 + i*.19, 49.4 + i*1.75, 2.3, 'rope', NL));
    s.push(rod([1.5, .72, 64], [1.5, .2, 12], .25, 'rope', NN), rod([1.5, .72, 64], [.5, 1.6, 12], .25, 'rope', NN), rod([1.5, .72, 64], [2.5, 1.6, 12], .25, 'rope', NN), box(1.48, .72, 62, 1.52, 1.2, 65, ['pred', 'pgreen', 'pblue'][k], NN));
    s.push(rod([1.5, .28, deck], [1.5, .2, 19], .8, 'oak'), box(1.4, .1, 17, 1.6, .3, 21, 'lampglass', NN), rod([1.5, 5.5, deck], [1.5, 5.86, 18], 1.4, 'oak'));
    return {w: 3, h: 6, solids: s}; };

  /* ---------------------------------------------------------------- Hartsmend */
  // a low hurdle of split ash and woven withies from (x0, y0) to (x1, y1)
  const hurdle = (s, x0, y0, x1, y1, H) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L/.27)); for (let k = 0; k <= n; k++){ const t = k/n; s.push(rod([x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, 0], [x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, H + .8 + (k*7 % 3)*.5], .42, 'oak', NL)); }
    const m = Math.round(H/1.9); for (let r = 0; r < m; r++) s.push(rod([x0, y0, 1.2 + r*1.8], [x1, y1, 1 + r*1.8 + (r % 2)*.4], .62, r % 3 ? 'wicker' : 'osier', r % 2 ? NL : {})); };
  const straw = (s, x0, y0, x1, y1, sd, n) => { s.push(ell((x0 + x1)/2, (y0 + y1)/2, 0, (x1 - x0)/2, (y1 - y0)/2, 1.4, 'straw', NL)); for (let i = 0; i < n; i++){ const u = ((sd*7 + i*53) % 97)/97, w = ((sd*11 + i*31) % 89)/89, x = x0 + (x1 - x0)*(.1 + .8*u), y = y0 + (y1 - y0)*(.1 + .8*w), a = i*2.4; s.push(rod([x, y, 1.2], [x + Math.cos(a)*.13, y + Math.sin(a)*.13, 1.9], .28, 'straw', NN)); } };
  // the fawn's pen (3x2): a lying doe with a splinted foreleg and her fawn up on its feet beside her, a hay net, a trough
  MODELS.px_fawnpen = (lk, sd) => { const s = [], H = 11, a = E(), b = E();
    hurdle(s, .08, .08, 2.92, .08, H); hurdle(s, .08, .08, .08, 1.92, H); hurdle(s, .08, 1.92, 1.7, 1.92, H - 3); hurdle(s, 2.4, 1.92, 2.92, 1.92, H - 3);
    straw(s, .3, .35, 2.2, 1.6, sd + 3, 16);
    // the doe, lying: her long body, folded hind leg, the splinted leg out straight before her in its white wrapping
    const br = a.k ? .5 : 0, lk0 = .08*(a.look || 0), nod = a.k ? -1.2 : 0;
    s.push(ell(1.05, .85, 4.4, .5, .25, 4.2 + br, 'russet'), ell(.68, .95, 3.4, .25, .22, 3.4, 'russet', NL), ell(1.05, 1.02, 3, .4, .14, 2, 'cream', NN));
    s.push(rod([1.42, .85, 6], [1.6, .9 + lk0*.5, 9.6 + nod], 2.1, 'russet'), ell(1.7, .92 + lk0, 11 + nod, .15, .08, 1.9, 'russet'), sph(1.83, .93 + lk0, 10.5 + nod, .7, 'black', NN));
    for (const q of [-1, 1]) s.push(rod([1.62, .92 + lk0 + q*.05, 12 + nod], [1.53, .92 + lk0 + q*.17, 14.2 + nod - (q > 0 && a.ear ? 1.4 : 0)], .75, 'russet', NL));
    s.push(rod([1.36, 1.02, 2.6], [1.98, 1.14, 1.4], .75, 'russet', NL), rod([1.52, 1.05, 2.4], [1.84, 1.11, 1.8], 1.15, 'whitewash', NL), rod([1.5, .74, 2.4], [1.72, .7, 1.2], .8, 'russet', NL), sph(.46, .92 + .02*(a.tail || 0), 5.4, .9, 'whitewash', NN));
    for (let i = 0; i < 6; i++) s.push(sph(.72 + i*.11, .68 + (i % 2)*.09, 8, .5, 'cream', NN));
    // the fawn, standing by the hay net, small and all legs
    const fx = 2.36, fy = 1.02, dn = b.k ? -5 : 0, fl = .06*(b.look || 0);
    for (const [x, y, u] of [[-.13, -.06, 0], [-.13, .06, 0], [.13, -.06, b.stamp ? 1.4 : 0], [.13, .06, 0]]) s.push(rod([fx + x, fy + y, u], [fx + x*.9, fy + y, 7], .5, 'chestnut', NL));
    s.push(ell(fx, fy, 8.4, .2, .1, 2.4, 'chestnut'), rod([fx + .15, fy, 9], [fx + .24, fy + fl, 13 + dn], .95, 'chestnut'), ell(fx + .31, fy + fl, 14 + dn, .09, .055, 1.2, 'chestnut'), sph(fx + .39, fy + fl, 13.7 + dn, .4, 'black', NN), sph(fx - .2, fy + .03*(b.tail || 0), 9.2, .7, 'whitewash', NN));
    for (const q of [-1, 1]) s.push(rod([fx + .26, fy + fl + q*.03, 14.8 + dn], [fx + .2, fy + fl + q*.11, 16.4 + dn - (q < 0 && b.ear ? 1 : 0)], .5, 'chestnut', NN));
    for (let i = 0; i < 4; i++) s.push(sph(fx - .12 + i*.08, fy - .05 + (i % 2)*.05, 10.6, .4, 'cream', NN));
    s.push(box(2.52, .2, 0, 2.86, .8, 3.4, 'oak', {cut: [box(2.57, .26, 1.6, 2.81, .74, 5, 'oak')]}), box(2.57, .26, 1.6, 2.81, .74, 2.6, 'water', NN), ell(.3, .3, 9, .14, .14, 3.4, 'hay'), rod([.3, .3, 12], [.1, .1, 15], .3, 'rope', NN));
    return {w: 3, h: 2, solids: s}; };
  // the hutch (2x1) under a turf roof: a fox with a bandaged paw on one side of the partition, a hedgehog in hay on the other
  MODELS.px_foxhutch = (lk, sd) => { const s = [], p = E(), h = E(), up = p.look ? .8 : 0, br = p.k ? .3 : 0, x = .66, tl = .05*(p.tail || 0);
    s.push(box(.06, .1, 1.4, 1.94, .9, 2.6, 'oak'), box(.06, .1, 2.6, 1.94, .16, 12.6, 'wood'), box(.06, .1, 2.6, .12, .46, 11, 'wood'), box(.06, .46, 2.6, .12, .9, 6.4, 'wood'), box(1.88, .1, 2.6, 1.94, .46, 11, 'wood'), box(1.88, .46, 2.6, 1.94, .9, 6.4, 'wood'), box(1.18, .14, 2.6, 1.22, .46, 11, 'wood', NL), box(1.18, .46, 2.6, 1.22, .88, 6.4, 'wood', NL));
    for (const q of [.14, 1.86]) s.push(box(q - .06, .7, 0, q + .06, .84, 1.4, 'stone', NL));
    s.push(gable(-.04, -.06, 2.04, .5, 11.9, 15.3, 'x', 'turf'));
    straw(s, .2, .3, 1.1, .8, sd + 5, 7); straw(s, 1.28, .3, 1.8, .8, sd + 9, 6);
    s.push(ell(x, .52, 5, .24, .15, 2 + br, 'russet'), sph(x + .24, .6 + .03*(p.look || 0), 6.4 + up, 1.5, 'russet'), cone(x + .33, .64 + .03*(p.look || 0), .04, .012, 5.6 + up, 6.6 + up, 'cream', NN), sph(x + .37, .66, 5.8 + up, .35, 'black', NN));
    s.push(cone(x + .19, .54, .04, .01, 7.4 + up, 9.2 + up - (p.ear ? .8 : 0), 'russet', NL), cone(x + .27, .64, .04, .01, 7.4 + up, 9.2 + up, 'russet', NL), rod([x + .1, .66, 3.6], [x + .32, .82, 3.2], .8, 'russet', NL), rod([x + .2, .74, 3.5], [x + .33, .83, 3.3], 1.05, 'whitewash', NN));
    s.push(rod([x - .2, .56, 4.2], [x - .1, .8 + tl, 3.8], 1.2, 'russet', NL), sph(x - .06, .84 + tl, 3.9, .95, 'whitewash', NN));
    s.push(ell(1.56 + .02*(h.look || 0), .6, 4.2, .13, .11, 2.2 + (h.k ? .3 : 0), 'bark'), cone(1.7 + .02*(h.look || 0), .66, .05, .01, 3.2, 4.4, 'cream', NN)); for (let i = 0; i < 9; i++){ const a = i*.9; s.push(rod([1.56, .6, 5], [1.56 + Math.cos(a)*.12, .6 + Math.sin(a)*.1, 6.4 + (i % 3)*.3], .2, i % 2 ? 'soot' : 'oak', NN)); }
    s.push(cyl(1.38, .8, .06, 2.6, 3.4, 'stone', NL), cyl(1.38, .8, .045, 3.3, 3.5, 'water', NN)); for (let i = 0; i < 5; i++) s.push(rod([.18 + i*.24, .89, 2.6], [.18 + i*.24, .89, 5.2], .22, 'oak', NN)); s.push(rod([.1, .89, 5.2], [1.9, .89, 5.2], .35, 'oak', NL));
    return {w: 2, h: 1, solids: s}; };
  // an owl on a post, one wing bound to its side in white linen, its round face turned now one way, now the other
  MODELS.px_owlpost = (lk) => { const s = [], p = E(), t = (p.look || 0)*.05, m = lk & 1 ? 'cream' : 'bark', z = 15.1 + (p.cock ? .4 : 0), sq = p.k ? .3 : 0;
    s.push(box(.42, .42, 0, .58, .58, 12.1, 'oak'), box(.3, .44, 11.5, .7, .56, 13.1, 'wood'), rod([.42, .5, 6.5], [.32, .5, 11.5], .6, 'oak', NL), box(.36, .36, 0, .64, .64, 1.2, 'stone', NL));
    s.push(ell(.5, .5, z + 1.6 - sq, .13, .12, 3.8, m), ell(.56, .56, z + 1.4 - sq, .09, .09, 3, 'cream', NN), ell(.4, .55, z + 1.6 - sq, .05, .1, 3.2, m, NL), ell(.6, .45, z + 1.6 - sq, .05, .1, 3.2, m, NL), box(.36, .42, z + .6, .44, .66, z + 2.6, 'whitewash', NN));
    s.push(ell(.5, .5, z + 6.4 - sq, .12, .11, 2.3, m), ell(.56 + t, .56 - t, z + 6.4 - sq, .075, .075, 1.7, 'cream', NN));
    for (const q of [-1, 1]) s.push(sph(.61 + t + q*.035, .61 - t - q*.035, z + 6.8 - sq, .5, 'black', NN)); s.push(sph(.62 + t, .62 - t, z + 5.9 - sq, .32, 'ochre', NN));
    return {w: 1, h: 1, solids: s}; };
  // the wire rack: a stout frame by the way in, hung with every snare and trap the menders have taken up, a painted board
  MODELS.px_wirerack = (lk, sd) => { const s = []; for (const x of [.12, 1.88]) s.push(box(x - .06, .44, 0, x + .06, .56, 26, 'oak'), rod([x, .5, 9], [x, .2, 0], .8, 'oak', NL));
    s.push(rod([.04, .5, 24], [1.96, .5, 24.4], 1.2, 'oak'), rod([.12, .5, 13], [1.88, .5, 13], .7, 'wood', NL), gable(0, .3, 2, .7, 26.5, 30, 'x', 'thatch'));
    for (let i = 0; i < 9; i++){ const x = .28 + i*.18, r = .055 + ((i*5 + sd) % 3)*.012, z = 24 - 4 - ((i*7 + lk) % 4)*1.3; s.push(rod([x, .54, 23.6], [x, .55, z + r*K], .18, 'copper', NN)); const n = 7; for (let k = 0; k < n; k++){ const a = k*2*Math.PI/n, b = (k + 1)*2*Math.PI/n; s.push(rod([x + Math.sin(a)*r, .56, z + Math.cos(a)*r*K], [x + Math.sin(b)*r, .56, z + Math.cos(b)*r*K], .2, i % 3 ? 'copper' : 'iron', NN)); } }
    for (const [x, z] of [[.5, 7.6], [1.36, 8.4]]){ s.push(rod([x, .55, 12.6], [x, .56, z + 2], .25, 'iron', NN), obox([x, .57, z], [1, 0, 0], [0, 0, 1], [0, 1, 0], 3.6, .5, .7, 'iron', NL)); for (let k = 0; k < 6; k++) s.push(rod([x - .16 + k*.064, .58, z + .4], [x - .16 + k*.064, .58, z + 2], .22, 'iron', NN)); }
    s.push(box(.78, .56, 6, 1.18, .6, 11, 'whitewash'), box(.86, .6, 7.4, 1.1, .61, 8, 'crimson', NN), box(.86, .6, 9, 1.06, .61, 9.6, 'crimson', NN), rod([.98, .56, 13], [.98, .57, 11], .3, 'rope', NN));
    return {w: 2, h: 1, solids: s}; };
  /* ---------------------------------------------------------------- Breachwall */
  const H1 = (a, b, c) => hh(a*131 + b*17 + (c | 0)), WALL = 44, cop = {noLine: true};
  // one half cell of the old wall standing h px high at x0 (its thickness .16 to .84), its top stones each a little off
  const rubble = (s, x, y, sd, n, R) => { for (let k = 0; k < n; k++){ const a = H1(sd, k, 1)*6.28, q = Math.sqrt(H1(sd, k, 2))*R, z = 2.6 + H1(sd, k, 3)*2.4, t = H1(sd, k, 4)*3; s.push(obox([x + Math.cos(a)*q, y + Math.sin(a)*q*.55, z*.55], [Math.cos(t), Math.sin(t), 0], [-Math.sin(t), Math.cos(t), 0], [0, 0, 1], z*1.25, z, z*.7, k % 3 ? 'stone' : 'rstone')); } };
  const course = (s, x0, x1, h, m, sd) => { s.push(box(x0, .16, 0, x1, .84, h, m)); s.push(box(x0, .1, 0, x1, .9, 5, 'rstone', cop));
    if (h > 12) for (let z = 11; z < h - 3; z += 9) if (H1(sd, z, 5) < .7) s.push(box(x0 + .06 + H1(sd, z, 6)*.12, .835, z, x0 + .3 + H1(sd, z, 7)*.16, .865, z + 5, H1(sd, z, 8) < .5 ? 'rstone' : 'pale', cop)); };
  // a length of the wall (4x1): whole with its merlons, bitten once, ragged, or down to its lower courses; bit 2: tumbling away
  MODELS.px_fortwall = (lk, sd) => { const s = [], k = lk & 3, fall = lk & 4;
    for (let j = 0; j < 8; j++){ const q = H1(sd, j, 9); let h = k === 0 ? WALL : k === 1 ? (j > 2 && j < 6 ? 22 + q*10 : WALL) : k === 2 ? 26 + q*16 - Math.abs(j - 4)*1.5 : 13 + q*11; if (fall) h = Math.max(3, h - j*5.4);
      course(s, j*.5, j*.5 + .5, h, 'stone', sd + j);
      if (h === WALL && j % 2 === 0) s.push(box(j*.5 + .04, .56, WALL, j*.5 + .5, .84, WALL + 8, 'stone'), box(j*.5 + .02, .53, WALL + 8, j*.5 + .52, .87, WALL + 9.4, 'pale', cop));
      else if (h < WALL){ const t = q*2; s.push(obox([j*.5 + .22, .46, h + 1.4], [Math.cos(t), Math.sin(t), 0], [-Math.sin(t), Math.cos(t), 0], [0, 0, 1], 4.6, 4, 1.9, 'stone')); if (q > .45) s.push(ell(j*.5 + .25, .5, h + 3, .2, .22, 1.6, 'turf', NL)); } }
    if (k !== 3) s.push(box(0, .84, 26, k === 1 || fall ? 1.5 : 4, 1, 27.6, 'oak'), ...[.3, 1.2].concat(k === 1 || fall ? [] : [2.3, 3.4]).map(x => rod([x, .86, 18], [x, .98, 26], .8, 'oak', NL)));      /* (what is left of the wall walk) */
    if (k === 2 || k === 3 || fall) rubble(s, 2 + H1(sd, 3)*1.2, .95, sd + 5, 5, .5);
    for (let i = 0; i < (k ? 7 : 4); i++){ const x = .2 + H1(sd, i, 11)*3.6*(fall ? .5 : 1), z = H1(sd, i, 12)*(k === 3 || fall ? 7 : 18); s.push(ell(x, .87, z, .16, .05, 4 + H1(sd, i, 13)*4, i % 3 ? 'moss' : 'leaf', NL)); }
    return {w: 4, h: 1, solids: s}; };
  // the towers (3x3): the corner's, broken open with its floors showing (0); the north road's pair, one roofed again, one capped with turf (1, 2)
  MODELS.px_forttower = (lk, sd) => { const s = [], c = 1.5, R = 1.32, k = lk & 3, top = k === 0 ? 34 : 62;
    s.push(cyl(c, c, R + .1, 0, 6, 'rstone'), cyl(c, c, R, 6, top, 'stone', k === 0 ? {cut: [cyl(c, c, R - .3, 14, 80, 'soot')]} : {}));
    if (k === 0){ const N = 16; for (let i = 0; i < N; i++){ const a = i/N*6.283 + 2.5, h = 34 + Math.max(0, 34*Math.sin(Math.PI*Math.min(1, i/9)) - H1(sd, i)*7); if (h > 35) s.push(obox([c + Math.cos(a)*(R - .15), c + Math.sin(a)*(R - .15), (34 + h)/2], [-Math.sin(a), Math.cos(a), 0], [Math.cos(a), Math.sin(a), 0], [0, 0, 1], R*K*.215, .15*K, (h - 34)/2, i % 4 === 2 ? 'rstone' : 'stone')); }
      for (const y of [.8, 1.25, 1.7]) s.push(rod([.45, y, 30], [1.6 + H1(sd, y*9)*.9, y, 30 - H1(sd, y*7)*4], 1.6, 'oak')); rubble(s, 2.1, 2.5, sd + 3, 9, .75); for (let i = 0; i < 6; i++) s.push(ell(c + (R + .01)*Math.cos(.3 + i*.25), c + (R + .01)*Math.sin(.3 + i*.25), 6 + H1(sd, i, 4)*22, .14, .14, 5, i % 2 ? 'moss' : 'leaf', NL)); }
    else { s.push(cyl(c, c, R + .1, top, top + 4, 'pale'));
      if (k === 1) s.push(cone(c, c, R + .12, .06, top + 4, top + 40, 'slate'), cyl(c, c, .04, top + 40, top + 50, 'iron'), box(c, c, top + 43, c + .5, c + .04, top + 49, 'crimson', NN));
      else { for (let i = 0; i < 10; i++){ if (i === 3 || i === 4) continue; const a = (i + .5)/10*6.283; s.push(box(c + Math.cos(a)*(R - .06) - .14, c + Math.sin(a)*(R - .06) - .14, top + 4, c + Math.cos(a)*(R - .06) + .14, c + Math.sin(a)*(R - .06) + .14, top + 11, 'stone')); } s.push(ell(c, c, top + 4, R - .25, R - .25, 4, 'turf', NL)); }
      s.push(box(c - .3, c + R - .08, 0, c + .3, c + R + .05, 21, 'oak'), box(c - .38, c + R - .1, 21, c + .38, c + R + .06, 24, 'pale'), box(c + R - .04, c - .08, 30, c + R + .03, c + .08, 42, 'soot', cop), box(c - .08, c + R - .04, 38, c + .08, c + R + .03, 50, 'soot', cop)); }
    return {w: 3, h: 3, solids: s}; };
  // a hut against the wall's foot (3x2): stone below, boards above, a roof falling away from the wall, no two the same
  MODELS.px_wallhut = (lk, sd) => { const s = [], k = (lk & 3) % 3, rm = ['turf', 'thatch', 'slate'][k], w = [2.9, 2.6, 2.8][k], wall = ['wood', 'plaster', 'oak'][k];
    s.push(box(.1, .02, 0, w, 1.5, 7, 'rstone'), box(.14, .02, 7, w - .04, 1.46, 21, wall));
    const L = Math.hypot(1.78*K, 13), c = 1.78*K/L, n = 13/L; s.push(obox([(w + .1)/2, .86, 27.4], [1, 0, 0], [0, c, -n], [0, n, c], (w + .24)/2*K, L/2, 1.8, rm)); for (const x of [0, w + .1]) s.push(rod([x, 0, 34.6], [x, 1.76, 21.4], 1.2, 'oak', NL));
    const dx = [.5, 1.6, 1][k]; s.push(box(dx, 1.44, 0, dx + .56, 1.49, 18, 'oak'), box(dx + .44, 1.48, 8, dx + .48, 1.51, 9.6, 'iron', NN), box(dx + (k === 1 ? -1.1 : .95), 1.44, 9, dx + (k === 1 ? -.65 : 1.4), 1.48, 16, 'lampglass', NL), box(dx + (k === 1 ? -.9 : 1.15), 1.47, 9, dx + (k === 1 ? -.86 : 1.19), 1.49, 16, 'oak', NN));
    if (k === 0) s.push(cyl(2.4, .4, .1, 30, 44, 'iron'), cyl(2.4, .4, .14, 44, 45.4, 'iron', NL), cyl(2.62, 1.68, .16, 0, 8, 'wood'), cyl(2.62, 1.68, .13, 7.4, 8.2, 'water', NN));
    else if (k === 1){ s.push(rod([.2, 1.8, 0], [.2, 1.8, 20], .8, 'oak'), rod([1.5, 1.8, 0], [1.5, 1.8, 20], .8, 'oak'), rod([.2, 1.8, 19], [1.5, 1.8, 19], .3, 'rope', NN)); [['cream', .36, 9], ['pblue', .7, 7], ['cochre', 1.05, 10]].forEach(([m, x, h]) => s.push(box(x - .13, 1.78, 19 - h, x + .13, 1.82, 19, m, NL))); }
    else { for (let i = 0; i < 9; i++) s.push(rod([2.1 + (i % 3)*.22, 1.56, 2 + Math.floor(i/3)*3.4], [2.1 + (i % 3)*.22, 1.94, 2 + Math.floor(i/3)*3.4], 1.7, i % 2 ? 'birch' : 'bark', NL)); s.push(box(.12, 1.54, 0, .8, 1.9, 5, 'oak'), box(.16, 1.58, 4, .76, 1.86, 5.2, 'earth', NN)); for (let i = 0; i < 6; i++) s.push(sph(.22 + i*.1, 1.66 + (i % 2)*.12, 7, 1.5, i % 3 ? 'cabbage' : 'flowers', NL)); }
    return {w: 3, h: 2, solids: s}; };
  // the breach (6x2) at stage v: the gap as the siege left it (0), then risen by courses of new pale stone behind the masons'
  // scaffold, until the wall stands whole with its own merlons and the first stone laid is set out before it (8)
  MODELS.px_breach = (lk) => { const v = Math.min(8, lk & 15), s = [], O = [42, 36, 27, 15, 7, 4, 3, 5, 12, 21, 33, 40], L = 3 + (WALL - 3)*v/8;
    for (let j = 0; j < 12; j++){ const x = j*.5, o = O[j], n = v ? Math.max(o, v === 8 ? WALL : L - (j*5 % 4)*1.7) : o; course(s, x, x + .5, o, 'stone', 40 + j);
      if (n > o + .5){ s.push(box(x, .17, o, x + .5, .83, n, 'pale')); for (let z = o + 4; z < n; z += 4.6) s.push(box(x, .825, z, x + .5, .84, z + .5, 'grey', NN)); for (let z = o + 1; z < n - 4; z += 9.2) s.push(box(x + .24, .825, z, x + .27, .84, z + 4, 'grey', NN)); }
      if (v < 8 && n < WALL - 2) s.push(obox([x + .2 + (j % 3)*.06, .5, n + 1.6], [.96, .28, 0], [-.28, .96, 0], [0, 0, 1], 4.4, 4, 1.8, n > o ? 'pale' : 'stone'));
      if (v === 8 && j % 2 === 0) s.push(box(x + .04, .56, WALL, x + .5, .84, WALL + 8, 'pale'), box(x + .02, .53, WALL + 8, x + .52, .87, WALL + 9.4, 'stone', cop)); }
    if (v < 7){ rubble(s, 2.6, 1.15, 71, 15 - v*2, .95 - v*.07); rubble(s, 3.8, 1.3, 77, Math.max(2, 9 - v), .7); }
    if (v && v < 8){ const top = L + 16; for (const x of [.7, 2.3, 3.9, 5.4]) s.push(rod([x, 1.02, 0], [x, 1.02, top], 1.1, 'newwood'), rod([x, 1.62, 0], [x, 1.62, top - 3], 1.1, 'newwood')); const lv = [Math.max(9, L - 9)]; if (lv[0] > 26) lv.push(lv[0] - 17);
      for (const z of lv){ for (let q = 0; q < 4; q++) s.push(box(.5, 1.0 + q*.17, z, 5.6 - (q % 2)*.3, 1.15 + q*.17, z + 1.2, q % 2 ? 'wood' : 'newwood')); for (const x of [.7, 2.3, 3.9, 5.4]) s.push(rod([x, .9, z - 1], [x, 1.76, z - 1], .8, 'oak', NL)); }
      s.push(rod([.7, 1.64, 2], [2.3, 1.64, lv[0]], .7, 'oak', NL), rod([5.4, 1.64, 2], [3.9, 1.64, lv[0]], .7, 'oak', NL)); for (const y of [4.6, 4.95]) s.push(rod([y, 1.94, 0], [y - .1, 1.64, lv[0] + 6], .7, 'wood')); for (let z = 3; z < lv[0] + 4; z += 4) s.push(rod([4.6 - z*.002, 1.94 - z*.007, z], [4.95 - z*.002, 1.94 - z*.007, z], .5, 'wood', NN));
      for (let i = 0; i < 4; i++) s.push(box(1.1 + i*.3, 1.2, lv[0] + 1.2, 1.34 + i*.3, 1.44, lv[0] + 4.6, 'pale')); s.push(cyl(3.2, 1.36, .15, lv[0] + 1.2, lv[0] + 5, 'oak'), cyl(3.2, 1.36, .12, lv[0] + 4.6, lv[0] + 5.3, 'mortar', NN)); }
    if (v === 0){ s.push(box(1.1, 1.6, 0, 1.18, 1.68, 15, 'oak'), box(.8, 1.62, 9, 1.5, 1.68, 15.4, 'wood'), box(.9, 1.68, 11, 1.4, 1.69, 11.7, 'soot', NN), box(.9, 1.68, 13, 1.26, 1.69, 13.7, 'soot', NN)); }
    if (v === 8){ s.push(box(2.55, 1.2, 0, 3.45, 1.75, 4, 'rstone'), box(2.65, 1.28, 4, 3.35, 1.67, 13, 'pale'), box(2.75, 1.66, 7, 3.25, 1.69, 7.8, 'gold', NN), box(2.75, 1.66, 9.4, 3.1, 1.69, 10.2, 'gold', NN)); for (let i = 0; i < 10; i++){ const a = i*.628; s.push(sph(3 + Math.cos(a)*.24, 1.48 + Math.sin(a)*.14, 14, 1.3, i % 3 ? 'leaf' : 'flowers', NL)); } for (const x of [1.2, 4.7]) s.push(cyl(x, 1.4, .2, 0, 6, 'terracotta' in MAT ? 'terracotta' : 'brick'), ell(x, 1.4, 8, .22, .22, 4, 'leaf'), sph(x + .1, 1.5, 11, 1.2, 'flowers', NL), sph(x - .1, 1.52, 9.6, 1.2, 'flowers', NL)); }
    return {w: 6, h: 2, solids: s}; };
  // the wall watch's fire: an iron basket on three legs over a ring of fallen stones, two billets waiting
  MODELS.px_wallfire = () => { const s = []; for (let i = 0; i < 9; i++){ const a = i*.698; s.push(sph(.5 + Math.cos(a)*.4, .5 + Math.sin(a)*.4, 1.4, 2.2, i % 2 ? 'stone' : 'rstone')); }
    for (const a of [.6, 2.7, 4.8]) s.push(rod([.5 + Math.cos(a)*.34, .5 + Math.sin(a)*.34, 0], [.5 + Math.cos(a)*.2, .5 + Math.sin(a)*.2, 11], .8, 'iron'));
    s.push(cone(.5, .5, .16, .3, 9, 16, 'iron'), cyl(.5, .5, .26, 15, 16.6, 'ember', NN)); for (let i = 0; i < 6; i++){ const a = i*1.05; s.push(rod([.5 + Math.cos(a)*.22, .5 + Math.sin(a)*.22, 15], [.5 - Math.cos(a)*.08, .5 - Math.sin(a)*.08, 21], 1.1, i % 2 ? 'char' : 'bark', NL)); }
    return {w: 1, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- The Halfspan */
  const D = 18;      /* (how far the deck stands over the water, as view/propart.js bridgewall) */
  // the edge a cell of the deck was broken at: the masonry stepping down to the water, a stone or two hanging; bit 2 the
  // parapet's own end, bit 3 the course to the west stands a row farther out, so its side shows too
  MODELS.px_spanlip = (lk) => { const s = [], k = lk & 3, h = q => H1(k + 3, q, 21); s.push(box(0, 0, -D, 1, .06, -.6, 'pale'));
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++){ const z = -D + i*4.4, out = .1 + (3 - i)*.05 + h(i*4 + j)*.2; s.push(box(j*.25, .02, z, j*.25 + .25, out, z + 4.3 - (i === 3 ? h(j)*3 : 0), (i + j) % 3 ? 'pale' : 'stone', i % 2 ? NL : {})); }
    if (k % 2) s.push(obox([.4 + h(1)*.3, .24, -2.4], [.9, .3, .3], [-.31, .95, 0], [-.29, -.09, .95], 4.4, 3, 1.8, 'pale')); if (k === 2) s.push(rod([.6, .1, -3], [.66, .4, -9], .5, 'iron', NL));
    s.push(ell(.3 + h(5)*.4, .2, -D + 2, .2, .08, 3, 'moss', NL));
    if (lk & 4) for (let i = 0; i < 3; i++) s.push(box(.16, 0, i*4, .84, .16 + (2 - i)*.2 + h(i)*.06, i*4 + 4, i % 2 ? 'stone' : 'pale'));
    if (lk & 8){ s.push(box(0, 0, -D, .06, 1, -.6, 'pale')); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) s.push(box(.02, j*.25, -D + i*4.4, .1 + h(i + j*5)*.14, j*.25 + .25, -D + i*4.4 + 4.3, (i + j) % 3 ? 'pale' : 'stone', i % 2 ? NL : {})); }
    return {w: 1, h: 1, solids: s}; };
  // the lone pier (10x3): cutwaters fore and aft, the springing of two arches torn off either side, turf on its head, a
  // heron's nest of sticks and the heron that will not leave it
  MODELS.px_lonepier = (lk, sd) => { const s = [], p = E(), N = 18; s.push(box(1.4, .8, -D, 8.6, 2.2, -4, 'pale')); for (const [x, q] of [[1.4, -1], [8.6, 1]]) s.push(obox([x, 1.5, -11], [.707, .707, 0], [-.707, .707, 0], [0, 0, 1], .5*K, .5*K, 7, 'pale'), obox([x, 1.5, -3.4], [.707, .707, 0], [-.707, .707, 0], [0, 0, 1], .44*K, .44*K, 1.6, 'stone'));
    s.push(box(1.3, .7, -6, 8.7, 2.3, -4, 'stone', cop)); for (let i = 0; i < N; i++){ const x = 1.5 + i*.39, h = 4 + 15*Math.sin(Math.PI*(i + 1)/(N + 1)) - H1(sd, i, 2)*6, a = .15 + H1(sd, i, 3)*.35, b = .1 + H1(sd, i, 4)*.4; s.push(box(x, 1 - a, -4, x + .39, 2 + b, h, i % 4 === 1 ? 'stone' : 'pale')); if (H1(sd, i, 5) > .4) s.push(ell(x + .2, 1.5, h, .22, .3, 1.8, 'turf', NL)); }
    for (let i = 0; i < 8; i++) s.push(ell(1.8 + i*.85, 2.22, -D + 2 + H1(sd, i, 6)*3, .3, .06, 3, 'moss', NL));
    const nx = 5.1, z = 20; for (let i = 0; i < 16; i++){ const a = i*.393; s.push(rod([nx + Math.cos(a)*.42, 1.5 + Math.sin(a)*.34, z - 1.5 + (i % 3)], [nx + Math.cos(a + 1.1)*.42, 1.5 + Math.sin(a + 1.1)*.34, z - .5 + (i % 2)], .7, i % 2 ? 'bark' : 'wicker', NL)); }
    const t = .06*(p.look || 0), dn = p.k ? -1.5 : 0, hx = nx + .16; for (const q of [-.05, .05]) s.push(rod([nx + q, 1.5, z - 1], [nx + q, 1.5, z + 8], .4, 'ochre', NN)); s.push(ell(nx - .04, 1.5, z + 10.5, .26, .12, 3.2, 'grey'), rod([nx - .24, 1.5, z + 9.5], [nx - .4, 1.5, z + 7], 1, 'grey', NL), rod([nx + .14, 1.5, z + 12], [hx + t*.5, 1.5 + t, z + 20 + dn], .9, 'pale'), ell(hx + .06 + t, 1.5 + t, z + 21.4 + dn, .1, .06, 1.3, 'pale'), rod([hx + .12 + t, 1.5 + t, z + 21.4 + dn], [hx + .36 + t, 1.5 + t*1.4, z + 20.4 + dn], .45, 'ochre', NN), rod([hx, 1.5 + t, z + 22.4 + dn], [hx - .16, 1.5 + t, z + 21.8 + dn], .4, 'black', NN));
    return {w: 10, h: 3, solids: s}; };
  // the end lamp: a tall iron lamp on what was a statue's plinth, its panes red to the river and amber to the town, its oil can
  MODELS.px_endlamp = () => { const s = []; s.push(box(.08, .08, 0, .92, .92, 4, 'stone'), box(.18, .18, 4, .82, .82, 13, 'pale'), box(.12, .12, 13, .88, .88, 15, 'stone'), box(.34, .82, 6, .66, .84, 10, 'grey', NN));
    s.push(rod([.5, .5, 15], [.5, .5, 45], 1.5, 'iron')); for (const [x, y] of [[.24, .5], [.76, .5], [.5, .24], [.5, .76]]) s.push(rod([x, y, 15], [.5, .5, 24], .7, 'iron', NL)); s.push(cyl(.5, .5, .1, 32, 33.6, 'brass', NL), box(.26, .26, 45, .74, .74, 46.6, 'iron'), box(.31, .31, 46.6, .69, .69, 56, 'lampglass', NN), box(.3, .3, 46.6, .7, .36, 56, 'pred', NN));
    for (const [x, y] of [[.3, .3], [.7, .3], [.3, .7], [.7, .7]]) s.push(rod([x, y, 46], [x, y, 57], .5, 'iron', NN)); s.push(cone(.5, .5, .34, .06, 56, 63, 'iron', {sides: 4}), sph(.5, .5, 64, 1, 'brass', NL)); for (let z = 19; z < 42; z += 5) s.push(rod([.38, .5, z], [.62, .5, z], .45, 'iron', NN)); s.push(cyl(.76, .84, .08, 0, 5, 'copper'));
    return {w: 1, h: 1, solids: s}; };
  // the salvage hoist (2x2): a braced post with its jib out over the parapet, the windlass, a dripping carved stone on the
  // hook, and what has come up already: dressed stones, bronze cramps in a tray, a statue's head
  MODELS.px_salvhoist = () => { const s = []; s.push(box(.2, .3, 0, 1.4, .56, 3, 'oak'), box(.66, .1, 0, .92, 1.2, 3, 'oak'), rod([.8, .44, 3], [.8, .44, 50], 2, 'oak'), rod([.24, .44, 3], [.8, .44, 30], 1.2, 'oak', NL), rod([.8, 1.14, 3], [.8, .44, 30], 1.2, 'oak', NL), rod([.5, .44, 44], [1.94, .44, 56], 1.6, 'wood'), rod([.8, .44, 34], [1.4, .44, 51], 1, 'oak', NL));
    s.push(cyl(1.88, .44, .1, 52, 54.4, 'iron', NL), rod([1.86, .44, 53], [1.86, .44, 25], .4, 'rope', NN), rod([1.86, .44, 53], [.8, .5, 12], .35, 'rope', NN), box(1.62, .24, 14, 1.98, .64, 23, 'pale'), box(1.6, .22, 21, 2, .66, 23, 'stone', cop), rod([1.64, .44, 23], [1.86, .44, 28], .35, 'rope', NN), rod([1.98, .44, 23], [1.86, .44, 28], .35, 'rope', NN), box(1.62, .635, 15, 1.98, .65, 17, 'moss', NN));
    s.push(rod([.62, .72, 12], [1.02, .72, 12], 3, 'wood'), rod([.56, .72, 8], [.56, .72, 16], .6, 'iron', NL), rod([1.08, .72, 8], [1.08, .72, 16], .6, 'iron', NL), box(.6, .68, 3, .66, .78, 13, 'oak'), box(.98, .68, 3, 1.04, .78, 13, 'oak'));
    for (const [x, y, z, m] of [[.1, 1.3, 0, 'pale'], [.52, 1.36, 0, 'stone'], [.28, 1.34, 5, 'pale']]) s.push(box(x, y, z, x + .38, y + .42, z + 5, m)); s.push(box(1.1, 1.3, 0, 1.7, 1.7, 2.4, 'wood')); for (let i = 0; i < 4; i++) s.push(rod([1.18 + i*.13, 1.38, 3], [1.18 + i*.13, 1.62, 3], .7, i % 2 ? 'verdigris' : 'bronze', NN));
    s.push(sph(1.6, 1.05, 3.4, 3.6, 'pale'), ell(1.66, 1.12, 3.6, .1, .1, 1.8, 'moss', NL), rod([1.68, 1.14, 4], [1.76, 1.2, 3.6], .7, 'pale', NN));
    return {w: 2, h: 2, solids: s}; };
  /* ---------------------------------------------------------------- Turfstead */
  // a hill goat about (x, y) on ground at z, facing +x (q 1) or -x (-1), its coat m; e its pose: grazing, looking, stamping
  const goat = (s, x, y, z, q, m, e, kid) => { const c = kid ? .62 : 1, dn = e.k ? -7*e.k*c : 0, lk0 = .1*(e.look || 0), hx = x + q*(.46 + (e.k ? .06 : 0))*c;
    for (const [a, b, u] of [[-.24, -.09, 0], [-.24, .09, 0], [.22, -.09, e.stamp ? 1.8 : 0], [.22, .09, 0]]) s.push(rod([x + q*a*c, y + b*c, z + u], [x + q*a*c*.94, y + b*c, z + 5.4*c], .75*c, m, NL), rod([x + q*a*c, y + b*c, z + u], [x + q*a*c, y + b*c, z + u + 1.1*c], .8*c, 'black', NN));
    s.push(ell(x, y, z + 7.6*c, .33*c, .16*c, 3.4*c, m), ell(x - q*.02, y, z + 5.6*c, .28*c, .13*c, 1.6*c, 'cream', NN), rod([x + q*.24*c, y, z + 9*c], [hx - q*.05*c, y + lk0*.6, z + 11.6*c + dn], 1.7*c, m), ell(hx, y + lk0, z + 12.4*c + dn, .14*c, .075*c, 1.6*c, m), sph(hx + q*.12*c, y + lk0, z + 11.8*c + dn, .7*c, 'cream', NN));
    s.push(rod([hx + q*.05*c, y + lk0, z + 11*c + dn], [hx + q*.06*c, y + lk0, z + 8.8*c + dn], .55*c, 'cream', NN), rod([x - q*.32*c, y, z + 9.2*c], [x - q*.42*c, y + (e.tail || 0)*.06, z + 11*c], .7*c, m, NL));
    for (const b of [-1, 1]){ s.push(rod([hx - q*.04*c, y + lk0 + b*.04*c, z + 13.2*c + dn], [hx - q*.12*c, y + lk0 + b*.15*c, z + (e.ear && b > 0 ? 11.4 : 12.6)*c + dn], .55*c, m, NN)); if (!kid) s.push(rod([hx - q*.03, y + lk0 + b*.035, z + 13.4 + dn], [hx - q*.13, y + lk0 + b*.06, z + 16.8 + dn], .55, 'grey', NL), rod([hx - q*.13, y + lk0 + b*.06, z + 16.8 + dn], [hx - q*.25, y + lk0 + b*.09, z + 17 + dn], .42, 'grey', NN)); } };
  const UG = box(-3, -3, -80, 12, 12, 0, 'earth');      /* (nothing of a hill under the ground is drawn) */
  const COAT = ['whitewash', 'bark', 'grey', 'russet', 'cream'];
  // the hill's own shape under a house or a shoulder: how high its grass stands at (x, y)
  const hillAt = (cx, cy, rx, ry, rz) => (x, y) => { const q = 1 - ((x - cx)/rx)**2 - ((y - cy)/ry)**2; return q > 0 ? rz*Math.sqrt(q) : 0; };
  // the low shoulders by which one length of the hill runs into the next, and into the swell behind it
  const skirt = (s, w, y, z) => { for (const x of [0, w]) s.push(ell(x, y, 0, 1.15, 1.6, z, 'turf', {...NL, cut: [UG]})); s.push(ell(w/2, .1, 0, w*.42, 1.1, z*.9, 'turf', {...NL, cut: [UG]})); };
  const sward = (s, h, sd, n, x0, x1, y0, y1) => { for (let i = 0; i < n; i++){ const x = x0 + (x1 - x0)*H1(sd, i, 31), y = y0 + (y1 - y0)*H1(sd, i, 32), z = h(x, y); if (z < 2) continue; const k = i % 9; if (k === 0) s.push(ell(x, y, z, .16, .12, 1.8, 'stone')); else if (k < 3) s.push(sph(x, y, z + .6, .8, k === 1 ? 'flowers' : 'cream', NN)); else s.push(ell(x, y, z, .16 + H1(sd, i, 33)*.12, .14, 1.5 + H1(sd, i, 34), k % 2 ? 'grass' : 'leaf', NN)); } };
  // the snow that lies on the hill where no hearth warms it, in soft patches on its back, never a straight edge
  const drift = (s, sd, cx, cy, rx, ry, rz, n) => { for (let i = 0; i < n; i++){ const a = 2.6 + i*2.1 + H1(sd, i, 81), q = .52 + H1(sd, i, 82)*.16; s.push(ell(cx + Math.cos(a)*rx*.2, cy - ry*.12 + Math.sin(a)*ry*.14, 0, rx*q, ry*q, rz*(1.05 + H1(sd, i, 83)*.02), 'snow', {...NL, cut: [UG]})); } };
  // a front of fieldstone set into the cut face of the hill at y, from x0 to x1, h high at its door: the stones dry-laid
  const front = (s, x0, x1, y, h, sd, dx) => { s.push(box(x0, y - .3, 0, x1, y, h, 'stone'), box(x0 - .08, y - .36, h, x1 + .08, y + .14, h + 2, 'oak')); s.push(ell((x0 + x1)/2, y - .1, h + 2, (x1 - x0)/2 + .16, .34, 2.6, 'turf'));
    for (let i = 0; i < Math.round((x1 - x0)*3.4); i++) s.push(box(x0 + .05 + H1(sd, i, 35)*(x1 - x0 - .5), y - .01, 1 + H1(sd, i, 36)*(h - 5), x0 + .28 + H1(sd, i, 35)*(x1 - x0 - .5), y + .025, 3.6 + H1(sd, i, 36)*(h - 5), i % 3 ? 'rstone' : 'grey', cop));
    s.push(box(dx - .1, y - .02, 0, dx + .72, y + .07, 20.5, 'oak'), box(dx, y, 0, dx + .62, y + .1, 18.6, ['pred', 'pgreen', 'pblue', 'ochre'][((sd % 4) + 4) % 4]), box(dx + .08, y + .1, 5, dx + .54, y + .115, 5.8, 'iron', NN), box(dx + .08, y + .1, 13, dx + .54, y + .115, 13.8, 'iron', NN), sph(dx + .52, y + .12, 9.4, .7, 'iron', NN), box(dx - .1, y, 0, dx + .72, y + .36, 1.4, 'rstone')); };
  const win = (s, x, y, z) => s.push(box(x - .06, y - .02, z - 1, x + .5, y + .05, z + 7, 'oak'), box(x, y + .02, z, x + .44, y + .06, z + 6, 'lampglass', NL), box(x + .2, y + .06, z, x + .24, y + .07, z + 6, 'oak', NN), box(x, y + .06, z + 2.8, x + .44, y + .07, z + 3.4, 'oak', NN));
  // the wing walls that hold the hill back either side of a front, stepping down as they come out
  const wing = (s, x, y, n, h) => { for (let i = 0; i < n; i++) s.push(box(x, y + i*.27, 0, x + .26, y + i*.27 + .28, h - i*h*.24, i % 2 ? 'rstone' : 'stone'), ell(x + .13, y + i*.27 + .14, h - i*h*.24, .17, .17, 1.5, 'turf', NL)); };
  // a house in the hill (6x5): its stone front in the cut, its chimney up through the grass and a goat or two at home on the roof
  MODELS.px_turfhouse = (lk, sd) => { const s = [], k = lk & 3, W0 = [3, 3.1, 2.9, 3][k], rz = [38, 35, 41, 36][k], h = hillAt(W0, 1.9, 2.95, 2.5, rz), a = E(), b = E(), f = 3.15, x0 = [1.5, 1.2, 1.7, 1.35][k], x1 = [4.5, 4.7, 4.3, 4.6][k], fh = 23;
    s.push(ell(W0, 1.9, 0, 2.95, 2.5, rz, 'turf', {cut: [UG, box(x0, f - .2, -2, x1, 6, fh + 1, 'earth')]})); s.push(ell(W0 - 1.6, 2.3, 0, 1.3, 1.6, rz*.6, 'turf', {...NL, cut: [UG, box(x0, f - .2, -2, x1, 6, 60, 'earth')]}), ell(W0 + 1.7, 1.9, 0, 1.2, 1.7, rz*.62, 'turf', {...NL, cut: [UG, box(x0, f - .2, -2, x1, 6, 60, 'earth')]}));
    front(s, x0, x1, f, fh, sd + k, [2.7, 1.7, 3.1, 2.4][k]); wing(s, x0 - .22, f - .3, 5, fh - 1); wing(s, x1 - .04, f - .3, 4 + (k & 1), fh - 2);
    if (k !== 1) win(s, k === 2 ? 2.1 : 1.8, f, 8); win(s, k === 1 ? 3.1 : 3.75, f, 8); if (k === 1) win(s, 3.95, f, 8);
    const cx = [4, 2, 2.3, 3.9][k], cz = h(cx, 1.6); s.push(cyl(cx, 1.6, .26, cz - 4, cz + 9, 'stone'), cyl(cx, 1.6, .31, cz + 9, cz + 10.6, 'rstone'), cyl(cx, 1.6, .16, cz + 10.4, cz + 13, 'terracotta' in MAT ? 'terracotta' : 'brick'), ell(cx, 1.6, cz, .46, .42, 2, 'earth', NL));
    sward(s, h, sd + 11, 30, .4, 5.6, .2, 3.1);
    const g1 = [2.2, 3.6, 3.6, 2.4][k], q = k & 1 ? -1 : 1; goat(s, g1, 1.9, h(g1, 1.9) - .6, q, COAT[(sd + k) % 5], a); if (k !== 2) goat(s, g1 + q*1.05, 2.4, h(g1 + q*1.05, 2.4) - .6, -q, COAT[(sd + k + 2) % 5], b, true);
    if (k === 0){ s.push(cyl(4.15, f + .4, .24, 0, 8, 'wood'), cyl(4.15, f + .4, .26, 5.4, 6.4, 'iron', NL), cyl(4.15, f + .4, .2, 7.4, 8.2, 'water', NN)); }
    else if (k === 1) for (let i = 0; i < 8; i++) s.push(rod([4 + (i % 4)*.15, f + .14, 1.4 + (i >> 2)*2.6], [4 + (i % 4)*.15, f + .62, 1.4 + (i >> 2)*2.6], 1.3, i % 2 ? 'birch' : 'bark', NL));
    else if (k === 2) s.push(box(1.85, f + .16, 4.6, 2.85, f + .48, 6, 'wood'), box(1.95, f + .2, 0, 2.05, f + .44, 4.6, 'oak'), box(2.65, f + .2, 0, 2.75, f + .44, 4.6, 'oak'));
    else for (const x of [1.7, 4.1]) s.push(cyl(x, f + .34, .17, 0, 4.4, 'brick'), ell(x, f + .34, 6, .2, .2, 3, 'leaf'), sph(x + .08, f + .42, 8.6, 1, 'flowers', NL), sph(x - .08, f + .4, 7.6, 1, 'flowers', NL));
    skirt(s, 6, 1.7, rz*.5); return {w: 6, h: 5, solids: s}; };
  // a bare shoulder of the same hill (5x4), rock breaking through its grass, sometimes a store dug in under a low door
  MODELS.px_turfbank = (lk, sd) => { const s = [], k = lk & 3, rz = 20 + k*3, h = hillAt(2.5, 1.9, 2.45, 1.95, rz), e = E(), cut = {cut: k & 1 ? [UG, box(1.9, 3.1, -2, 3.1, 6, 13, 'earth')] : [UG]};
    s.push(ell(2.5, 1.9, 0, 2.45, 1.95, rz, 'turf', cut), ell(1.3, 2.2, 0, 1.2, 1.3, rz*.62, 'turf', {...NL, cut: [UG]}), ell(3.8, 1.8, 0, 1.1, 1.4, rz*.66, 'turf', {...NL, cut: [UG]}));
    for (let i = 0; i < 6; i++){ const x = .9 + H1(sd, i, 41)*3.2, y = 2.2 + H1(sd, i, 42)*1.1, t = H1(sd, i, 43)*3; if ((k & 1) && x > 1.5 && x < 3.5) continue; s.push(obox([x, y, h(x, y)], [Math.cos(t), Math.sin(t), .2], [-Math.sin(t), Math.cos(t), 0], [-.2, 0, 1], 5 + H1(sd, i, 44)*3, 3.6, 2.6, i % 2 ? 'stone' : 'rstone')); }
    if (k & 1){ s.push(box(1.9, 3.1, 0, 3.1, 3.3, 12, 'stone'), box(2.18, 3.28, 0, 2.82, 3.34, 10, 'oak'), box(1.8, 3.02, 12, 3.2, 3.42, 13.6, 'oak'), ell(2.5, 3.16, 13.4, .74, .28, 2, 'turf'), sph(2.72, 3.36, 5, .6, 'iron', NN)); for (const x of [1.72, 3.04]) wing(s, x, 3.1, 2, 11); }
    drift(s, sd + 23, 2.5, 1.9, 2.45, 1.95, rz, 3); sward(s, h, sd + 21, 20, .4, 4.6, .3, 3.4); if (k > 1) goat(s, 2.3, 1.7, h(2.3, 1.7) - .6, k === 2 ? 1 : -1, ['bark', 'russet', 'grey'][sd % 3], e);
    skirt(s, 5, 1.9, rz*.6); return {w: 5, h: 4, solids: s}; };
  // the buried house (6x5) at stage v: a slide of hill with a chimney standing out of it (0), then dug clear from the west,
  // its door found first, till the whole front stands in the light with a lamp in the window and a garland on the lintel (6)
  MODELS.px_digout = (lk) => { const v = Math.min(6, lk & 7), s = [], f = 3.1, rz = 34, h = hillAt(3, 1.9, 2.95, 2.4, rz), x0 = 1.2, x1 = 4.8, dug = x0 + (x1 - x0)*Math.min(1, v/5);
    s.push(ell(3, 1.9, 0, 2.95, 2.4, rz, 'turf', {cut: [UG, box(x0, f - .2, -2, x1, 6, 25, 'earth')]}), ell(1.3, 1.8, 0, 1.2, 1.6, rz*.6, 'turf', {...NL, cut: [UG, box(x0, f - .2, -2, x1, 6, 60, 'earth')]}));
    front(s, x0, x1, f, 23, 2, 1.7); win(s, 2.8, f, 8); win(s, 3.8, f, 8); s.push(cyl(4, 1.5, .28, 26, v < 6 ? 36 : 41, 'stone')); if (v >= 6) s.push(cyl(4, 1.5, .33, 41, 42.6, 'rstone')); else s.push(obox([4.1, 1.5, 36.8], [.9, .3, .3], [-.3, .95, 0], [-.3, 0, .95], 4.4, 3.4, 1.4, 'stone')); sward(s, h, 57, 24, .4, 5.6, .2, 2.9);
    if (v < 5){ const w = x1 + .5 - dug, c = dug + w/2 + .05; s.push(ell(c, f + .35, 0, w/2 + .35, 1.4, 27 - v*1.6, 'earth', {cut: [UG]}), ell(c + w*.16, f + .1, 0, w*.4 + .2, 1.2, 30 - v*1.8, 'turf', {cut: [UG]})); for (let i = 0; i < 9; i++){ const x = dug + .1 + H1(9, i, 51)*w, y = f + .5 + H1(9, i, 52)*.8, z = 14*(1 - H1(9, i, 52)*.8); s.push(obox([x, y, z], [.9, .4, .2], [-.4, .9, 0], [-.2, 0, .98], 2.6 + H1(9, i, 53)*2, 2.4, 1.8, i % 3 ? 'stone' : 'earth')); } for (let i = 0; i < 4; i++) s.push(rod([dug + .3 + i*w*.2, f + .5, 16 - i], [dug + .5 + i*w*.2, f + 1.1, 5 + (i % 2)*3], .5, 'bark', NL)); }
    if (v < 6){ for (const x of v ? [x0 - .1, Math.min(dug + .1, x1)] : [.7]) s.push(rod([x, f + .3, 0], [x, f + .3, 23], 1.3, 'newwood')); if (v) s.push(rod([x0 - .2, f + .3, 23], [Math.min(dug + .25, x1 + .1), f + .3, 23], 1.3, 'newwood'), rod([x0 + .1, f + 1, 0], [x0, f + .3, 15], .9, 'oak', NL));
      s.push(ell(.75, f + 1.15, 0, .6, .5, 5 + v, 'earth', {cut: [UG]}), rod([1.1, f + 1.2, 0], [1.3, f + .95, 14], .6, 'wood'), box(1.0, f + 1.17, 0, 1.2, f + 1.22, 4, 'iron', NL), rod([1.5, f + 1.4, 1], [1.9, f + 1.2, 11], .6, 'wood', NL));
      s.push(box(2.5, f + 1.1, 3.4, 3.3, f + 1.6, 8, 'wood', {cut: [box(2.56, f + 1.16, 4.4, 3.24, f + 1.54, 12, 'wood')]}), ell(2.9, f + 1.35, 6.4, .34, .2, 3, 'earth', NL), cyl(3.42, f + 1.35, .16, 0, .1, 'oak'), sph(3.46, f + 1.35, 2.2, 2.2, 'oak'), rod([2.5, f + 1.16, 4], [2, f + 1.1, 5.4], .6, 'oak', NL), rod([2.5, f + 1.54, 4], [2, f + 1.6, 5.4], .6, 'oak', NL)); }
    else { wing(s, x0 - .22, f - .3, 5, 22); wing(s, x1 - .04, f - .3, 5, 22); for (let i = 0; i < 9; i++) s.push(sph(1.62 + i*.1, f + .16, 21.4 - Math.sin(i/8*Math.PI)*2.2, 1.2, i % 3 ? 'leaf' : 'flowers', NL)); s.push(box(2.86, f + .05, 9, 3.2, f + .08, 13, 'ember', NN), box(3.5, f + .2, 4.6, 4.5, f + .5, 6, 'wood'), box(3.6, f + .24, 0, 3.7, f + .46, 4.6, 'oak'), box(4.3, f + .24, 0, 4.4, f + .46, 4.6, 'oak')); }
    skirt(s, 6, 1.7, rz*.5); return {w: 6, h: 5, solids: s}; };
  // the herd's fold (5x4): hurdles on a drystone foot, a hay rack, and the goats that came down off the hill, no two alike
  MODELS.px_goatfold = (lk, sd) => { const s = [], H = 11; for (const [a, b, c, d] of [[.12, .12, 4.88, .12], [.12, .12, .12, 3.88], [4.88, .12, 4.88, 3.88], [.12, 3.88, 1.7, 3.88], [3.1, 3.88, 4.88, 3.88]]){ s.push(box(Math.min(a, c) - .1, Math.min(b, d) - .1, 0, Math.max(a, c) + .1, Math.max(b, d) + .1, 3, 'rstone')); hurdle(s, a, b, c, d, H); }
    for (const x of [1.7, 3.1]) s.push(box(x - .08, 3.8, 0, x + .08, 3.96, 17, 'oak')); s.push(rod([1.7, 3.88, 4], [2.4, 4.0, 4], .7, 'oak', NL), rod([1.7, 3.88, 10], [2.4, 4.0, 10], .7, 'oak', NL), rod([2.38, 4, 2], [2.38, 4, 12], .7, 'oak', NL)); straw(s, .5, .6, 4.4, 3.4, sd + 3, 26);
    for (const x of [1.1, 2.9]) s.push(rod([x, .42, 0], [x, .42, 13], .9, 'oak', NL)); s.push(rod([.9, .42, 13], [3.1, .42, 13], .8, 'oak'), rod([.9, .56, 6], [3.1, .56, 6], .7, 'oak', NL), ell(2, .5, 9.6, .96, .2, 3.4, 'hay')); for (let i = 0; i < 8; i++) s.push(rod([1.05 + i*.26, .6, 6], [1.05 + i*.26, .44, 13], .35, 'wood', NN));
    s.push(box(3.5, .5, 0, 4.5, .95, 4, 'stone', {cut: [box(3.58, .58, 2, 4.42, .87, 6, 'stone')]}), box(3.58, .58, 2, 4.42, .87, 3.2, 'water', NN));
    for (const [x, y, q, kid] of [[1.5, 1.15, -1], [2.7, 1.9, 1], [1.1, 2.5, 1, 1], [3.9, 2.3, -1], [2.3, 3.1, 1], [3.3, 3.05, -1, 1]]) goat(s, x, y, 1, q, COAT[(sd + x*10 | 0) % 5], E(), kid);
    s.push(cone(2.76, 1.62, .06, .03, 7.6, 10, 'brass', NN)); return {w: 5, h: 4, solids: s}; };

  /* ---------------------------------------------------------------- Merchants' Rise */
  const TC = 'terracotta' in MAT ? 'terracotta' : 'brick', arch = (s, x, y, z, w, h) => s.push(box(x, y - .02, z, x + w, y + .04, z + h, 'lampglass', NL), box(x - .06, y - .02, z - 1.2, x + w + .06, y + .08, z, 'pale', NL), box(x - .06, y - .02, z + h, x + w + .06, y + .07, z + h + 1.4, 'pale', NL), box(x + w/2 - .02, y + .04, z, x + w/2 + .02, y + .05, z + h, 'oak', NN));
  const urn = (s, x, y, z, k) => s.push(cyl(x, y, .12, z, z + 1.4, 'pale'), cone(x, y, .08, .19, z + 1.4, z + 6, TC), ell(x, y, z + 7.6, .22, .22, 3.2, k % 2 ? 'yew' : 'leaf'), ...[0, 1, 2].map(i => sph(x + Math.cos(i*2.1 + k)*.14, y + Math.sin(i*2.1 + k)*.14, z + 9 + i*.6, .9, 'flowers', NN)));
  const balus = (s, x0, y0, x1, y1, z) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L*3)); for (let i = 0; i <= n; i++) s.push(cyl(x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n, .05, z, z + 5, 'pale', NL)); s.push(rod([x0, y0, z + 5.6], [x1, y1, z + 5.6], 1.1, 'pale')); };
  // a carp under the pool's face, gone a little farther by its pose
  const carp = (s, x, y, z, e, m) => { const d = .18*(e.look || 0) + .1*(e.k || 0), t = .05*(e.tail || 0); s.push(ell(x + d, y + d*.3, z, .17, .06, .35, m, NN), rod([x + d - .15, y + d*.3, z], [x + d - .27, y + d*.3 + t + .03, z], .35, m, NN)); };
  // a merchant's villa (7x6) on its own stone terrace: a back range two floors high, two wings round an open court, a
  // pillared walk and a pool in the middle of it with carp and lilies; tile and whitewash, slate and ochre, or rose
  MODELS.px_villa = (lk, sd) => { const s = [], k = (lk & 3) % 3, wall = ['whitewash', 'ochre', 'cream'][k], rf = ['tile', 'slate', 'tile'][k], z0 = 5, e1 = E(), e2 = E(), e3 = E();
    s.push(box(.05, .05, 0, 6.95, 5.6, z0, 'pale'), box(.0, .0, z0 - 1.2, 7, 5.68, z0, 'stone', cop)); for (let i = 0; i < 3; i++) s.push(box(2.7, 5.6 + i*.13, 0, 4.3, 5.73 + i*.13, z0 - 1.3*(i + 1), 'pale', i ? NL : {}));
    s.push(box(.3, .3, z0, 6.7, 1.95, z0 + 41, wall), box(.24, .24, z0 + 20.6, 6.76, 2.0, z0 + 22, 'pale', cop), box(.26, .26, z0, 6.74, 1.99, z0 + 3, 'rstone', cop), gable(.1, .05, 6.9, 2.2, z0 + 40, z0 + 57, 'x', rf));
    for (const [a, b] of [[.3, 1.85], [5.15, 6.7]]){ s.push(box(a, 1.9, z0, b, 5.1, z0 + 22, wall), box(a - .04, 1.9, z0, b + .04, 5.14, z0 + 3, 'rstone', cop), gable(a - .16, 1.8, b + .16, 5.28, z0 + 21.4, z0 + 35, 'y', rf)); arch(s, (a + b)/2 - .3, 5.1, z0 + 6, .6, 10); s.push(sph((a + b)/2, 5.12, z0 + 27, 1.6, 'pale', NL)); }
    for (let i = 0; i < 6; i++) arch(s, .75 + i*1.0, 1.95, z0 + 26, .5, 10);      /* (the upper floor's windows over the court's roof) */
    for (let i = 0; i < 5; i++) s.push(cyl(2.05 + i*.72, 2.62, .085, z0, z0 + 16, 'pale'), box(1.93 + i*.72, 2.5, z0 + 15.4, 2.17 + i*.72, 2.74, z0 + 17, 'pale', NL)); s.push(box(1.85, 2.5, z0 + 17, 5.15, 2.74, z0 + 19, 'pale'), obox([3.5, 2.3, z0 + 21.4], [1, 0, 0], [0, .97, -.24], [0, .24, .97], 1.72*K, .5*K, 1.1, rf)); s.push(box(3.16, 1.95, z0, 3.84, 2.01, z0 + 17, 'oak'), box(3.47, 2.01, z0, 3.53, 2.03, z0 + 17, 'iron', NN));
    const px0 = 2.35, px1 = 4.65, py0 = 3.3, py1 = 4.7; s.push(box(px0 - .16, py0 - .16, z0, px1 + .16, py1 + .16, z0 + 2.2, 'pale', {cut: [box(px0, py0, z0 - 2, px1, py1, z0 + 9, 'pale')]}), box(px0, py0, z0 - 2, px1, py1, z0 + .8, 'water', NL)); carp(s, 3, 3.8, z0 + .9, e1, 'pumpkin'); carp(s, 4, 4.2, z0 + .9, e2, 'cream'); carp(s, 3.4, 4.45, z0 + .9, e3, 'apple'); for (const [x, y] of [[2.6, 3.5], [4.4, 3.55], [2.7, 4.45]]) s.push(ell(x, y, z0 + 1, .15, .13, .3, 'leaf', NN), sph(x + .05, y, z0 + 1.6, .7, 'blossom', NN));
    urn(s, 2.15, 5.2, z0, 1); urn(s, 4.85, 5.2, z0, 2); if (k === 0) for (let i = 0; i < 12; i++) s.push(ell(.45 + (i % 4)*.36, 5.13, z0 + 4 + i*1.5, .2, .07, 2.6, i % 3 ? 'leaf' : 'blossom', NL)); if (k === 1) s.push(cyl(6.3, .9, .2, z0 + 48, z0 + 63, 'brick'), cyl(1, .9, .2, z0 + 48, z0 + 63, 'brick')); if (k === 2){ s.push(box(2.9, 1.9, z0 + 22, 4.1, 2.42, z0 + 23.4, 'pale')); balus(s, 2.95, 2.38, 4.05, 2.38, z0 + 23.4); } if (k !== 1) s.push(cyl(5.9, .8, .2, z0 + 48, z0 + 62, 'brick'), cyl(5.9, .8, .25, z0 + 62, z0 + 63.4, 'pale', NL));
    return {w: 7, h: 6, solids: s}; };
  // the turret house (5x5): a tall narrow house, a round stair turret at its corner under a cone of slate, a rose up it
  MODELS.px_turrethouse = (lk, sd) => { const s = [], k = lk & 1, z0 = 5, wall = k ? 'cream' : 'plaster', rf = k ? 'tile' : 'slate'; s.push(box(.05, .05, 0, 4.95, 4.6, z0, 'pale'), box(0, 0, z0 - 1.2, 5, 4.66, z0, 'stone', cop)); for (let i = 0; i < 3; i++) s.push(box(2.6, 4.6 + i*.13, 0, 3.7, 4.73 + i*.13, z0 - 1.3*(i + 1), 'pale', i ? NL : {}));
    s.push(box(.4, .4, z0, 4.6, 3.2, z0 + 43, wall), box(.34, .34, z0, 4.66, 3.26, z0 + 4, 'rstone', cop), box(.34, .34, z0 + 21.6, 4.66, 3.26, z0 + 23, 'pale', cop), gable(.2, .15, 4.8, 3.45, z0 + 42, z0 + 64, 'x', rf));
    for (const x of [2.55, 3.55]){ arch(s, x, 3.2, z0 + 27, .55, 11); if (x > 3) arch(s, x, 3.2, z0 + 7, .55, 10); } s.push(box(2.4, 3.18, z0, 3.12, 3.27, z0 + 18.6, 'pale'), box(2.48, 3.2, z0, 3.04, 3.3, z0 + 17.4, k ? 'pblue' : 'pred'), sph(2.95, 3.32, z0 + 8.6, .7, 'gold', NN)); arch2(s, z0);
    function arch2(q, z){ for (const y of [1, 2.1]) q.push(box(4.58, y, z + 27, 4.64, y + .5, z + 38, 'lampglass', NL), box(4.58, y - .06, z + 25.8, 4.68, y + .56, z + 27, 'pale', NL), box(4.58, y, z + 8, 4.64, y + .5, z + 18, 'lampglass', NL)); }
    const tx = 1.15, ty = 3.2; s.push(cyl(tx, ty, .92, z0, z0 + 60, wall), cyl(tx, ty, .98, z0, z0 + 4, 'rstone', cop), cyl(tx, ty, .98, z0 + 21.6, z0 + 23, 'pale', cop), cyl(tx, ty, 1, z0 + 58, z0 + 61, 'pale'), cone(tx, ty, 1.12, .05, z0 + 61, z0 + 91, 'slate'), cyl(tx, ty, .035, z0 + 90, z0 + 99, 'gold', NL), box(tx, ty - .02, z0 + 94, tx + .5, ty + .02, z0 + 98.6, k ? 'pblue' : 'crimson', NN));
    for (const [a, z] of [[.6, 10], [1.2, 28], [.75, 45], [1.9, 46]]){ const x = tx + Math.cos(a)*.92, y = ty + Math.sin(a)*.92; s.push(obox([x, y, z0 + z], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], [Math.cos(a), Math.sin(a), 0], 2.6, 4.4, .6, 'pale', NL), obox([x + Math.cos(a)*.02, y + Math.sin(a)*.02, z0 + z], [-Math.sin(a), Math.cos(a), 0], [0, 0, 1], [Math.cos(a), Math.sin(a), 0], 1.8, 3.5, .8, 'lampglass', NN)); }
    for (let i = 0; i < 16; i++){ const a = 1.45 + H1(sd, i, 61)*.75, z = z0 + 1 + i*2.1; s.push(ell(tx + Math.cos(a)*.95, ty + Math.sin(a)*.95, z, .17, .1, 2.4, i % 4 ? 'leaf' : 'yew', NL)); if (i % 2) s.push(sph(tx + Math.cos(a)*1.04, ty + Math.sin(a)*1.04, z + 1, 1, 'apple', NN)); }
    s.push(cyl(4, 1.2, .22, z0 + 54, z0 + 72, 'brick'), cyl(4, 1.2, .27, z0 + 72, z0 + 73.6, 'pale', NL)); urn(s, 4.4, 4.2, z0, 1); balus(s, 3.9, 4.48, 4.85, 4.48, z0); return {w: 5, h: 5, solids: s}; };
  // the long pool (5x3) of the common garden: a stone rim to sit on, a little bronze heron spouting, carp and lilies
  MODELS.px_longpool = (lk, sd) => { const s = [], a = E(), b = E(), c = E(), d = E(); s.push(box(.05, .05, 0, 4.95, 2.95, 1.6, 'pale'), box(.3, .3, 1.6, 4.7, 2.7, 6, 'stone', {cut: [box(.62, .62, -4, 4.38, 2.38, 20, 'pale')]}), box(.24, .24, 5.2, 4.76, 2.76, 6.6, 'pale', {cut: [box(.62, .62, -4, 4.38, 2.38, 20, 'pale')]}), box(.62, .62, 1, 4.38, 2.38, 4.6, 'water', NL));
    s.push(cyl(2.5, 1.5, .24, 2, 8, 'pale'), rod([2.46, 1.5, 8], [2.46, 1.5, 14], .5, 'bronze'), ell(2.46, 1.5, 16, .22, .1, 2.6, 'bronze'), rod([2.6, 1.5, 17], [2.74, 1.5, 24], .8, 'bronze'), rod([2.74, 1.5, 24], [3.04, 1.5, 23], .6, 'bronze', NL)); for (let i = 0; i < 5; i++) s.push(sph(3.08 + i*.05, 1.5, 22 - i*i*1.1 - (a.k ? .7 : 0), .55, 'water', NN)); s.push(ell(3.34, 1.5, 4.7, .16 + (a.k ? .06 : 0), .13, .3, 'cream', NN));
    carp(s, 1.3, 1.1, 4.7, a, 'pumpkin'); carp(s, 1.9, 1.95, 4.7, b, 'apple'); carp(s, 3.7, 1.0, 4.7, c, 'cream'); carp(s, 3.8, 1.95, 4.7, d, 'pumpkin'); for (let i = 0; i < 7; i++){ const x = .85 + H1(sd, i, 71)*3.2, y = i % 2 ? .82 : 2.15; s.push(ell(x, y, 4.8, .15, .12, .35, i % 3 ? 'leaf' : 'yew', NN)); if (i % 3 === 0) s.push(sph(x, y, 5.6, .9, 'blossom', NN)); }
    return {w: 5, h: 3, solids: s}; };
  // the feast table (6x2): white linen to the ground, candlesticks and covered dishes, a boar's head, fruit piled high, and
  // the poles with their strings of lamps over it
  MODELS.px_feasttable = (lk, sd) => { const s = [], e = E(); s.push(box(.7, .6, 0, 5.3, 1.4, 9.4, 'whitewash'), box(.64, .54, 9.4, 5.36, 1.46, 10.4, 'cream')); for (let i = 0; i < 9; i++) s.push(rod([.9 + i*.52, 1.42, 9.4], [.94 + i*.52, 1.45, .4], .55, 'cream', NN)); s.push(box(.64, .86, 10.4, 5.36, 1.14, 10.7, 'crimson', NN), box(2.7, 1.4, 1, 3.3, 1.43, 9.4, 'crimson', NN));
    for (const x of [1.3, 3, 4.7]) s.push(cyl(x, 1, .1, 10.6, 11.4, 'gold', NL), rod([x, 1, 11], [x, 1, 16], .5, 'gold', NL), rod([x - .16, 1, 15], [x + .16, 1, 15], .4, 'gold', NN), ...[-.16, 0, .16].map(q => rod([x + q, 1, 15.4], [x + q, 1, 18.6], .5, 'cream', NN)), ...[-.16, 0, .16].map(q => sph(x + q, 1, 19.6, .6, 'fire', NN)));
    s.push(ell(2.1, 1, 11, .36, .22, .8, 'gold'), ell(2.1, 1, 13, .26, .16, 2.4, 'bread'), cone(2.36, 1, .07, .04, 12, 14, 'bread', NN), sph(2.44, 1, 12.4, .7, 'apple', NN), ell(3.9, 1, 11, .3, .22, .8, 'gold')); for (let i = 0; i < 10; i++) s.push(sph(3.76 + (i % 4)*.1, .9 + (i % 3)*.09, 12 + (i >> 2)*1.3, 1, ['apple', 'pumpkin', 'purple', 'cabbage'][i % 4], NL));
    for (let i = 0; i < 8; i++) for (const y of [.68, 1.32]) s.push(cyl(.95 + i*.58, y, .09, 10.4, 11, i % 3 ? 'pale' : 'gold', NN), cyl(1.15 + i*.58, y + (y < 1 ? .06 : -.06), .035, 10.4, 12.8, 'gold', NN));
    for (const x of [.22, 5.78]) s.push(rod([x, 1, 0], [x, 1, 34], 1, 'oak'), cone(x, 1, .18, .1, 0, 3, 'stone'), sph(x, 1, 35, 1.4, 'gold', NL)); for (let i = 0; i < 12; i++){ const t = (i + .5)/12, x = .22 + 5.56*t, z = 33 - Math.sin(t*Math.PI)*7; s.push(rod([.22 + 5.56*i/12, 1, 33 - Math.sin(i/12*Math.PI)*7], [.22 + 5.56*(i + 1)/12, 1, 33 - Math.sin((i + 1)/12*Math.PI)*7], .25, 'rope', NN)); if (i % 2) s.push(sph(x + .03*(e.tail || 0), 1, z - 2.2, 1.6, ['pred', 'ochre', 'pblue'][i % 3], NL), sph(x + .03*(e.tail || 0), 1, z - 2.4, .9, 'lampglass', NN)); }
    return {w: 6, h: 2, solids: s}; };
  // the painter's easel (2x2) at the pool's side: the canvas with a hero half painted on it, the stool, the paint box
  MODELS.px_easel = (lk, sd) => { const s = [], U = [1, 0, 0], V = [0, -.2, .98], W = [0, .98, .2]; for (const x of [.3, 1.1]) s.push(rod([x, .84, 0], [.7 + (x - .7)*.3, .44, 27], .8, 'oak')); s.push(rod([.7, .08, 0], [.7, .46, 25], .8, 'oak', NL), box(.24, .74, 8, 1.16, .92, 9.2, 'wood'));
    s.push(obox([.7, .68, 17.6], U, V, W, .4*K, 8.6, .5, 'canvas'), obox([.7, .71, 17.6], U, V, W, .33*K, 7.4, .35, 'pblue', NN), obox([.7, .73, 14.4], U, V, W, 4, 3.4, .3, 'crimson', NN), obox([.7, .725, 19.6], U, V, W, 1.7, 2.1, .4, 'skin', NN), obox([.7, .715, 21.6], U, V, W, 2, 1, .5, 'russet', NN), obox([.42, .745, 13], U, V, W, 1.6, 2.6, .2, 'canvas', NN));
    s.push(cyl(1.5, 1.3, .2, 6, 7.2, 'wood'), ...[0, 2.1, 4.2].map(a => rod([1.5 + Math.cos(a)*.2, 1.3 + Math.sin(a)*.2, 0], [1.5 + Math.cos(a)*.1, 1.3 + Math.sin(a)*.1, 6], .5, 'oak', NL)), box(.2, 1.3, 0, .8, 1.7, 3, 'oak'), box(.2, 1.26, 3, .8, 1.32, 7, 'oak', NL)); for (let i = 0; i < 6; i++) s.push(sph(.28 + i*.09, 1.5, 3.4, .75, ['crimson', 'pblue', 'ochre', 'whitewash', 'pgreen', 'purple'][i], NN)); s.push(ell(1.5, 1.3, 7.6, .16, .11, .4, 'wood', NN)); for (let i = 0; i < 3; i++) s.push(rod([1.42 + i*.07, 1.3, 7.8], [1.36 + i*.13, 1.14, 11], .25, 'wood', NN));
    return {w: 2, h: 2, solids: s}; };
  /* ============ Orrinsrest (24 Dec): the cloister of small holy things ============ */
  // a lean-to roof of slates along x, from its high back (y0, z0) to its eave (y1, z1), courses stepped and a few slates slipped
  const leanTo = (s, x0, x1, y0, z0, y1, z1, sd) => { const dy = (y1 - y0)*K, dz = z0 - z1, L = Math.hypot(dy, dz), c = dy/L, n = -dz/L, N = 6, V = [0, c, n], W = [0, -n, c];
    for (let i = 0; i < N; i++){ const t = (i + .5)/N, jut = hh(sd, i, 7) < .3 ? .05 : 0; s.push(obox([(x0 + x1)/2 + jut, y0 + (y1 - y0)*t, z0 - dz*t + (i % 2 ? .3 : 0)], [1, 0, 0], V, W, (x1 - x0)*K/2 + 1, L/N/2 + .7, 1 + (i % 2)*.25, 'slate', i ? NL : {})); }
    for (let i = 0; i < 5; i++) if (hh(sd, i, 9) < .55){ const t = .2 + hh(sd, i, 10)*.7; s.push(ell(x0 + (x1 - x0)*hh(sd, i, 11), y0 + (y1 - y0)*t, z0 - dz*t + 1.4, .16, .12, 1, 'moss', NN)); }
    s.push(rod([x0, y0, z0 + 1], [x1, y0, z0 + 1], 1.3, 'pale', NL)); };
  // a pair of slim columns on one base under one capital
  const pair = (s, x, y) => { s.push(box(x - .13, y - .17, 0, x + .13, y + .17, 6.5, 'stone'), box(x - .16, y - .2, 6.5, x + .16, y + .2, 7.8, 'pale', NL)); for (const d of [-.08, .08]) s.push(cyl(x, y + d, .062, 7.8, 18, 'pale')); s.push(box(x - .11, y - .17, 17.6, x + .11, y + .17, 18.8, 'pale', NL), box(x - .15, y - .2, 18.8, x + .15, y + .2, 20.2, 'pale')); };
  // the cloister walk (4x2, set end to end): its back wall, the lean-to roof, a low wall with paired columns and round
  // arches to the garth; look 0 plain, 1 a saint's niche with a lamp, 2 a long bench with a cushion left on it, 3 ivy over it
  MODELS.px_cloisterwalk = (lk, sd) => { const s = [], v = lk & 3, H = 30;
    s.push(box(0, .06, 0, 4, .3, H + 6, 'stone', v === 1 ? {cut: [ell(2, .3, 16, .34, .2, 9)]} : {}), box(0, .04, 0, 4, .36, 3, 'rstone', NL), box(0, .3, 17, 4, .33, 18.2, 'pale', NL));
    for (let i = 0; i < 9; i++) s.push(box(.2 + H1(sd, i, 1)*3.3, .295, 4 + H1(sd, i, 2)*24, .5 + H1(sd, i, 1)*3.3, .325, 6.4 + H1(sd, i, 2)*24, i % 3 ? 'rstone' : 'pale', NN));
    s.push(box(0, 1.52, 0, 4, 1.84, 5.4, 'stone'), box(0, 1.48, 5.2, 4, 1.88, 6.5, 'pale', NL));
    const cuts = [0, 1, 2, 3].map(k => ell(k + .5, 1.7, 20, .36, 1, 7.4)); s.push(box(0, 1.56, 20, 4, 1.84, H - 1.5, 'stone', {cut: cuts}), box(0, 1.5, H - 1.7, 4, 1.9, H, 'pale', NL));
    for (let k = 0; k < 4; k++){ pair(s, k + (k ? 0 : .16), 1.68); s.push(box(k + .46, 1.82, 26.4, k + .54, 1.89, 29, 'pale', NN)); } pair(s, 3.84, 1.68);
    leanTo(s, 0, 4, .2, H + 7, 1.95, H, sd);
    if (v === 1) s.push(cyl(2, .3, .1, 9.4, 15.5, 'pale'), sph(2, .32, 17, 1.7, 'pale'), box(1.6, .26, 7.4, 2.4, .5, 9, 'pale', NL), sph(2.2, .44, 10.2, 1.1, 'lampglass', NN), ...[0, 1, 2].map(i => sph(1.72 + i*.11, .46, 9.8, 1, ['crimson', 'ochre', 'purple'][i], NN)));
    if (v === 2) s.push(box(.7, .36, 6.4, 3.3, .8, 8, 'oak'), ...[.9, 2, 3.1].map(x => box(x - .08, .4, 0, x + .08, .76, 6.4, 'oak', NL)), box(1.3, .42, 8, 1.8, .76, 9.6, 'pblue', NL), box(2.6, .46, 8, 2.86, .72, 8.8, 'crimson', NN));
    if (v === 3) for (let i = 0; i < 26; i++){ const t = H1(sd, i, 3), z = 4 + H1(sd, i, 4)*30*(1 - Math.abs(t - .6)); s.push(sph(2.3 + t*1.65, 1.86 + H1(sd, i, 5)*.08, z, 1.5 + H1(sd, i, 6)*1.6, i % 4 ? 'yew' : 'leaf', NN)); }
    return {w: 4, h: 2, solids: s}; };
  // the corner of the walk (2x2): two back walls, a square pier to the garth, a hipped roof with a small bell under a cap
  MODELS.px_cloistercorner = (lk, sd) => { const s = [], H = 30;
    s.push(box(0, .06, 0, 2, .3, H, 'stone'), box(.06, 0, 0, .3, 2, H, 'stone'), box(0, .04, 0, 2, .36, 3, 'rstone', NL), box(.04, 0, 0, .36, 2, 3, 'rstone', NL));
    s.push(box(1.46, 1.46, 0, 1.9, 1.9, H - 1.5, 'stone'), box(1.42, 1.42, 0, 1.94, 1.94, 4, 'rstone', NL), box(1.42, 1.42, 19, 1.94, 1.94, 20.4, 'pale', NL), box(1.4, 1.4, H - 1.8, 1.96, 1.96, H, 'pale', NL));
    for (let i = 0; i < 5; i++) s.push(box(.01 + i*.17, .01 + i*.17, H + i*1.7, 1.99 - i*.17, 1.99 - i*.17, H + i*1.7 + 2, 'slate', i ? NL : {}));
    s.push(box(.78, .78, H + 5, 1.22, 1.22, H + 10, 'pale')); for (const [x, y] of [[.82, .82], [1.18, .82], [.82, 1.18], [1.18, 1.18]]) s.push(rod([x, y, H + 10], [x, y, H + 17], .7, 'oak'));
    s.push(ell(1, 1, H + 13, .1, .1, 2.6, 'bronze'), sph(1, 1, H + 10.8, .6, 'iron', NN), cone(1, 1, .4, .03, H + 17, H + 24, 'slate'), sph(1, 1, H + 24.6, .9, 'gold', NL));
    return {w: 2, h: 2, solids: s}; };
  // a small thing on its stand (1x1), under a glass with a lamp of its own; the look says which (sim/newplaces.js
  // SMALL_THINGS, in order), 6 the stand kept empty with a card on it
  MODELS.px_reliquary = (lk) => { const s = [], v = (lk & 7) % 7, T = 12.6;
    s.push(box(.24, .24, 0, .76, .76, 1.8, 'pale'), cyl(.5, .5, .14, 1.8, 9.6, 'stone'), cone(.5, .5, .14, .26, 9.6, 11.2, 'pale', NL), box(.2, .2, 11.2, .8, .8, T, 'oak'), box(.26, .26, T, .74, .74, T + .5, ['crimson', 'pblue', 'purple', 'pgreen', 'pblue', 'ochre', 'whitewash'][v], NN));
    const c = .5, z = T + .5;
    if (v === 0) s.push(cone(c, c, .13, .06, z, z + 3.6, 'bronze'), rod([c, c, z + 3.6], [c, c, z + 6.4], .6, 'oak', NL), rod([.6, .62, z + .3], [.55, .58, z + 2.4], .25, 'soot', NN));
    if (v === 1) s.push(box(.3, .36, z, .7, .66, z + 1.5, 'cream'), box(.32, .38, z + 1.5, .5, .64, z + 2, 'whitewash', NN), rod([.5, .34, z + 1.7], [.5, .72, z + 1.4], .3, 'crimson', NN));
    if (v === 2) s.push(cyl(c, c, .11, z, z + 1.4, 'iron'), cyl(c, c, .085, z + 1.4, z + 4.4, 'lampglass', NN), cone(c, c, .1, .02, z + 4.4, z + 6, 'iron', NL), ell(c, c, z + 6.6, .07, .02, 1.3, 'iron', NN));
    if (v === 3) s.push(rod([c, c, z], [c, c, z + 3.4], 1.3, 'wood'), box(.41, .46, z + 3, .6, .55, z + 5, 'wood'), ...[.43, .48, .53, .58].map((x, i) => rod([x, .5, z + 5], [x, .5, z + 7 + (i % 3 ? .8 : 0)], .5, 'wood', NN)), rod([.4, .5, z + 3.8], [.33, .5, z + 5.4], .5, 'wood', NN));
    if (v === 4) s.push(ell(.5, .54, z + 1, .11, .2, 1.1, 'russet'), cyl(.5, .42, .09, z + 1, z + 3.4, 'russet', NL), box(.44, .6, z + 1.5, .54, .68, z + 2, 'ochre', NN), rod([.44, .5, z + 2.2], [.56, .5, z + 2.2], .25, 'cream', NN));
    if (v === 5) s.push(cone(c, c, .09, .13, z, z + 3.8, 'pblue'), cyl(c, c, .1, z + 3.6, z + 3.9, 'soot', NN), rod([.64, c, z + 1], [.7, c, z + 2.8], .45, 'pblue', NN), box(.56, .58, z + 3, .64, .66, z + 4, 'cream', NN));
    if (v === 6) s.push(obox([.5, .54, z + 1.6], [1, 0, 0], [0, .5, .86], [0, -.86, .5], 4, 2, .3, 'cream'), rod([.36, .66, z + 1.1], [.58, .66, z + 1.1], .2, 'soot', NN), rod([.36, .6, z + 1.9], [.64, .6, z + 1.9], .2, 'soot', NN));
    else for (const [x, y] of [[.24, .24], [.76, .24], [.24, .76], [.76, .76]]) s.push(rod([x, y, T], [x, y, T + 9.4], .35, 'brass', NN));
    if (v !== 6) for (const [x0, y0, x1, y1] of [[.24, .24, .76, .24], [.76, .24, .76, .76], [.76, .76, .24, .76], [.24, .76, .24, .24]]) s.push(rod([x0, y0, T + 9.4], [x1, y1, T + 9.4], .4, 'brass', NL), rod([x0, y0, T + 9.4], [c, c, T + 12.4], .3, 'brass', NN));
    s.push(cyl(.2, .8, .06, 0, 1, 'iron', NL), rod([.2, .8, 0], [.2, .8, T + 6.2], .4, 'iron', NL), rod([.2, .8, T + 6.2], [.36, .68, T + 7.2], .35, 'iron', NN), sph(.36, .68, T + 6, 1.1, 'lampglass', NN));
    return {w: 1, h: 1, solids: s}; };
  // Orrin asleep under his canopy (3x2): the pilgrim in stone where he sat down, his hat over his eyes, his staff by him and
  // his boots off, candles and small gifts round the step; the keepers' cat on his lap
  MODELS.px_orrinrest = (lk, sd) => { const s = [], e = E();
    s.push(box(.1, .1, 0, 2.9, 1.9, 2.6, 'rstone'), box(.3, .26, 2.6, 2.7, 1.74, 4.6, 'stone'));
    // the canopy, over his head end only
    for (const [x, y] of [[.42, .36], [1.36, .36], [.42, 1.62], [1.36, 1.62]]) s.push(box(x - .1, y - .1, 4.6, x + .1, y + .1, 6.4, 'pale', NL), cyl(x, y, .065, 6.4, 33, 'oak'));
    s.push(box(.3, .26, 32, 1.48, 1.74, 34, 'oak'), gable(.22, .18, 1.56, 1.82, 34, 43, 'y', 'slate'), rod([.89, .16, 43.4], [.89, 1.84, 43.4], 1, 'pale', NL), sph(.89, 1.84, 44.6, 1.1, 'gold', NL));
    // the tree stump he leaned on, and him
    s.push(cyl(.86, .84, .3, 4.6, 17, 'stone'), cyl(.86, .84, .26, 17, 17.6, 'pale', NL));
    s.push(ell(1.24, .94, 8, .3, .3, 4.4, 'pale'), rod([1.08, .92, 7], [1.02, .9, 15.4], 4.4, 'pale'), sph(1.0, .92, 20, 3.2, 'pale'), ell(1.05, .94, 21.8, .28, .28, 1.2, 'stone'), ell(1.03, .93, 22.8, .15, .15, 2, 'stone', NL));
    for (const y of [.8, 1.12]) s.push(rod([1.3, y, 7.4], [1.78, y, 9.6], 2, 'pale'), rod([1.78, y, 9.6], [2.2, y + (y > 1 ? .08 : -.04), 6], 1.7, 'pale'), ell(2.26, y + (y > 1 ? .08 : -.04), 6.4, .1, .07, 1.9, 'pale', NL));
    s.push(rod([1.08, 1.2, 15], [1.34, 1.26, 11], 1.5, 'pale', NL), rod([1.34, 1.26, 11], [1.5, 1.04, 10.8], 1.2, 'pale', NL), rod([.7, 1.42, 4.6], [1.2, .62, 31], .7, 'oak'), sph(1.2, .62, 31, 1.1, 'oak', NL));
    s.push(ell(2.4, .62, 5.8, .09, .16, 1.3, 'russet', NL), cyl(2.4, .55, .07, 6, 8.6, 'russet', NL), ell(2.2, .56, 5.8, .09, .15, 1.3, 'russet', NL), cyl(2.2, .5, .07, 6, 8.6, 'russet', NL));
    // the cat: she breathes, looks round, and her tail comes and goes
    const b = .4*(e.breath || 0), lx = .05*(e.look || 0); s.push(ell(1.62, .98, 12.2, .17, .13, 1.9 + b, 'ochre'), sph(1.78 + lx*.4, 1.04 + lx, 13.8, 1.35, 'ochre'), cone(1.76 + lx*.4, .99 + lx, .03, .005, 14.6, 16, 'ochre', NN), cone(1.79 + lx*.4, 1.1 + lx, .03, .005, 14.6, 16, 'ochre', NN), rod([1.46, 1.02, 12], [1.5 + .05*(e.tail || 0), 1.22, 11 + (e.tail || 0)], .5, 'ochre', NN));
    // candles in clusters, some burned to nothing, and what people left
    for (let i = 0; i < 16; i++){ const x = .5 + H1(sd, i, 21)*2, y = 1.42 + H1(sd, i, 22)*.24, z = i % 2 ? 4.6 : 2.6, y2 = i % 2 ? y : 1.8, h = .8 + H1(sd, i, 23)*2.8; s.push(cyl(x, y2, .032, z, z + h, i % 4 ? 'cream' : 'ochre', NN)); if (i % 3) s.push(sph(x, y2, z + h + .6, .55, 'lampglass', NN)); }
    for (let i = 0; i < 9; i++) s.push(sph(.3 + H1(sd, i, 24)*2.5, 1.84, 3, .8 + H1(sd, i, 25)*.5, ['crimson', 'ochre', 'purple', 'whitewash'][i % 4], NN));
    return {w: 3, h: 2, solids: s}; };

  /* ============ The Guildmoot (24 Dec): the field where every guild may camp and none may draw ============ */
  // a guild's moot tent (3x3), recoloured to the guild that has it (view/bannerart.js liveryCloth: red its field, gold its
  // trim). look 0 the flap tied open, a table and stools under the awning; 1 half shut, one lamp, the stools stacked;
  // 2 struck: the pale grass where it stood, pegs, poles and a cold fire, the pitch kept for them
  MODELS.px_moottent = (lk, sd) => { const s = [], v = (lk & 3) % 3, A = 'red', B = 'gold', Hw = 15, Hr = 37;
    if (v === 2){ for (let i = 0; i < 15; i++){ const a = i/15*6.283 + H1(sd, i, 1)*.3, q = .55 + H1(sd, i, 2)*.75; s.push(ell(1.5 + Math.cos(a)*q, 1.4 + Math.sin(a)*q*.86, 0, .42 + H1(sd, i, 3)*.2, .34 + H1(sd, i, 4)*.18, .5, i % 4 ? 'grass' : 'hay', NN)); }
      for (let i = 0; i < 12; i++){ const a = i/12*6.283 + .2, x = 1.5 + Math.cos(a)*(1.26 + H1(sd, i, 5)*.14), y = 1.45 + Math.sin(a)*(1.22 + H1(sd, i, 5)*.14); if (i % 5 === 3) continue; s.push(rod([x, y, 0], [x + Math.cos(a)*.08, y + Math.sin(a)*.08, 2.6], .5, 'oak', NL)); }
      for (let i = 0; i < 4; i++) s.push(rod([.5, .6 + i*.09, 1 + (i % 2)*1.1], [2.3, .7 + i*.08, 1 + (i % 2)*1.1], .8, i % 2 ? 'oak' : 'wood')); for (const x of [.9, 1.9]) s.push(rod([x, .52, .4], [x, .98, 2.9], .5, 'rope', NL));
      for (let i = 0; i < 3; i++) s.push(ell(2.3, 1.7, .5 + i*.8, .2 - i*.02, .17 - i*.02, .6, 'rope', NL));
      for (let i = 0; i < 8; i++){ const a = i/8*6.283; s.push(ell(1.1 + Math.cos(a)*.3, 1.95 + Math.sin(a)*.26, .3, .1, .09, 1.4, i % 2 ? 'stone' : 'rstone', NL)); } s.push(ell(1.1, 1.95, 0, .24, .2, .8, 'char', NN), rod([.98, 1.9, .8], [1.24, 2.02, 1.3], .5, 'char', NN));
      s.push(rod([2.5, .4, 0], [2.5, .4, 9], .6, 'oak'), box(2.34, .4, 6, 2.68, .44, 9, 'cream', NL)); return {w: 3, h: 3, solids: s}; }
    for (let i = 0; i < 8; i++){ const x0 = .34 + i*.29; s.push(box(x0, .34, 0, x0 + .29, 1.94, Hw, i % 2 ? B : A, {noLine: i > 0 && i < 7})); }
    s.push(gable(.22, .26, 2.78, 2.04, Hw - .6, Hr, 'x', A)); for (const x of [.8, 1.5, 2.2]) s.push(gable(x - .1, .25, x + .1, 2.05, Hw - .4, Hr + .5, 'x', B, NL));
    for (let k = 0; k < 9; k++) s.push(sph(.36 + k*.285, 2.05, Hw - .8, 1.5, k % 2 ? A : B, NL));
    s.push(box(1.1, 1.92, 0, v ? 1.36 : 1.92, 1.96, Hw - 1.6, 'soot', NL)); if (v) s.push(rod([1.4, 1.98, 1], [1.4, 1.98, Hw - 2], 1.2, B, NL), rod([1.4, 2, 7], [1.62, 2, 7.4], .3, 'rope', NN));
    else { s.push(rod([1.04, 1.98, 1], [.98, 1.98, Hw - 2], 1.7, A, NL), rod([1.98, 1.98, 1], [2.04, 1.98, Hw - 2], 1.7, A, NL));
      s.push(obox([1.5, 2.36, Hw + .6], [1, 0, 0], [0, .97, -.24], [0, .24, .97], .74*K, .36*K, .4, B)); for (const x of [.8, 2.2]) s.push(rod([x, 2.68, 0], [x, 2.68, Hw - 1], .6, 'oak')); }
    for (const x of [.24, 2.76]){ s.push(rod([x, 1.15, 0], [x, 1.15, Hr + 8], .9, 'oak'), sph(x, 1.15, Hr + 8.6, 1.1, 'brass', NL), obox([x + .22, 1.16, Hr + 5.4], [1, 0, 0], [0, 1, 0], [0, 0, 1], .2*K, .4, 1.9, x < 1 ? A : B, NL), rod([x, 1.15, Hr + 2], [x < 1 ? .02 : 2.98, .5, 0], .25, 'rope', NN), rod([x, 1.15, Hr + 2], [x < 1 ? .02 : 2.98, 2.2, 0], .25, 'rope', NN)); }
    s.push(ell(2.5, 2.1, 6.4, .2, .04, 4.8, A), ell(2.5, 2.12, 6.4, .09, .03, 2, B, NL));
    if (!v){ s.push(box(1.12, 2.3, 5.6, 1.88, 2.62, 6.6, 'oak'), box(1.2, 2.36, 0, 1.28, 2.56, 5.6, 'oak', NL), box(1.72, 2.36, 0, 1.8, 2.56, 5.6, 'oak', NL), cyl(1.36, 2.46, .06, 6.6, 8.8, 'bronze', NL), box(1.52, 2.38, 6.6, 1.76, 2.54, 7.1, 'cream', NN), cyl(.82, 2.5, .13, 3.4, 4.4, 'wood'), cyl(.82, 2.5, .05, 0, 3.4, 'oak', NL), cyl(2.24, 2.44, .13, 3.4, 4.4, 'wood'), cyl(2.24, 2.44, .05, 0, 3.4, 'oak', NL)); }
    else s.push(cyl(.74, 2.24, .13, 0, 1, 'wood', NL), cyl(.76, 2.26, .13, 1.6, 2.6, 'wood', NL), rod([.75, 2.25, 0], [.75, 2.25, 6], .4, 'oak', NL), box(1.9, 2.16, 0, 2.3, 2.44, 3.4, 'oak'));
    s.push(rod([1.7, 2.02, Hw - 1], [1.7, 2.16, Hw - 2], .3, 'iron', NN), sph(1.7, 2.18, Hw - 3.8, 1.2, 'lampglass', NN));
    return {w: 3, h: 3, solids: s}; };
  // a side of the ring (4x1, two of them with a gap between): turned posts, two ropes with rags tied on them
  MODELS.px_ringrope = (lk, sd) => { const s = [];
    for (let i = 0; i < 4; i++){ const x = .16 + i*1.22; s.push(cyl(x, .5, .075, 0, 13, 'oak'), sph(x, .5, 13.4, 1.8, 'crimson', NL), cyl(x, .5, .13, 0, 1.4, 'earth', NL)); }
    for (const z of [6.4, 11]) for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++){ const a = .16 + (i + k/4)*1.22, b = .16 + (i + (k + 1)/4)*1.22, d = t => Math.sin(t*Math.PI)*1.5; s.push(rod([a, .5, z - d(k/4)], [b, .5, z - d((k + 1)/4)], .55, 'rope', NL)); }
    for (let i = 0; i < 5; i++){ const x = .5 + H1(sd, i, 1)*3; s.push(box(x, .47, 6.4, x + .07, .53, 9.6, ['crimson', 'pblue', 'ochre', 'pgreen', 'purple'][i], NN)); }
    return {w: 4, h: 1, solids: s}; };
  // the pell (1x1): a post hacked to a waist, bound with rope, a dented pot for a head and a shield on its arm
  MODELS.px_pell = (lk) => { const s = [];
    s.push(cyl(.5, .5, .24, 0, 1.6, 'earth', NL), cyl(.5, .5, .13, 0, 9, 'oak'), cyl(.5, .5, .1, 9, 14, 'newwood', NL), cyl(.5, .5, .13, 14, 21, 'oak'), rod([.12, .5, 17], [.9, .5, 17], 1, 'oak'));
    for (const z of [5, 6.2, 7.4]) s.push(cyl(.5, .5, .145, z, z + .8, 'rope', NN)); s.push(sph(.5, .5, 23, 3, 'canvas'), ell(.5, .5, 24.6, .16, .16, 2.2, 'steel'), cyl(.5, .5, .2, 23.8, 24.5, 'steel', NL), box(.46, .34, 26, .54, .66, 28.2, 'crimson', NL));
    s.push(ell(.86, .56, 14.6, .16, .05, 4.2, lk & 1 ? 'pblue' : 'crimson'), ell(.86, .6, 14.6, .05, .04, 1.3, 'iron', NL)); return {w: 1, h: 1, solids: s}; };
  // the moot fire (2x2): a ring of stones, a kettle on its chain, and a split log on three sides, worn shiny
  MODELS.px_mootfire = (lk, sd) => { const s = []; for (let i = 0; i < 12; i++){ const a = i/12*6.283; s.push(ell(1 + Math.cos(a)*.44, 1 + Math.sin(a)*.4, .6, .11 + H1(sd, i, 1)*.03, .1, 1.7 + H1(sd, i, 2), i % 3 ? 'stone' : 'rstone', NL)); }
    s.push(ell(1, 1, 0, .38, .34, 1.2, 'char', NN)); for (let i = 0; i < 5; i++){ const a = i*1.257 + .3; s.push(rod([1 + Math.cos(a)*.32, 1 + Math.sin(a)*.28, .8], [1 - Math.cos(a)*.04, 1 - Math.sin(a)*.04, 4.4], .9, i % 2 ? 'char' : 'bark', NL)); }
    s.push(cone(1, 1, .26, .02, 1.6, 11, 'fire', {noShadow: true, noLine: true}), cone(.84, 1.1, .15, .01, 1.6, 7.6, 'ember', {noShadow: true, noLine: true}), cone(1.14, .92, .14, .01, 1.6, 8.6, 'fire', {noShadow: true, noLine: true}));
    for (const a of [.5, 2.6, 4.7]) s.push(rod([1 + Math.cos(a)*.62, 1 + Math.sin(a)*.58, 0], [1, 1, 24], .7, 'iron')); s.push(rod([1, 1, 23], [1, 1, 14], .3, 'soot', NN), ell(1, 1, 11.4, .19, .19, 3, 'iron'), cyl(1, 1, .19, 12.6, 13.6, 'soot', NL));
    for (const [x0, y0, x1, y1] of [[.3, .16, 1.7, .12], [.12, .5, .16, 1.7]]) s.push(rod([x0, y0, 3], [x1, y1, 3], 2.4, 'bark'), rod([x0, y0, 5], [x1, y1, 5], 1, 'newwood', NL)); s.push(cyl(1.76, 1.7, .05, 0, 2, 'bronze', NL), cyl(1.62, 1.8, .05, 0, 2, 'wood', NL));
    return {w: 2, h: 2, solids: s}; };
  // the peace post (1x1): a tall carved oak with every guild's ribbon nailed to it and the marshal's horn on a peg
  MODELS.px_peacepost = (lk, sd) => { const s = []; for (let i = 0; i < 6; i++) s.push(ell(.5 + Math.cos(i*1.05)*.24, .5 + Math.sin(i*1.05)*.22, .4, .13, .12, 2, i % 2 ? 'stone' : 'rstone', NL));
    s.push(box(.38, .38, 0, .62, .62, 44, 'oak')); for (const z of [9, 18, 27, 36]) s.push(box(.34, .34, z, .66, .66, z + 1.8, 'wood', NL)); s.push(cone(.5, .5, .2, .04, 44, 51, 'oak'), sph(.5, .5, 51.6, 1.2, 'gold', NL));
    const C = ['crimson', 'pblue', 'ochre', 'pgreen', 'purple', 'whitewash', 'russet']; for (let i = 0; i < 18; i++){ const z = 12 + (i*7 % 27), d = i % 2, x = .4 + H1(sd, i, 1)*.2, L = 3 + H1(sd, i, 2)*5, w = (H1(sd, i, 3) - .5)*.12; s.push(d ? rod([x, .64, z], [x + w, .7, z - L], .55, C[i % 7], NN) : rod([.64, x, z], [.7, x + w, z - L], .55, C[(i*3) % 7], NN)); }
    s.push(rod([.6, .64, 23], [.7, .72, 23.6], .4, 'iron', NN), rod([.7, .74, 23], [.52, .78, 19.4], .9, 'cream', NL), rod([.52, .78, 19.4], [.36, .78, 20.6], 1.4, 'cream', NL)); return {w: 1, h: 1, solids: s}; };

  /* ============ Barefold (24 Dec): the Ashen Cult's old camp, and the people who walked out of it ============ */
  // a length of the old black fence (4x1). look 0 standing, no two stakes alike; 1 half pulled down, a daisy painted on
  // what is left; 2 stumps, with clover come up between them
  MODELS.px_ashpale = (lk, sd) => { const s = [], v = (lk & 3) % 3, N = 13;
    for (let i = 0; i < N; i++){ const x = .16 + i*(3.68/(N - 1)), q = H1(sd, i, 1), y = .5 + (H1(sd, i, 2) - .5)*.1, lean = (H1(sd, i, 3) - .5)*.14, gone = v === 2 || v === 1 && (i*5 + (sd % 3)) % 7 < 3, H = gone ? 2 + q*4 : 25 + q*8, r = 2.5 + H1(sd, i, 4)*.7;
      const tx = x + lean*(gone ? .1 : 1), m = i % 4 === 1 ? 'soot' : 'char'; s.push(rod([x, y, 0], [tx, y, H], r, m));
      if (gone) s.push(cyl(tx, y, .075, H, H + .7, 'oak', NL)); else s.push(cone(tx, y, .1, .012, H, H + 5.5, m)); s.push(ell(x, y + .06, 0, .14, .12, 1.3, i % 3 ? 'earth' : 'grass', NL)); }
    if (v === 0) for (const z of [8, 19]) s.push(rod([.1, .6, z], [3.9, .6, z + (H1(sd, z, 5) - .5)*2], 1, 'oak', NL)); if (v === 1) s.push(rod([.1, .6, 8], [2.1, .6, 9], 1, 'oak', NL), rod([2.5, .82, .9], [3.8, .74, .9], 2.2, 'char'), rod([2.7, .96, .9], [3.7, .94, .9], 2, 'soot', NL));
    if (v === 1) for (const [fx, z] of [[.78, 15], [1.36, 11.5]]){ for (let k = 0; k < 6; k++){ const a = k*1.047; s.push(sph(fx + Math.cos(a)*.075, .63, z + Math.sin(a)*1.9, .8, 'whitewash', NN)); } s.push(sph(fx, .64, z, .8, 'ochre', NN)); }
    for (let i = 0; i < (v ? 11 : 4); i++) s.push(sph(.2 + H1(sd, i, 6)*3.6, .3 + H1(sd, i, 7)*.56, .8 + H1(sd, i, 8)*1.6, 1.1 + H1(sd, i, 9)*.7, i % 4 ? 'leaf' : 'moss', NL)); if (v === 2) for (let i = 0; i < 7; i++) s.push(sph(.3 + H1(sd, i, 10)*3.4, .5 + H1(sd, i, 11)*.4, 2.8, .7, i % 3 ? 'whitewash' : 'purple', NN));
    return {w: 4, h: 1, solids: s}; };
  // the altar that was made an oven (3x3): three steps of black stone with an arch knocked through its front and lined in
  // brick, the fire in it, the slab above where the loaves cool, a flue run up behind out of the broken idol, trays and a peel
  MODELS.px_altaroven = (lk, sd) => { const s = [], ow = 1.5, mouth = {cut: [ell(ow, 2.3, 9, .4, .7, 9.5), box(ow - .4, 1.6, 3, ow + .4, 2.9, 9)]};
    s.push(box(.12, .3, 0, 2.88, 2.7, 3, 'basalt'), box(.3, .42, 3, 2.7, 2.36, 19, 'basalt', mouth), box(.22, .34, 19, 2.78, 2.44, 21.6, 'black'), box(.28, .4, 21.6, 2.72, 2.38, 22.4, 'basalt', NL));
    s.push(box(1.04, 1.7, 3.2, 1.96, 1.8, 17, 'soot', NL)); for (let i = 0; i < 9; i++){ const a = Math.PI*(i + .5)/9; s.push(obox([ow + Math.cos(a)*.47, 2.38, 9 + Math.sin(a)*10.4], [Math.sin(a), 0, -Math.cos(a)*.7], [0, 1, 0], [Math.cos(a)*.7, 0, Math.sin(a)], 1.8, 1, 1.5, i % 2 ? 'brick' : 'russet', NL)); }
    for (const x of [ow - .47, ow + .47]) for (let k = 0; k < 3; k++) s.push(box(x - .08, 2.32, 3 + k*2.1, x + .08, 2.42, 4.9 + k*2.1, k % 2 ? 'russet' : 'brick', NL));
    s.push(box(1.1, 1.8, 3, 1.9, 2.4, 3.8, 'char', NN)); for (let i = 0; i < 7; i++) s.push(sph(1.18 + i*.107, 2.04 + H1(sd, i, 1)*.2, 4.3, 1.4, i % 3 ? 'ember' : 'char', NN));
    s.push(cone(1.5, 2.06, .18, .01, 4, 13, 'fire', NN), cone(1.28, 2.1, .13, .01, 4, 9.6, 'ember', NN), cone(1.7, 2.08, .12, .01, 4, 10.6, 'fire', NN));
    // the carving on the slab's edge, a frightening thing with a hat on
    for (const x of [.62, 2.38]) s.push(ell(x, 2.38, 12, .15, .05, 4, 'pale', NL), sph(x - .06, 2.44, 13, .7, 'soot', NN), sph(x + .06, 2.44, 13, .7, 'soot', NN), rod([x - .07, 2.44, 10], [x + .07, 2.44, 10], .4, 'soot', NN)); s.push(cyl(.62, 2.42, .16, 15.4, 16.1, 'hay', NL), ell(.62, 2.42, 16.8, .09, .08, 1.9, 'hay', NL), cyl(.62, 2.42, .098, 16.1, 16.8, 'crimson', NN));
    // the flue, out of the idol's stump
    s.push(cone(1.5, .74, .42, .26, 22, 30, 'black'), cyl(1.5, .74, .17, 29, 45, 'brick'), cyl(1.5, .74, .21, 44, 46.2, 'russet', NL), cyl(1.5, .74, .12, 46, 46.4, 'soot', NN)); for (const [x, z] of [[1.16, 26], [1.86, 25]]) s.push(rod([x, .8, z], [x + (x < 1.5 ? -.16 : .12), .84, z + 5], 1.5, 'black', NL));
    // the loaves on the slab and a tray of buns, the last of them on the step
    for (let i = 0; i < 7; i++) s.push(ell(.5 + (i % 4)*.28, 1.3 + Math.floor(i/4)*.42 + H1(sd, i, 2)*.06, 23.6, .13, .1, 1.9, i % 3 ? 'bread' : 'ochre')); s.push(box(1.9, 1.3, 22.4, 2.62, 2.1, 23, 'oak')); for (let i = 0; i < 9; i++) s.push(ell(2.02 + (i % 3)*.23, 1.46 + Math.floor(i/3)*.25, 23.5, .085, .075, 1.4, i === 4 ? 'char' : 'bread', NL));
    s.push(rod([2.84, 1.5, 1], [2.84, 1.04, 33], .7, 'newwood'), obox([2.84, 1.02, 35], [1, 0, 0], [0, 1, 0], [0, 0, 1], 2.6, .5, 4, 'newwood')); for (let i = 0; i < 5; i++) s.push(rod([.2 + (i % 3)*.13, 2.5, 3.8 + Math.floor(i/3)*1.7], [.2 + (i % 3)*.13, 2.84, 3.8 + Math.floor(i/3)*1.7], .85, i % 2 ? 'birch' : 'oak', NL));
    s.push(ell(.86, 2.78, 3, .17, .14, 3.4, 'burlap'), cyl(.86, 2.78, .06, 6, 7, 'burlap', NL)); return {w: 3, h: 3, solids: s}; };
  // a pair of shoes at (x, y, z), their size and stuff by k; toes to the front
  const shoes = (s, x, y, z, k) => { const m = ['leather', 'russet', 'bark', 'crimson', 'ochre', 'pblue'][k % 6], q = .8 + (k*7 % 5)*.09, boot = k % 4 === 1; for (const d of [-.075, .075]) s.push(ell(x + d*q, y + .06, z + .9, .058*q, .13*q, 1.2, m, NN), cyl(x + d*q, y - .03, .055*q, z + .6, z + (boot ? 4.6 : 2.2)*q, m, NN)); };
  // the rack by the way in (2x1): a pair for everyone still up in the hills, dusted each morning, a small roof over them
  MODELS.px_shoerack = (lk, sd) => { const s = []; for (const x of [.1, 1.9]) s.push(box(x - .06, .24, 0, x + .06, .36, 24, 'oak'), box(x - .06, .66, 0, x + .06, .76, 22, 'oak', NL));
    for (const z of [3, 9, 15]){ s.push(box(.08, .26, z, 1.92, .82, z + 1, z === 9 ? 'wood' : 'newwood')); for (let i = 0; i < 6; i++){ if ((i*3 + z + (sd % 5)) % 8 === 0) continue; shoes(s, .28 + i*.29, .54, z + 1, i + z + (sd % 7)); s.push(box(.26 + i*.29, .82, z - 1.6, .33 + i*.29, .84, z + .4, 'cream', NN)); } }
    s.push(box(.02, .2, 15.9, 1.98, .27, 21, 'oak', NL), obox([1, .4, 24.4], [1, 0, 0], [0, .96, -.27], [0, .27, .96], 1.08*K, .32*K, .8, 'thatch')); return {w: 2, h: 1, solids: s}; };
  // the sermon poles with a line between them and the washing out (4x1): the cloth lifts and falls in the air
  MODELS.px_bannerline = (lk, sd) => { const s = [], e = E(), a = (e.breath || 0)*.05 + (e.tail || 0)*.05; for (const x of [.2, 3.8]) s.push(rod([x, .5, 0], [x, .5, 40], 1.1, 'char'), rod([x - .3, .5, 36], [x + .3, .5, 36], .7, 'char', NL), sph(x, .5, 41, 1.5, 'iron', NL), ell(x, .5, 0, .17, .15, 1.6, 'rstone', NL), sph(x, .5, 43.2, 1.1, 'leaf', NN));
    const zAt = x => 27 - Math.sin((x - .2)/3.6*Math.PI)*2.4; for (let k = 0; k < 10; k++) s.push(rod([.2 + k*.36, .5, zAt(.2 + k*.36)], [.56 + k*.36, .5, zAt(.56 + k*.36)], .35, 'rope', NN));
    const W = [['whitewash', .42, 13], ['ochre', .3, 8], ['pblue', .36, 10], ['cream', .5, 15], ['russet', .24, 7], ['pgreen', .34, 9], ['whitewash', .22, 6]]; let x = .42; W.forEach(([m, w, h], i) => { const z = zAt(x + w/2), d = a*(1 + i % 3)*(i % 2 ? 1 : .6); s.push(obox([x + w/2, .5 + d*h*.03, z - h/4], [1, 0, 0], [0, 1, 0], [0, -d*.7, 1], w/2*K, .5, h/4, m, NL), obox([x + w/2, .5 + d*h*.1, z - h*.74], [1, 0, 0], [0, 1, 0], [0, -d*1.6, 1], w/2*K, .5, h/4, m, NL)); if (i === 3) s.push(box(x, .47, z - 15.4, x + w, .53, z - 14, 'crimson', NN)); x += w + .09; });
    s.push(cyl(1.2, .86, .17, 0, 3.4, 'wood'), ell(1.2, .86, 3.6, .15, .13, 1.6, 'cream', NL)); return {w: 4, h: 1, solids: s}; };
  // the iron masks turned up and planted (2x1): a plank on stones, five faces with thyme, sage and marigolds in them
  MODELS.px_maskpots = (lk, sd) => { const s = []; for (const x of [.3, 1.7]) s.push(box(x - .16, .3, 0, x + .16, .72, 5, 'rstone')); s.push(box(.06, .24, 5, 1.94, .78, 6.4, 'oak'));
    for (let i = 0; i < 5; i++){ const x = .26 + i*.37, z = 6.4, m = ['iron', 'soot', 'iron', 'slagrust', 'iron'][i]; s.push(cone(x, .52, .1, .17, z, z + 6, m), cyl(x, .52, .175, z + 5.4, z + 6.4, m, NL)); for (const d of [-.06, .06]) s.push(ell(x + d, .67, z + 3.8, .05, .04, 1.1, 'black', NN)); s.push(rod([x - .04, .68, z + 1.7], [x + .04, .68, z + 1.7], .4, 'black', NN));
      for (let k = 0; k < 9; k++) s.push(sph(x + (H1(sd, i*9 + k, 1) - .5)*.32, .52 + (H1(sd, i*9 + k, 2) - .5)*.28, z + 7 + H1(sd, i*9 + k, 3)*4, 1.1 + H1(sd, i*9 + k, 4)*.5, i % 2 ? 'leaf' : 'moss', NN)); if (i % 2) for (let k = 0; k < 5; k++) s.push(sph(x + (H1(sd, k, i) - .5)*.34, .6, z + 10 + H1(sd, k, 7 + i)*2.4, .8, i === 1 ? 'ochre' : 'purple', NN)); }
    s.push(cyl(1.0, .86, .1, 0, 3, 'canvas', NL)); return {w: 2, h: 1, solids: s}; };
  // the watch's lamp by the fence (1x1): one of the Cult's own braziers, turned down low and shaded towards the hills, a loaf by it
  MODELS.px_coldlamp = () => { const s = []; for (const a of [.5, 2.6, 4.7]) s.push(rod([.5 + Math.cos(a)*.34, .5 + Math.sin(a)*.32, 0], [.5 + Math.cos(a)*.1, .5 + Math.sin(a)*.1, 14], .8, 'black'));
    s.push(cone(.5, .5, .1, .27, 12, 17, 'iron'), cyl(.5, .5, .23, 16.4, 17.6, 'ember', NN), cone(.5, .52, .1, .01, 17, 22, 'fire', NN), cone(.42, .5, .07, .01, 17, 20, 'ember', NN));
    s.push(obox([.5, .2, 21], [1, 0, 0], [0, 1, 0], [0, 0, 1], .3*K, .6, 5, 'slagrust'), rod([.3, .22, 14], [.3, .2, 25], .4, 'iron', NL), rod([.7, .22, 14], [.7, .2, 25], .4, 'iron', NL)); s.push(cyl(.86, .8, .11, 0, 5, 'wood'), ell(.86, .8, 5.8, .08, .07, 1.2, 'bread', NL)); return {w: 1, h: 1, solids: s}; };
  // the wall of shoes indoors (2x1): five shelves to the ceiling, a tag on every pair, the lowest shelf's tags still blank
  MODELS.px_shoeshelf = (lk, sd) => { const s = [box(.03, .16, 0, 1.97, .24, 38, 'wood')]; for (const x of [.05, 1.95]) s.push(box(x - .05, .16, 0, x + .05, .72, 38.6, 'oak'));
    for (let r = 0; r < 5; r++){ const z = 1.4 + r*7.4; s.push(box(.06, .2, z - 1, 1.94, .74, z, 'oak')); for (let i = 0; i < 6; i++){ if (r && (i*5 + r*3 + (sd % 7)) % 11 === 0) continue; shoes(s, .26 + i*.295, .46, z, i*3 + r*5 + (sd % 9)); s.push(rod([.26 + i*.295, .74, z - .2], [.26 + i*.295, .76, z - 1.4], .2, 'rope', NN), box(.225 + i*.295, .74, z - 3, .3 + i*.295, .77, z - 1.3, r ? 'cream' : 'whitewash', NN)); } }
    s.push(box(0, .12, 38, 2, .78, 39.4, 'oak', NL)); return {w: 2, h: 1, solids: s}; };
  /* ============ The sights by the roads (28 Dec; sim/sightmap.js) ============ */
  /* the Slag Giant's own metals: brighter and plainer than the ash he stands in, so his shape is read at once */
  Object.assign(MAT, Object.fromEntries(Object.entries({px_gslag: ['#a3adbe', '#7f899c', '#5d6678', '#414858', '#292d3a'], px_grust: ['#dc9a68', '#b86f42', '#91502e', '#673722', '#3e2218'], px_giron: ['#c3ccd8', '#929dae', '#69748a', '#474f62', '#2c3140']}).map(([k, L]) => [k, {r: L.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), tex: 'rough'}])));
  Object.assign(MAT, {px_blacksand: {r: ['#5e5768', '#4d4656', '#3f3949', '#332e3c', '#28242f'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), tex: 'soil'},      /* the strand north of Saltmere */
    px_tarred: {r: ['#6d6472', '#514a59', '#3a3543', '#282531', '#1a1921'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), tex: 'grain'},      /* oak under three coats of pitch */
    px_maidstone: {r: ['#c6c8c2', '#a2a6a4', '#7d8286', '#5c6069', '#3e404c'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), tex: 'rough'}, px_dark: {r: ['#241e2c', '#1d1824', '#17131d', '#120f17', '#0d0b11'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)))}});
  // a stone's turned slab: half sizes hx, hy (tiles) and h px tall from z0, its face turned a, leaning t toward b
  const lean = (x, y, z0, hx, hy, h, a, t, b, m, o) => { const w = [Math.sin(t)*Math.cos(b), Math.sin(t)*Math.sin(b), Math.cos(t)], q = [Math.cos(a), Math.sin(a), 0], d = q[0]*w[0] + q[1]*w[1], n = Math.hypot(q[0] - d*w[0], q[1] - d*w[1], d*w[2]), u = [(q[0] - d*w[0])/n, (q[1] - d*w[1])/n, -d*w[2]/n], v = [w[1]*u[2] - w[2]*u[1], w[2]*u[0] - w[0]*u[2], w[0]*u[1] - w[1]*u[0]];
    return obox([x + w[0]*h/2/K, y + w[1]*h/2/K, z0 + w[2]*h/2], u, v, w, hx*K, hy*K, h/2, m, o); };
  const tufts = (s, w, h, n, sd, k) => { for (let i = 0; i < n; i++){ const x = .15 + H1(sd, i, k)*(w - .3), y = .15 + H1(sd, i, k + 1)*(h - .3); for (let j = 0; j < 3; j++) s.push(rod([x, y, 0], [x + (j - 1)*.07, y + .03, 2.4 + H1(sd, i*3 + j, k + 2)*2.6], .5, j % 2 ? 'leaf' : 'grass', NN)); } };
  // one of the Nine Maids (2x2): a grey stone twice a man's height, broad at the skirt and drawn in at the waist, a worn
  // head on a slant, stopped in mid step. looks 0 to 8, no two the same height, lean or turn
  MODELS.px_maid = (lk, sd) => { const s = [], v = (lk & 15) % 9, a = .5 + v*.71, b = v*2.23 + .4, t = .06 + (v*5 % 9)*.017, H = 45 + (v*7 % 9)*2.1, w = .42 + (v*4 % 5)*.03, up = (x, y, h) => [x + Math.sin(t)*Math.cos(b)*h/K, y + Math.sin(t)*Math.sin(b)*h/K];
    s.push(ell(1, 1, 0, .78, .68, 2.2, 'earth', NL), ell(1.04, 1.1, 0, .6, .5, 3, 'moss', NL));
    s.push(lean(1, 1, -1, w, w*.62, H*.36, a, t*.6, b, 'px_maidstone'));
    let [x, y] = up(1, 1, H*.3); s.push(lean(x, y, H*.3, w*.84, w*.54, H*.27, a + .16, t, b, 'px_maidstone'));
    [x, y] = up(1, 1, H*.52); s.push(lean(x, y, H*.52, w*.7, w*.5, H*.24, a + .3, t*1.5, b, 'px_maidstone'));
    [x, y] = up(1, 1, H*.74); s.push(lean(x, y, H*.73, w*.78, w*.46, H*.12, a + .42, t*2, b + .3, 'px_maidstone'));
    [x, y] = up(1, 1, H*.86); s.push(ell(x + Math.cos(b)*.06, y + Math.sin(b)*.06, H*.9, w*.5, w*.42, H*.1, 'px_maidstone'));
    for (const [z, q, m] of [[.2, .7, 'lichen'], [.47, .6, 'lichen'], [.8, .5, 'moss']]){ const p = up(1, 1, H*z); s.push(ell(p[0] + .1, p[1] + w*.38, H*z, w*q*.62, w*.3, H*.045, m, NL)); }
    tufts(s, 2, 2, 7, sd + v, 3); return {w: 2, h: 2, solids: s}; };
  // the tenth of them (4x2), long down in the grass: cracked across, half sunk, moss along her side
  MODELS.px_maidfallen = (lk, sd) => { const s = [ell(1.2, 1.05, 0, 1.02, .66, 1.8, 'earth', NL), ell(2.7, 1.12, 0, .95, .5, 1.5, 'earth', NL), ell(1.5, 1.34, 0, .8, .42, 2.8, 'moss', NL)];
    s.push(obox([1.08, .98, 5], [.985, .1, .05], [-.1, .985, .14], [-.04, -.14, .985], .76*K, .46*K, 5.6, 'px_maidstone'), obox([2.34, 1.05, 4.6], [.97, .17, -.08], [-.17, .97, -.1], [.06, .11, .985], .56*K, .4*K, 5, 'px_maidstone'), ell(3.2, 1.2, 4, .36, .32, 5, 'px_maidstone'));
    s.push(ell(1, 1.1, 10.6, .4, .24, .9, 'lichen', NL), ell(2.3, 1.1, 9.4, .3, .2, .8, 'moss', NL), ell(1.5, 1.42, 6, .4, .1, 3, 'moss', NL)); tufts(s, 4, 2, 24, sd, 5); return {w: 4, h: 2, solids: s}; };
  // the way down where she stood (2x2): turf broken round a square of old dressed stones, steps going into the dark
  MODELS.px_maidhollow = (lk, sd) => { const s = [ell(1, 1, 0, .98, .92, 1.7, 'earth', NL)]; for (let i = 0; i < 12; i++){ const a = i*.5236, q = H1(sd, i, 1); s.push(ell(1 + Math.cos(a)*.84, 1 + Math.sin(a)*.78, .6, .17 + q*.07, .15, 2 + q*1.4, i % 3 ? 'grass' : 'moss', NL)); }
    s.push(box(.36, .36, 0, 1.64, .52, 4.2, 'px_maidstone'), box(.36, .52, 0, .54, 1.5, 3.4, 'px_maidstone'), box(1.46, .52, 0, 1.64, 1.5, 3.6, 'px_maidstone'), box(.54, .52, 1.75, 1.46, 1.5, 2, 'px_dark', NN)); for (let k = 0; k < 3; k++) s.push(box(.56, 1.32 - k*.2, 2, 1.44, 1.5 - k*.2, 2.6 - k*.12, ['rstone', 'px_maidstone', 'basalt'][k], NN));
    s.push(ell(.5, .44, 4.3, .13, .08, .7, 'lichen', NN)); return {w: 2, h: 2, solids: s}; };

  // Ashlow: one long grave mound (5x3), its back sunk along the middle, the grass long on it, a kerb of stones and the marker at its head
  MODELS.px_ashmound = (lk, sd) => { const s = [ell(2.6, 1.5, 0, 2.3, 1.32, 9, 'earth', NL), ell(1.75, 1.5, 1, 1.45, 1.12, 13 + H1(sd, 1, 1)*3, 'grass', NL), ell(3.2, 1.46, 1, 1.5, 1.1, 11 + H1(sd, 2, 1)*3, 'grass', NL), ell(2.5, 1.2, 6, 1.7, .6, 6, 'moss', NL)];
    for (let i = 0; i < 14; i++){ const t = i*.449 + H1(sd, i, 3)*.2, q = H1(sd, i, 4); if (q < .28) continue; s.push(ell(2.6 + Math.cos(t)*2.2, 1.5 + Math.sin(t)*1.26, .6, .14 + q*.1, .13, 2 + q*2.4, q > .7 ? 'px_maidstone' : 'rstone', NL)); }
    const t = .1 + H1(sd, 5, 5)*.22, b = H1(sd, 6, 5)*6; s.push(lean(4.62, 1.5, -1, .3, .2, 21 + H1(sd, 7, 5)*6.5, .2, t, b, 'px_maidstone'), ell(4.62 + Math.sin(t)*Math.cos(b)*.9, 1.62, 14, .16, .08, 2.2, 'lichen', NL));
    for (let i = 0; i < 26; i++){ const x = .5 + H1(sd, i, 7)*4, y = .5 + H1(sd, i, 8)*2, d = Math.hypot((x - 2.5)/2.2, (y - 1.5)/1.2), z = d < 1 ? 12*Math.sqrt(1 - d*d) : 0; for (let j = 0; j < 2; j++) s.push(rod([x, y, z], [x + .08 + j*.09, y + .05, z + 4 + H1(sd, i, 9 + j)*4], .5, j ? 'leaf' : 'grass', NN)); } return {w: 5, h: 3, solids: s}; };
  // its standard (2x2): the pole snapped and bound again, leaning in a cairn, what is left of the cloth and the bronze head
  MODELS.px_ashstandard = (lk, sd) => { const s = [ell(1, 1, 0, .9, .82, 5, 'earth', NL)], P = z => [1 + z*.0052, 1 - z*.0036, z]; for (let i = 0; i < 11; i++){ const a = i*.571, q = H1(sd, i, 1), R = i % 3 ? .62 : .34; s.push(ell(1 + Math.cos(a)*R, 1 + Math.sin(a)*R, i % 3 ? 2 : 6, .2 + q*.08, .18, 3.4 + q*2, i % 2 ? 'rstone' : 'px_maidstone', NL)); }
    s.push(rod(P(4), P(33), 1.7, 'oak'), rod([1.21, .92, 28], [1.36, .78, 58], 1.4, 'oak'), rod(P(27), P(31), 2.4, 'iron', NL), rod(P(35), P(37), 2.2, 'iron', NL), ell(1.37, .77, 59, .1, .1, 3.2, 'px_dark', NN), rod([1.2, .92, 52], [1.5, .64, 53], .9, 'oak', NN)); return {w: 2, h: 2, solids: s}; };
  // the White Horse's hoof (3x2): the turf gone in over a hollow in the chalk, the broken edge white, a dark way under
  MODELS.px_chalkdrop = (lk, sd) => { const s = [ell(1.5, 1, 0, 1.4, .94, 1.6, 'pale', NL), ell(1.55, 1.02, .5, .94, .6, 1.5, 'px_dark', NN)]; for (let i = 0; i < 17; i++){ const a = i*.37, q = H1(sd, i, 1), w = 1.02 + q*.26; s.push(ell(1.5 + Math.cos(a)*w, 1 + Math.sin(a)*w*.64, .6, .18 + q*.13, .13 + q*.05, 2 + q*3, i % 4 === 1 ? 'grass' : 'pale', NL)); }
    for (let k = 0; k < 3; k++) s.push(ell(1.36 + k*.17, 1.3 - k*.15, 1.7, .32, .1, .8, ['pale', 'rstone', 'rstone2'][k], NN)); tufts(s, 3, 2, 9, sd, 6); return {w: 3, h: 2, solids: s}; };
  // the march's beacon (4x4): a great round hearth of dry stone, two courses high and gapped at the front, charred oak laid in it
  MODELS.px_beaconhearth = (lk, sd) => { const s = [cyl(2, 2, 1.62, 0, 9, 'px_dark'), ell(2, 2, 0, 1.98, 1.9, 2.2, 'earth', NL), ell(2, 2, 8, 1.3, 1.3, 4, 'char', NL)];
    for (let c = 0; c < 3; c++) for (let i = 0; i < 20; i++){ const a = (i + (c % 2)*.5)/20*6.2832, q = H1(sd, i, c + 2); if (c === 2 && q < .35) continue; s.push(ell(2 + Math.cos(a)*1.66, 2 + Math.sin(a)*1.66, 1.5 + c*5.2, .29 + q*.05, .2 + q*.05, 3 + q, (i + c*2) % 5 === 0 ? 'soot' : q > .6 ? 'px_maidstone' : 'rstone', c ? NL : undefined)); }
    for (let i = 0; i < 9; i++){ const a = i*.7 + H1(sd, i, 9)*.3, L = .95 + H1(sd, i, 10)*.25; s.push(rod([2 + Math.cos(a)*L, 2 + Math.sin(a)*L, 9], [2 - Math.cos(a)*.16, 2 - Math.sin(a)*.16, 25 + H1(sd, i, 11)*7], 1.7, i % 3 ? 'char' : 'oak', NL)); } return {w: 4, h: 4, solids: s}; };
  // the cellar under the beacon (2x2): one of its flags tipped back on its edge, soot-black steps going down
  MODELS.px_beacontrap = (lk, sd) => { const s = [ell(1, 1.05, 0, .97, .9, 1.4, 'earth', NL), box(.4, .5, 1.2, 1.6, 1.56, 1.5, 'px_dark', NN)]; for (const [x0, y0, x1, y1] of [[.24, .36, .42, 1.6], [1.58, .4, 1.78, 1.56], [.3, 1.52, 1.72, 1.7]]) s.push(box(x0, y0, 0, x1, y1, 2.6, 'px_maidstone', NL)); for (let k = 0; k < 3; k++) s.push(box(.44, 1.34 - k*.24, 1.5, 1.56, 1.52 - k*.24, 2.1 - k*.14, ['rstone', 'soot', 'basalt'][k], NN));
    s.push(lean(1, .32, 0, 1.24, .16, 10, 0, .24, -1.57, 'px_maidstone')); tufts(s, 2, 2, 6, sd, 6); return {w: 2, h: 2, solids: s}; };

  // the black ship (three pieces along one keel, 4 across): her tarred ribs, the broken waist of her (8x4)
  const rib = (s, x, side, h, r, sd, k) => { const p = [[x, 2, 2], [x + .03, 2 + side*.86, h*.16 + 2], [x + .07, 2 + side*1.42, h*.42], [x + .1, 2 + side*1.6, h*.72], [x + .12, 2 + side*1.52, h]], n = h < 26 ? 3 : 4; for (let i = 0; i < n; i++) s.push(rod(p[i], p[i + 1], r - i*.32, 'px_tarred', i ? NL : undefined)); const e = p[n]; s.push(ell(e[0], e[1], e[2], .09, .08, 1.6, 'char', NL)); if (H1(sd, k, 9) > .5) s.push(ell(p[2][0], p[2][1] + side*.05, h*.36, .1, .07, 2.6, 'kelp', NL)); };
  MODELS.px_blackribs = (lk, sd) => { const s = [ell(4, 2, 0, 3.95, 1.86, 2.4, 'px_blacksand', NL), rod([0, 2, 3.4], [8, 2, 2.4], 3.2, 'px_tarred')];
    for (let k = 0; k < 11; k++){ const x = .4 + k*.72, h = 58 - Math.abs(k - 3)*2.6; for (const side of [-1, 1]){ const q = H1(sd, k, side + 5); if (q < .1) continue; rib(s, x, side, q < .34 ? 16 + q*22 : h*(.86 + q*.2), 3, sd, k); } }
    // what planking she still has, low down on both sides and gapped, and a deck beam hanging
    for (const side of [-1, 1]) for (let r = 0; r < 4; r++){ const z = 7 + r*5.4, y = 2 + side*(.98 + r*.2), x0 = .2 + H1(sd, r, side + 2)*1.6, x1 = 7.9 - H1(sd, r, side + 4)*(1.4 + r*1.2); s.push(rod([x0, y, z], [x1, y + side*.04, z + .6], 2.2, r % 2 ? 'char' : 'px_tarred', NL)); }
    s.push(rod([2.6, .5, 40], [2.75, 3.3, 33], 1.8, 'px_tarred'), rod([5.5, .62, 27], [5.3, 2.5, 7], 1.7, 'px_tarred'));
    for (let i = 0; i < 12; i++) s.push(ell(.3 + H1(sd, i, 1)*7.4, .5 + H1(sd, i, 2)*3, 1.6, .2 + H1(sd, i, 3)*.22, .16, 1.5, i % 3 ? 'kelp' : 'rstone', NL)); return {w: 8, h: 4, solids: s}; };
  // her bow (4x4): the stem still reared up out of the sand, her cheeks planked to the rail, the stump of the bowsprit, chain
  MODELS.px_blackbow = (lk, sd) => { const s = [ell(1.7, 1.9, 0, 1.6, 1.2, 2.4, 'px_blacksand', NL), ell(2.7, 2.3, 0, .9, .8, 1.8, 'px_blacksand', NL), ell(.9, 2.7, 0, .8, .7, 1.6, 'px_blacksand', NL)], X = [1.1, 2.1, 2.75, 3.1, 3.3], Z = [2, 20, 44, 68, 86]; for (let i = 0; i < 4; i++) s.push(rod([X[i], 2, Z[i]], [X[i + 1], 2, Z[i + 1]], 3.7 - i*.3, 'px_tarred')); s.push(rod([3.2, 2, 78], [3.98, 2.04, 96], 2.1, 'px_tarred'), ell(3.98, 2.04, 96, .09, .09, 2, 'char', NL));
    for (const side of [-1, 1]) for (let r = 0; r < 11; r++){ const z = 6 + r*6.6, f = z/86, tip = 1.2 + Math.min(2.02, f*3.1 - Math.max(0, f - .5)*1.7), y0 = 2 + side*(1 + Math.min(.62, r*.1)), miss = H1(sd, r, side + 3); if (side > 0 && r > 6 && miss < .55) continue; const cut = miss < .3 ? .5 + miss*1.6 : 0; s.push(rod([.05 + cut, y0 - side*cut*.18, z - 2], [tip, 2 + side*.1, z + 2], 3.4, r % 4 === 3 ? 'char' : 'px_tarred', NL)); }
    for (const side of [-1, 1]) s.push(ell(2.3, 2 + side*.52, 50, .13, .06, 3.2, 'iron', NL), ell(2.32, 2 + side*.56, 50, .08, .05, 2, 'black', NN)); for (let i = 0; i < 13; i++) s.push(rod([2.34 - i*.05, 2.6 + i*.07, 48 - i*3.6], [2.3 - i*.05, 2.66 + i*.07, 45.4 - i*3.6], i % 2 ? .95 : 1.35, 'iron', NL));
    for (let i = 0; i < 7; i++) s.push(ell(.6 + H1(sd, i, 1)*2.6, 3.1 + H1(sd, i, 2)*.6, 2, .24, .16, 2.4, i % 2 ? 'kelp' : 'px_blacksand', NL)); return {w: 4, h: 4, solids: s}; };
  // her after hold (4x4), tilted, whole to the deck: the planks stove in on the seaward side and a black way in
  MODELS.px_blackhold = (lk, sd) => { const s = [ell(2, 2, 0, 1.98, 1.9, 3.4, 'px_blacksand', NL)], tilt = (y, z) => z + (2 - y)*5, HX = [1.1, 2.7], rod4 = (p, q, ...o) => rod([4 - p[0], p[1], p[2]], [4 - q[0], q[1], q[2]], ...o);
    s.push(ell(1.9, 1.9, 20, 1.6, 1.05, 21, 'px_dark', NN));
    for (const side of [-1, 1]) for (let r = 0; r < 10; r++){ const z = 3 + r*4.7, o = side*(.72 + Math.min(.82, r*.19) - Math.max(0, r - 7)*.06), y = 2 + o, m = r % 4 === 2 ? 'char' : 'px_tarred', open = side > 0 && r > 0 && r < 7, w = open ? Math.sin((r - .2)/6.6*Math.PI) : 0, mid = (HX[0] + HX[1])/2;
      const seg = (x0, x1) => s.push(rod4([x0, y - side*Math.abs(x0 - 2)*.07, tilt(y, z)], [x1, y - side*Math.abs(x1 - 2)*.07, tilt(y, z) + .8], 2.6, m, NL)); if (open){ seg(.1, mid - .84*w - H1(sd, r, 1)*.14); seg(mid + .84*w + H1(sd, r, 2)*.14, 3.8); } else seg(.06 + H1(sd, r, 3)*.1, 3.86 - (r > 8 ? .5 : 0)); }
    for (const x of [.3, 3.62]) for (const side of [-1, 1]){ let q = null; for (let r = 0; r < 6; r++){ const y = 2 + side*(.78 + Math.min(.82, r*.34)), c = [x, y, tilt(y, 2 + r*10.4)]; if (q) s.push(rod4(q, c, 1.9, 'px_tarred', NL)); q = c; } }
    // the stern board, its carving gone, and what is left of the deck: beams with the planks off them
    for (let k = 0; k < 9; k++){ const y = .72 + k*.32, hgt = 50 - Math.abs(k - 4)*1.6 - H1(sd, k, 6)*4; s.push(rod4([3.82, 2 + (y - 2)*.62, tilt(y, 4)], [3.9, y, tilt(y, hgt)], 2.3, k % 3 ? 'px_tarred' : 'char', NL)); } for (let k = 0; k < 6; k++){ const x = .5 + k*.58; s.push(rod4([x, .6, tilt(.6, 45)], [x + .02, k === 1 ? 2.1 : 3.42, tilt(k === 1 ? 2.1 : 3.42, k === 1 ? 36 : 45)], 1.5, 'px_tarred', NL)); } for (let k = 0; k < 7; k++) if (k !== 3) s.push(rod4([.4 + H1(sd, k, 7)*.9, .7 + k*.25, tilt(.7 + k*.25, 47.4)], [3.7, .7 + k*.25, tilt(.7 + k*.25, 47.6)], 1.8, k % 3 ? 'char' : 'px_tarred', NL));
    for (let i = 0; i < 6; i++) s.push(ell(.5 + H1(sd, i, 8)*3, 3.5 + H1(sd, i, 9)*.3, 2, .26, .17, 2.3, i % 2 ? 'kelp' : 'px_blacksand', NL)); s.push(rod4([1.2, 3.86, 1.6], [2.7, 3.6, 2.4], 1.6, 'px_tarred', NL)); return {w: 4, h: 4, solids: s}; };

  // Wyke Hall's stack (3x2): all that never fell. The hall's great hearth with its crest over it, the hearth of the room
  // above hanging on the bare wall, two pots, a jackdaw's nest, soot up the breast
  MODELS.px_wykestack = (lk, sd) => { const s = [], m = {cut: [ell(1.5, 1.7, 9, .66, .8, 13), box(.84, 1.2, 0, 2.16, 1.9, 9)]}, m2 = {cut: [box(1.12, 1.16, 56, 1.88, 1.7, 68)]};
    s.push(box(.1, .3, 0, 2.9, 1.5, 40, 'rstone', m), box(.84, 1.1, 0, 2.16, 1.2, 23, 'px_dark', NN), box(.02, .26, 33, 2.98, 1.66, 36.4, 'pale')); s.push(box(.34, .34, 40, 2.66, 1.4, 78, 'rstone2', m2), box(1.12, 1.08, 56, 1.88, 1.17, 68, 'px_dark', NN), box(1, 1.1, 53.6, 2, 1.6, 56, 'pale', NL)); s.push(box(.62, .4, 78, 2.38, 1.3, 116, 'rstone'), box(.52, .32, 112, 2.48, 1.4, 116, 'pale', NL), cyl(1.06, .84, .2, 116, 125, 'brick'), cyl(1.86, .84, .2, 116, 122, 'russet'));
    for (let i = 0; i < 9; i++) s.push(rod([1.7 + H1(sd, i, 1)*.34, .74 + H1(sd, i, 2)*.2, 122], [1.62 + H1(sd, i, 3)*.5, .7 + H1(sd, i, 4)*.3, 125 + H1(sd, i, 5)*3], .5, 'oak', NN)); s.push(box(1.24, 1.5, 24, 1.76, 1.6, 32, 'pale'), box(1.4, 1.6, 25.4, 1.6, 1.64, 30.6, 'crimson', NN));
    for (let i = 0; i < 15; i++){ const f = i < 9, x = 1.5 + (H1(sd, i, 11) - .5)*(f ? 1.1 : .7), z = f ? 23 : 68, L = (f ? 9 : 8)*(1 - Math.abs(x - 1.5)*(f ? 1.1 : 1.7))*(.6 + H1(sd, i, 12)*.7), y = f ? 1.5 : 1.4; if (L > 1) s.push(box(x - .05, y, z, x + .05, y + .012, z + L, i % 3 ? 'soot' : 'char', NN)); }
    for (let i = 0; i < 10; i++){ const up = i > 5, x = up ? (i % 2 ? .38 : 2.62) : .2 + H1(sd, i, 6)*2.6; s.push(ell(x, up ? 1.38 : 1.62, (up ? 42 : 2) + H1(sd, i, 7)*(up ? 30 : 7), .13, .08, 2.4, i % 3 ? 'leaf' : 'moss', NL)); }
    for (let i = 0; i < 7; i++) s.push(box((i % 2 ? .02 : 2.3) + H1(sd, i, 8)*.4, 1.62, 0, (i % 2 ? .24 : 2.52) + H1(sd, i, 8)*.4, 1.9, 2 + H1(sd, i, 9)*3.4, i % 2 ? 'rstone' : 'brick')); s.push(ell(1.5, 1.42, .4, .5, .26, 1.8, 'char', NN)); return {w: 3, h: 2, solids: s}; };
  // its grand stair (3x4): a wide flight up to a landing and nothing beyond, one newel left with its carved bird
  MODELS.px_wykestair = (lk, sd) => { const s = []; for (let k = 0; k < 9; k++){ const y0 = 3.5 - k*.3, b = H1(sd, k, 1); s.push(box(.3 + (k === 6 ? .7 : 0), .4, k*4.4, 2.7 - (b > .7 ? .4 : 0), y0, (k + 1)*4.4, k % 3 ? 'rstone' : 'rstone2', k ? NL : undefined)); if (k !== 3 && k !== 6) s.push(box(1.04 + b*.2, y0 - .3, (k + 1)*4.4, 1.96 - (k > 3 ? .3 : .06), y0 - .02, (k + 1)*4.4 + .4, k > 4 ? 'char' : 'russet', NN)); }
    s.push(box(.24, .16, 0, 2.76, .5, 41, 'rstone'), box(.12, 3.4, 0, .44, 3.74, 19, 'pale'), ell(.28, 3.57, 21.6, .13, .12, 3, 'pale'), cone(.28, 3.66, .06, .01, 22, 24.4, 'pale', NL), box(2.56, 3.4, 0, 2.88, 3.74, 8, 'pale')); for (let k = 0; k < 5; k++) if (k !== 2) s.push(cyl(.36, 3.2 - k*.42, .07, k*6 + 4, k*6 + 17, 'pale', NL)); s.push(rod([.36, 3.3, 20], [.36, 2.2, 37], 1.2, 'pale', NL));
    for (let i = 0; i < 8; i++) s.push(ell(.3 + H1(sd, i, 3)*2.5, 3.72, 1, .16, .12, 1.6 + H1(sd, i, 4)*1.6, i % 3 ? 'moss' : 'rstone', NL)); for (let i = 0; i < 6; i++) s.push(ell(2.68, .6 + i*.44, 36 - i*6.4, .1, .13, 3, 'leaf', NL)); return {w: 3, h: 4, solids: s}; };
  // its cellar (3x2): the doors thrown back, brick sides, steps into the dark
  MODELS.px_wykecellar = (lk, sd) => { const s = [box(.1, .16, 0, 2.9, 1.9, 1.6, 'rstone', NL), box(.36, .34, 1.6, 2.64, 1.66, 1.9, 'px_dark', NN)]; s.push(box(.2, .16, 0, 2.8, .36, 5, 'brick'), box(.2, .36, 0, .38, 1.7, 4.4, 'brick'), box(2.62, .36, 0, 2.8, 1.7, 4.4, 'brick')); for (let k = 0; k < 4; k++) s.push(box(.4, 1.46 - k*.2, 1.9, 2.6, 1.66 - k*.2, 2.6 - k*.12, ['rstone2', 'rstone', 'basalt', 'soot'][k], NN));
    s.push(obox([.02, 1, 9], [.34, 0, .94], [0, 1, 0], [-.94, 0, .34], 9, .62*K, 1.1, 'oak'), obox([2.98, 1, 8], [-.5, 0, .866], [0, 1, 0], [.866, 0, .5], 9, .6*K, 1.1, 'oak')); for (const y of [.6, 1.4]) s.push(obox([.0, y, 9.4], [.34, 0, .94], [0, 1, 0], [-.94, 0, .34], 8.4, 1, 1.6, 'iron', NL)); for (let i = 0; i < 6; i++) s.push(ell(.3 + H1(sd, i, 1)*2.4, 1.86, .8, .15, .1, 1.7, i % 2 ? 'moss' : 'leaf', NL)); return {w: 3, h: 2, solids: s}; };
  /* all that stands of the drowned church: a bell tower gone a little over towards the south, the fen's tide mark round its foot, the belfry open and the parapet broken */
  MODELS.px_drownedtower = (lk, sd) => { const s = [], off = z => .2*z/220, a = .47, b = 2.53, SP = 170, TOP = 250, C = (x0, y0, x1, y1, z0, z1, m, o) => { const d = off(z0); s.push(box(x0 + d, y0 + d*.5, z0, x1 + d, y1 + d*.5, z1, m, o)); };
    C(.2, .2, 2.8, 2.8, 0, 4, 'dark'); s.push(ell(2.5, 2.5, 1, .5, .5, 3, 'moss', NN), ell(.6, 2.7, 1, .4, .3, 3, 'kelp', NN), ell(2.75, .8, 1, .3, .4, 3, 'moss', NN));
    /* the shaft: courses of stone, dark and weeded as high as the water has ever stood, with a doorway where the boards come to it */
    s.push(box(a, a, 4, b, b, 30, 'stone', Object.assign({cut: [ell(1.5, 2.7, 19, .36, .5, 9), box(1.14, 2.2, 3, 1.86, 3, 19, 'dark')]}, NL)), box(1.1, 2.1, 3, 1.9, 2.3, 29, 'px_dark', NN));
    for (let k = 0; k < 16; k++){ const z = 30 + k*6; C(a, a, b, b, z, z + 6, k % 5 === 1 ? 'grey' : k % 7 === 4 ? 'pale' : 'stone', NL); }
    for (const z of [58, 92, 124]) C(a - .07, a - .07, b + .07, b + .07, z, z + 2.4, 'pale', NL);
    for (const z of [6, 34, 60, 94]) for (const [x, y] of [[a - .05, b - .22], [b - .22, b - .22], [b - .22, a - .05]]) for (let q = 0; q < 24; q += 8) C(x, y, x + .27, y + .27, z + q, z + q + 4, q % 16 ? 'pale' : 'grey', NL);
    { const w = (z, h) => { const d = off(z); s.push(box(1.4 + d, b - .04, z, 1.6 + d, b + .03 + d*.5, z + h, 'px_dark', NN), box(b - .04, 1.4 + d*.5, z, b + .03 + d, 1.6 + d*.5, z + h, 'px_dark', NN)); }; w(42, 11); w(72, 13); }
    /* the belfry: one wide round-headed opening on each side, so the bell is seen from the boards, a corbelled cornice over */
    { const d = off(140), x0 = a + d, x1 = b + d, y0 = a + d*.5, y1 = b + d*.5, w = .3, z0 = 126, z1 = 164;
      for (const [x, y] of [[x0, y0], [x1 - w, y0], [x0, y1 - w], [x1 - w, y1 - w]]) s.push(box(x, y, z0, x + w, y + w, z1, 'stone', NL));
      s.push(box(x0, y1 - w, 152, x1, y1, z1, 'stone', Object.assign({cut: [ell((x0 + x1)/2, y1, 152, .73, .7, 8)]}, NL)), box(x1 - w, y0, 152, x1, y1, z1, 'stone', Object.assign({cut: [ell(x1, (y0 + y1)/2, 152, .7, .73, 8)]}, NL)), box(x0, y0, 152, x1, y0 + w, z1, 'grey', NL), box(x0, y0, 152, x0 + w, y1, z1, 'grey', NL));
      for (let k = 0; k < 7; k++) s.push(box(x0 + .04 + k*.31, y1 - .05, z1 - 1, x0 + .18 + k*.31, y1 + .1, z1 + 3, 'grey', NL), box(x1 - .05, y0 + .04 + k*.31, z1 - 1, x1 + .1, y0 + .18 + k*.31, z1 + 3, 'grey', NL));
      s.push(box(x0 - .12, y0 - .12, z1 + 3, x1 + .12, y1 + .12, SP, 'pale', NL)); }
    /* the spire, course over course of slate: a few gone near the eaves with the battens showing, and an iron cross that has started to lean */
    for (let k = 0, n = 26; k < n; k++){ const u = k/n, z = SP + (TOP - SP)*u, d = off(z), h = 1.12*(1 - u)*(1 + .12*Math.pow(1 - u, 6)) + .03, gone = k > 3 && k < 9; C(1.5 - h, 1.5 - h, 1.5 + h, 1.5 + h, z, z + (TOP - SP)/n + .4, k % 6 === 5 ? 'grey' : 'slate', NL); if (gone) s.push(box(1.5 + d - h*.1 - .12*(k % 3), 1.5 + d*.5 + h - .05, z + .4, 1.5 + d + h*.45 + .1*(k % 2), 1.5 + d*.5 + h + .012, z + 2.6, k % 2 ? 'px_dark' : 'oak', NN)); }
    { const d = off(TOP), x = 1.5 + d, y = 1.5 + d*.5; s.push(sph(x, y, TOP, 2.2, 'verdigris', NL), rod([x, y, TOP], [x + .1, y, TOP + 15], .8, 'iron'), rod([x - .14, y + .2, TOP + 9], [x + .3, y - .2, TOP + 10.5], .8, 'iron')); }
    for (let k = 0; k < 24; k++){ const z = k < 13 ? 5 + H1(sd, k, 2)*22 : 26 + H1(sd, k, 2)*74, q = .55 + H1(sd, k, 3)*1.9, d = off(z); if (k % 3 && z < 36 && q > .85 && q < 2.15) continue; /* (never over the doorway) */ s.push(k % 3 ? ell(q + d, b + .01 + d*.5, z, .1 + H1(sd, k, 4)*.18, .05, 2 + H1(sd, k, 6)*4, k < 13 ? 'moss' : 'leaf', NN) : ell(b + .01 + d, q + d*.5, z, .05, .1 + H1(sd, k, 4)*.18, 2 + H1(sd, k, 6)*4, k < 13 ? 'kelp' : 'moss', NN)); }
    return {w: 3, h: 3, solids: s}; };
  /* the lighthouse on its rock, whole, after the real ones: about five times as high as it is broad, wide at the foot and drawing in as it rises, the lookout ring just broader than the
     tower under it, and the lamp's glass house, narrower again, under a small dome with its ball and vane. The door is a person's height: the rest is measured from it (TOWER, the painter's too) */
  MODELS.px_lighttower = (lk, sd) => { const s = [], c = 2, T6 = Math.PI*2, at = (a, r) => [c + Math.cos(a)*r, c + Math.sin(a)*r], R = towerR, H = TOWER.deck, N = 24;
    s.push(cyl(c, c, 1.86, 0, 4, 'grey'), cyl(c, c, 1.72, 4, 7, 'stone', NL));
    for (let k = 0; k < N; k++){ const z0 = 7 + (H - 7)*k/N, z1 = 7 + (H - 7)*(k + 1)/N, red = k >= 5 && k < 10 || k >= 15 && k < 20; s.push(cone(c, c, R(z0), R(z1), z0, z1, red ? 'crimson' : 'plaster', NL)); }
    for (let k = 0; k < 16; k++){ const a = (k + .5)/16*T6, [x, y] = at(a, R(H) + .08); s.push(box(x - .07, y - .07, H - 8, x + .07, y + .07, H, 'grey', NL)); }
    s.push(cone(c, c, R(H) + .04, R(H) + .2, H - 6, H, 'pale', NL), cyl(c, c, TOWER.ring, H, H + 3, 'pale'));
    for (let k = 0; k < 14; k++){ const a = k/14*T6, b = (k + 1)/14*T6, r = TOWER.ring - .06, [x, y] = at(a, r), [u, v] = at(b, r); s.push(rod([x, y, H + 3], [x, y, H + 15], .5, 'iron', NN)); for (const z of [9, 15]) s.push(rod([x, y, H + z], [u, v, H + z], .5, 'iron', NN)); }
    const L = TOWER.lamp, g0 = L - 12, g1 = L + 13; s.push(cyl(c, c, .64, H + 3, g0, 'plaster', NL), cyl(c, c, .7, g0 - 1.5, g0 + 1, 'crimson', NL));
    for (let k = 0; k < 5; k++){ const r = .24 + .2*Math.sin((k + .5)/5*Math.PI); s.push(cyl(c, c, r, g0 + 2 + k*4.2, g0 + 5.6 + k*4.2, k === 2 ? 'pale' : 'lampglass', NN)); }
    for (let k = 0; k < 10; k++){ const a = (k + .5)/10*T6, [x, y] = at(a, .58); s.push(rod([x, y, g0], [x, y, g1], .5, 'iron', NN)); }
    s.push(cyl(c, c, .72, g1, g1 + 2, 'crimson'), ell(c, c, g1 + 2, .68, .68, 13, 'crimson'), cyl(c, c, .16, g1 + 13, g1 + 17, 'iron', NL), sph(c, c, g1 + 19, 2.4, 'bronze'), rod([c, c, g1 + 21], [c, c, g1 + 33], .5, 'iron', NN), rod([c - .22, c + .22, g1 + 28], [c + .22, c - .22, g1 + 28], .6, 'gold', NN));
    /* the door at the foot, up two steps, a hood of stone over it; and the stair's windows, one over another, up the other side */
    { const y = c + 1.3; s.push(box(c - .62, y, 0, c + .62, c + 2, 3, 'stone'), box(c - .5, y, 3, c + .5, c + 1.76, 5, 'stone', NL), box(c - .5, y - .2, 5, c + .5, c + 1.62, 39, 'grey', NL), box(c - .33, y, 5, c + .33, c + 1.66, 34, 'oak', NL), box(c - .6, y - .2, 37, c + .6, c + 1.72, 40.5, 'pale', NL), sph(c + .22, c + 1.68, 18, .8, 'bronze', NN)); for (const q of [-.16, .02, .18]) s.push(rod([c + q, c + 1.67, 6], [c + q, c + 1.67, 33], .3, 'wood', NN)); }
    for (const z of TOWER.panes) s.push(box(c + R(z) - .25, c - .17, z - 7, c + R(z) + .05, c + .17, z + 7, 'grey', NL), box(c + R(z) - .2, c - .1, z - 5, c + R(z) + .08, c + .1, z + 5, 'px_dark', NN));
    for (let k = 0; k < 9; k++){ const a = H1(sd, k, 1)*T6; s.push(ell(...at(a, 1.74), 1 + H1(sd, k, 2)*3, .16, .16, 2, k % 2 ? 'kelp' : 'moss', NN)); }
    return {w: 4, h: 4, solids: s}; };
  /* a trader seen going by: a round-bellied two-master deep with goods, square sails set, a deckhouse aft */
  MODELS.px_tradeship = () => { const s = [], T = 22, top = box(-1, -1, T, 9, 4, 140, 'wood'), under = box(-1, -1, -60, 9, 4, 0, 'wood'), hull = (r, m, o) => ell(3.5, 1.25, T, 3.4 + r, 1.2 + r, 26, m, o);
    s.push(hull(0, 'wood', {cut: [top, under, ell(3.5, 1.25, T + 1, 3.2, 1, 9, 'wood')]}), ell(3.5, 1.25, T - 3, 3.45, 1.25, 1.8, 'ochre', NL), ell(3.5, 1.25, T - 1.5, 3.3, 1.08, 1.8, 'oak', NL), box(1.2, .62, T - 3, 5.9, 1.88, T + .4, 'oak', NL), box(2.9, .85, T, 3.7, 1.65, T + 2.4, 'tarcloth'));
    s.push(box(.35, .55, T - 2, 1.45, 1.95, T + 12, 'oak'), box(.28, .48, T + 12, 1.5, 2.02, T + 14, 'wood'), box(1.4, .8, T + 3, 1.48, 1.1, T + 9, 'px_dark', NN), box(1.4, 1.4, T + 3, 1.48, 1.7, T + 9, 'px_dark', NN), rod([6.6, 1.25, T], [7.9, 1.25, T + 17], 1.3, 'oak'));
    for (const [x, h, w] of [[2.4, 92, .92], [4.7, 106, 1.02]]){ s.push(rod([x, 1.25, 10], [x, 1.25, h], 1.4, 'oak')); for (const [z0, z1, q] of [[38, h - 34, 1], [h - 30, h - 8, .74]]){ s.push(rod([x + .1, 1.25 - w*q, z1], [x + .1, 1.25 + w*q, z1], 1, 'oak')); for (let i = 0; i < 5; i++){ const u = i/5, bl = .16 + .26*Math.sin((u + .1)*Math.PI); s.push(box(x + bl, 1.25 - w*q*(1.06 - .06*u), z0 + (z1 - z0)*u, x + bl + .08, 1.25 + w*q*(1.06 - .06*u), z0 + (z1 - z0)*(u + .2) + .3, i === 2 && q === 1 ? 'russet' : 'sail', NL)); } } s.push(box(x - .5, 1.22, h - 5, x, 1.28, h - 1, 'crimson', NN)); }
    for (const [a, b] of [[[7.8, 1.25, T + 16], [4.7, 1.25, 102]], [[4.7, 1.25, 100], [2.4, 1.25, 86]], [[2.4, 1.25, 88], [.4, 1.25, T + 14]]]) s.push(rod(a, b, .3, 'rope', NN));
    return {w: 8, h: 3, solids: s}; };
  /* the keeper's cottage: low, thick, whitewashed, its back to the weather, slates and two squat chimneys; a bench by the door, the coal under a lid */
  MODELS.px_keepercot = (lk, sd) => { const s = [], Y = 2.5;
    s.push(box(.1, .15, 0, 3.9, Y + .05, 3, 'grey'), box(.18, .24, 3, 3.82, Y, 33, 'plaster', NL), gable(0, .06, 4, Y + .2, 32, 57, 0, 'slate'), box(.02, 1.18, 55.4, 3.98, 1.5, 58, 'grey', NL));
    for (const x of [.16, 3.24]) s.push(box(x, 1, 32, x + .6, 1.66, 67, 'plaster', NL), box(x - .05, .95, 65, x + .65, 1.71, 67.6, 'grey', NL), cyl(x + .3, 1.33, .13, 67, 73, 'brick', NL));
    s.push(box(1.62, Y - .1, 0, 2.38, Y + .3, 2.4, 'stone'), box(1.62, Y - .1, 2, 2.38, Y + .06, 32, 'grey', NL), box(1.72, Y, 2, 2.28, Y + .1, 30, 'navy', NL), sph(2.18, Y + .12, 15, .7, 'bronze', NN));
    for (const x of [.62, 2.74]) s.push(box(x, Y - .1, 11, x + .62, Y + .05, 25, 'grey', NL), box(x + .07, Y, 13, x + .55, Y + .08, 23.4, 'px_dark', NN), rod([x + .31, Y + .1, 13], [x + .31, Y + .1, 23], .4, 'pale', NN), rod([x + .08, Y + .1, 18], [x + .54, Y + .1, 18], .4, 'pale', NN), box(x - .04, Y, 9.8, x + .66, Y + .14, 11.4, 'pale', NL));
    s.push(box(3.8, 1, 12, 3.88, 1.5, 23, 'px_dark', NN), box(.5, Y + .16, 6, 1.5, Y + .4, 7.6, 'wood'), box(.56, Y + .2, 0, .68, Y + .36, 6, 'wood', NL), box(1.32, Y + .2, 0, 1.44, Y + .36, 6, 'wood', NL));
    for (let k = 0; k < 12; k++) s.push(ell(.2 + H1(sd, k, 1)*3.6, 1.36 + H1(sd, k, 2)*1.1, 57 - H1(sd, k, 2)*21, .13, .1, 1.1, k % 2 ? 'moss' : 'ochre', NN));
    return {w: 4, h: 3, solids: s}; };
  /* the oil store: a small stone vault with an iron-bound door, well away from every chimney, two casks of lamp oil outside */
  MODELS.px_oilstore = (lk, sd) => { const s = [box(.14, .14, 0, 1.86, 1.66, 21, 'stone')];
    for (let k = 0; k < 7; k++){ const w = Math.sqrt(1 - Math.pow(k/7, 2)); s.push(box(1 - .92*w, .08, 21 + k*1.9, 1 + .92*w, 1.72, 23 + k*1.9, k % 2 ? 'grey' : 'stone', NL)); }
    s.push(box(.62, 1.6, 0, 1.24, 1.72, 27, 'grey', NL), box(.7, 1.66, 0, 1.16, 1.78, 25, 'oak', NL), rod([.7, 1.8, 7], [1.16, 1.8, 7], .6, 'iron', NN), rod([.7, 1.8, 19], [1.16, 1.8, 19], .6, 'iron', NN), cyl(1.62, 1.86, .17, 0, 11, 'oak'), cyl(1.62, 1.86, .18, 7, 8.4, 'iron', NL));
    return {w: 2, h: 2, solids: s}; };
  /* the east gable of St Brede's with nothing behind it: stepped courses torn away on one side, and the window open to the sky, a scrap of red glass left in it */
  MODELS.px_bredegable = (lk, sd) => { const s = [], y0 = .5, y1 = 1.18, C = 3.5, hold = Object.assign({cut: [ell(C, 1, 50, 1.06, 2, 24), box(C - 1.06, 0, 26, C + 1.06, 2, 50, 'dark')]}, NL);
    for (let k = 0; k < 22; k++){ const z = k*4.6, half = z < 44 ? 3.42 : Math.max(.5, 3.42*(101 - z)/57), torn = z > 30 ? Math.min(half*.7, (z - 30)*.026 + H1(sd, k, 1)*.4) : H1(sd, k, 1)*.12, l = C - half + H1(sd, k, 2)*.06, r = C + half - torn, b = z < 10 ? .12 : 0; if (r - l > .3) s.push(box(l, y0 - b, z, r, y1 + b, z + 4.6, k % 5 === 2 ? 'grey' : k % 7 === 3 ? 'pale' : 'stone', hold)); }
    for (let k = 0; k < 12; k++){ const z = 44 + k*4.6, half = 3.42*(101 - z)/57; s.push(box(C - half - .1, y0 - .08, z + 3.4, C - half + .42, y1 + .08, z + 5.4, 'pale', NL)); }
    for (let k = 0; k < 17; k++){ const a = Math.PI*(k/16); s.push(ell(C + Math.cos(a)*1.14, y1 + .02, 50 + Math.sin(a)*25.5, .13, .1, 2, 'pale', NL)); } for (const q of [-1, 1]) for (let k = 0; k < 6; k++) s.push(box(C + q*1.14 - .1, y1 - .1, 26 + k*4, C + q*1.14 + .1, y1 + .08, 29.6 + k*4, k % 2 ? 'pale' : 'grey', NL));
    s.push(box(C - 1.3, y0 - .1, 23.6, C + 1.3, y1 + .22, 26.4, 'pale'), rod([C - .36, .85, 26], [C - .36, .85, 57], .07, 'pale'), rod([C + .36, .85, 26], [C + .36, .85, 43], .07, 'pale'), rod([C - .36, .85, 57], [C - .02, .85, 66], .06, 'pale'), rod([C - .36, .85, 57], [C - .72, .85, 65], .06, 'pale'));
    s.push(lean(C - .7, .85, 27, .28, .03, 12, 0, 0, 1, 'crimson'), lean(C - .16, .85, 58, .14, .03, 5, 0, 0, 1, 'blue'));
    for (const x of [.22, 6.3]) for (let k = 0; k < 4; k++) s.push(box(x - .12, y1 - .1, k*8, x + .5, y1 + .62 - k*.13, k*8 + 8, k % 2 ? 'grey' : 'stone', NL));
    for (let k = 0; k < 24; k++){ const h = H1(sd, k, 6); s.push(ell(.3 + h*1.5, y1 + .04, 4 + H1(sd, k, 7)*52*(1 - h*.4), .14 + H1(sd, k, 8)*.14, .06, 2 + H1(sd, k, 9)*2.6, k % 3 ? 'leaf' : 'hedge', NN)); }
    for (let k = 0; k < 7; k++) s.push(ell(2 + H1(sd, k, 11)*4.6, y1 + .3 + H1(sd, k, 12)*.3, 1.4, .16 + H1(sd, k, 13)*.14, .16, 2.4, k % 2 ? 'stone' : 'grey')); return {w: 7, h: 2, solids: s}; };
  /* the altar: a worn slab on two blocks, a cloth gone to threads, two stubs of candle */
  MODELS.px_bredealtar = (lk, sd) => { const s = [box(.3, .22, 0, .66, .8, 11, 'grey', NL), box(1.34, .22, 0, 1.7, .8, 11, 'grey', NL), box(.62, .34, 0, 1.38, .7, 10, 'dark', NL), box(.12, .1, 11, 1.88, .92, 14.4, 'pale'), box(.8, .3, 14.4, 1.2, .96, 14.9, 'russet', NL), box(.8, .93, 8, 1.2, .97, 14.4, 'russet', NN)];
    for (const x of [.36, 1.6]) s.push(cyl(x, .48, .06, 14.4, 18.4, 'pale'), ell(x, .48, 14.6, .12, .12, .6, 'pale', NN)); s.push(ell(1.8, .8, 12, .14, .12, 1.4, 'moss', NN)); return {w: 2, h: 1, solids: s}; };
  /* one pier of the nave arcade, broken off at its own height, the ivy up it and a drum of it gone over */
  MODELS.px_bredepier = (lk, sd) => { const n = 1 + Math.floor(H1(sd, 1, 1)*4), s = [box(.12, .12, 0, .88, .88, 4, 'stone'), box(.18, .18, 4, .82, .82, 6, 'pale', NL)]; let z = 6; for (let k = 0; k < n; k++){ const h = 8 + Math.round(H1(sd, k, 2)*2); s.push(cyl(.5 + (k ? (H1(sd, k, 3) - .5)*.04 : 0), .5, .3, z, z + h - .6, H1(sd, k, 4) > .6 ? 'stone' : 'pale'), cyl(.5, .5, .27, z + h - .6, z + h, 'grey', NL)); z += h; }
    s.push(ell(.42, .52, z, .2, .17, 2.6, 'pale', NL), ell(.62, .44, z - .4, .12, .14, 1.6, 'stone', NL), ell(.76, .66, 6, .14, .16, 2.4, 'moss', NN)); for (let k = 0; k < 3 + n; k++) s.push(ell(.5 + .27*Math.cos(k*1.1 + sd), .5 + .27*Math.abs(Math.sin(k*1.1 + sd)), 7 + k*4.2, .1, .1, 3, k % 2 ? 'leaf' : 'moss', NN)); return {w: 1, h: 1, solids: s}; };

  /* THE HERMIT OF KELL WOOD: his cell, as charcoal burners and hermits built them: a ring of wattle daubed at the foot, a cone
     of poles laid with turf that has gone on growing, the pole ends crossed over the smoke hole, a door you stoop at (4x4) */
  MODELS.px_hermitcell = (lk, sd) => { const s = [ell(2, 2, 0, 1.95, 1.95, 2, 'earth', NL), cyl(2, 2, 1.36, 0, 15, 'gnarl')], T6 = Math.PI*2;
    for (let k = 0; k < 26; k++){ const a = k/26*T6, x = 2 + Math.cos(a)*1.37, y = 2 + Math.sin(a)*1.37; if (Math.abs(a - T6/8) < .32) continue; s.push(rod([x, y, 0], [x, y, 15], .9, 'bark', NL)); for (let z = 2; z < 15; z += 2.6) s.push(ell(2 + Math.cos(a + .12)*1.41, 2 + Math.sin(a + .12)*1.41, z + (k % 2)*1.3, .15, .15, .75, 'wood', NN)); }
    for (let k = 0; k < 7; k++){ const z = 12 + k*5.2, r0 = 1.92 - k*.255, r1 = r0 - .3; s.push(cone(2, 2, r0, r1, z, z + 6.2, k % 3 === 1 ? 'moss' : 'turf', k ? NL : undefined)); for (let j = 0; j < 14 - k; j++){ const a = j/(14 - k)*T6 + k*.7, h = H1(sd, j, k); if (Math.abs(a % T6 - T6/8) < .3 && k < 2) continue; s.push(ell(2 + Math.cos(a)*(r0 - .02), 2 + Math.sin(a)*(r0 - .02), z + h*1.5, .13 + h*.12, .13 + h*.12, 1.2 + h*1.6, h > .72 ? 'leaf' : h < .2 ? 'earth' : 'turf', NN)); } }
    for (let k = 0; k < 7; k++){ const a = k/7*T6 + .3; s.push(rod([2 + Math.cos(a)*.26, 2 + Math.sin(a)*.26, 44], [2 - Math.cos(a)*.3, 2 - Math.sin(a)*.3, 58 + H1(sd, k, 5)*6], .95, k % 3 ? 'bark' : 'gnarl', NL)); }
    const at = (a, f) => [2 + a/32 + f, 2 - a/32 + f], P2 = (a, f, z) => [...at(a, f), z];      // the door, toward whoever is looking, under a brow of its own turf
    s.push(ell(...at(0, 1.2), 10, .3, .3, 12, 'black', NN), rod(P2(-10.5, 1.4, 0), P2(-8.4, 1.36, 23), 1.7, 'oak'), rod(P2(10.5, 1.4, 0), P2(8.4, 1.36, 23), 1.7, 'oak'), rod(P2(-13, 1.38, 22.4), P2(13, 1.38, 24), 1.9, 'oak'), lean(...at(-13, 1.52), 9, .2, .05, 9, 0, .1, -Math.PI/4, 'wood'));
    for (let k = -3; k < 4; k++) for (const f of [1.26, 1.06]) s.push(ell(...at(k*4.4, f), 27 - Math.abs(k)*1.4 + (1.26 - f)*22, .19, .19, 3, (k + (f > 1.2 ? 1 : 0)) % 2 ? 'turf' : 'moss', NL)); s.push(ell(...at(0, 1.56), .3, .36, .36, 1.4, 'grey', NL));
    for (const [a, f, r] of [[-22, .8, .2], [21, .86, .17], [-28, .6, .15], [27, .62, .2]]) s.push(ell(...at(a, f), 1, r, r, 3.4, 'stone', NL)); return {w: 4, h: 4, solids: s}; };
  // his spring: a square of old stones round it, water in it to the brim, a cup on a peg (2x2; the water moved by view/sightview.js)
  MODELS.px_hermitspring = (lk, sd) => { const s = [ell(1, 1, 0, 1.02, 1.02, 1.5, 'moss', NL), cyl(1, 1, .56, 0, 3.4, 'px_dark', NL), ell(1, 1, 3.6, .54, .54, .5, 'glassteal', NN)];
    for (let k = 0; k < 11; k++){ const a = k/11*Math.PI*2, h = H1(sd, k, 3), back = Math.cos(a) + Math.sin(a) < -.7; s.push(ell(1 + Math.cos(a)*.74, 1 + Math.sin(a)*.74, 1.6, .2 + h*.07, .2 + h*.07, back ? 9 + h*5 : 3.4 + h*1.6, h > .55 ? 'stone' : 'grey', NL)); if (h > .4) s.push(ell(1 + Math.cos(a)*.76, 1 + Math.sin(a)*.76, back ? 9 : 4, .13, .13, 1.7, 'moss', NN)); }
    s.push(rod([.36, .5, 0], [.36, .5, 17], 1.1, 'oak'), rod([.36, .5, 15], [.52, .56, 14], .7, 'oak', NL), cyl(.55, .6, .07, 9.6, 12.6, 'iron', NN)); tufts(s, 2, 2, 7, sd, 6); return {w: 2, h: 2, solids: s}; };
  // the bell's post: oak, leaning a little, a braced arm and a scrap of shingle over it; the bell itself hangs from the arm and is drawn as it swings (1x1)
  MODELS.px_bellpost = (lk, sd) => { const s = [rod([.42, .52, 0], [.5, .48, 50], 2.6, 'oak'), rod([.5, .48, 45], [1.02, -.04, 47], 1.7, 'oak'), rod([.47, .5, 31], [.86, .11, 45], 1.2, 'oak', NL), ell(.44, .52, 0, .3, .3, 4, 'stone', NL), ell(.7, .3, 0, .2, .2, 2.6, 'grey', NL)];
    for (let k = 0; k < 4; k++) s.push(lean(.52 + k*.16, .46 - k*.16, 51, .24, .3, 1.4, 0, .1, 0, k % 2 ? 'wood' : 'bark')); s.push(ell(.4, .5, 26, .1, .1, 2, 'moss', NN)); return {w: 1, h: 1, solids: s}; };
  // where the wood's floor went through: the torn turf hanging in, roots, broken boards, and a dressed edge of stone that no hermit cut (3x3)
  MODELS.px_kellpit = (lk, sd) => { const s = [ell(1.5, 1.5, 0, 1.46, 1.46, 1.3, 'earth', NL), ell(1.52, 1.52, 1, 1.02, .98, .7, 'black', NN)], T6 = Math.PI*2;
    for (let k = 0; k < 20; k++){ const a = k/20*T6, h = H1(sd, k, 1), r = 1.12 + h*.2; s.push(ell(1.5 + Math.cos(a)*r, 1.5 + Math.sin(a)*r, .8, .2 + h*.12, .2 + h*.12, 2 + h*2.4, h > .6 ? 'turf' : h > .25 ? 'moss' : 'earth', NL)); }
    for (let k = 0; k < 4; k++) s.push(box(.72 + k*.36, .58, 0, 1.05 + k*.36, .8, 2.7 + H1(sd, k, 4), k % 2 ? 'grey' : 'stone', NL)); s.push(lean(1.1, 1.5, 2, .5, .12, 1.6, .5, .3, 0, 'wood'), lean(2.05, 1.9, 2.2, .42, .12, 1.5, -.7, -.2, 0, 'bark'));
    for (let k = 0; k < 6; k++){ const a = k*1.1 + sd; s.push(rod([1.5 + Math.cos(a)*1.2, 1.5 + Math.sin(a)*1.2, 2], [1.5 + Math.cos(a)*.62, 1.5 + Math.sin(a)*.62, .4], .8, 'gnarl', NN)); } return {w: 3, h: 3, solids: s}; };
  // the hatch made for it after (drawn over the hole once it is laid)
  MODELS.px_kellhatch = (lk, sd) => { const s = [box(.36, .5, 2, 2.64, .7, 3.6, 'oak'), box(.36, 2.3, 2, 2.64, 2.5, 3.6, 'oak')]; for (let k = 0; k < 7; k++) s.push(box(.42 + k*.32, .34 + H1(sd, k, 2)*.08, 3.6, .71 + k*.32, 2.6 + H1(sd, k, 3)*.1, 5, k % 3 === 1 ? 'bark' : 'wood')); s.push(ell(1.5, 2.2, 5, .13, .13, 1, 'iron', NN)); return {w: 3, h: 3, solids: s}; };

  /* THE SLAG GIANT: a man of furnace slag, twice a house high, stood astride so that a cart can go between his feet: each leg by
     itself (1x1 on the ground), and the rest of him over both, drawn by view/sightview.js. Built as the furnace men built him, lump
     on lump round iron bars: every block cast in a tub, skewed, rusted on one face, glassy where it ran */
  const GU = [Math.SQRT1_2, -Math.SQRT1_2, 0], GV = [Math.SQRT1_2, Math.SQRT1_2, 0];
  /* one lump: a px across the front, f cells toward the eye, z its middle; half sizes in px; tw turned, tl leaning */
  const lump = (s, a, f, z, hw, hd, hz, m, tw = 0, tl = 0, o) => { const c = Math.cos(tw), n = Math.sin(tw), u = GU.map((v, i) => v*c + GV[i]*n), v = GV.map((q, i) => q*c - GU[i]*n), lc = Math.cos(tl), ls = Math.sin(tl), w = [-u[0]*ls, -u[1]*ls, lc], u2 = [u[0]*lc, u[1]*lc, ls]; s.push(obox([.5 + a/32 + f, .5 - a/32 + f, z], u2, v, w, hw, hd, hz, m, o)); };
  const SLAGS = ['px_gslag', 'px_giron', 'px_gslag', 'px_grust', 'px_giron', 'px_grust', 'px_gslag'];
  /* a limb or a trunk of lumps: from [a, f, z] to [a, f, z], half widths w0 to w1, courses n, side by side k */
  const clinker = (s, p, q, w0, w1, n, side, sd, e = 0) => { const tl = Math.atan2(p[0] - q[0], Math.abs(q[2] - p[2])) * .9, hz = Math.abs(q[2] - p[2])/n/2; for (let i = 0; i < n; i++){ const t = (i + .5)/n, a = p[0] + (q[0] - p[0])*t, f = p[1] + (q[1] - p[1])*t, z = p[2] + (q[2] - p[2])*t, w = w0 + (w1 - w0)*t;
      for (let j = 0; j < side; j++){ const h = H1(sd, i*7 + j, e + 1), h2 = H1(sd, i*5 + j, e + 2), ww = w/side*(1.02 + h*.2), x = a + (side > 1 ? (j - (side - 1)/2)*2*w/side : 0) + (h2 - .5)*2.4; lump(s, x, f + (h - .5)*.08, z + (h2 - .5)*1.6, ww, w*.62*(.86 + h2*.3), hz*(1.06 + h*.22), SLAGS[Math.floor(H1(sd, i + j*3, e + 3)*7)], (h - .5)*.42, tl + (h2 - .5)*.2, i % 3 ? NL : undefined);
        if (h2 > .7) s.push(ell(.5 + (x + (h - .5)*ww)/32 + f + w*.02, .5 - (x + (h - .5)*ww)/32 + f + w*.02, z, .1, .1, 1.6 + h*2, h > .5 ? 'glassteal' : 'black', NN)); } } };
  const giantLeg = side => (lk, sd) => { const s = [];      // (his feet at 48 px either side, his hips at 17)
    clinker(s, [0, .06, 1], [-side*8, 0, 40], 12.5, 10.5, 6, 2, sd + side, 1); clinker(s, [-side*7, .08, 38], [-side*10, .06, 50], 12, 12, 2, 2, sd, 4); clinker(s, [-side*10, 0, 49], [-side*30, 0, 96], 11.5, 15, 7, 2, sd + 3*side, 6);
    for (let k = 0; k < 6; k++){ const h = H1(sd, k, 11 + side); lump(s, (k % 3 - 1)*8.4 + side*2, .3 + Math.floor(k/3)*.2, 4 - Math.floor(k/3)*1.6, 4.8, 6, 5 - Math.floor(k/3), SLAGS[k], (h - .5)*.4, 0, NL); }      // the toe caps of his boots
    for (const z of [14, 30, 66]){ const a = z < 40 ? -side*8*z/40 : -side*(10 + 20*(z - 49)/47); lump(s, a, .02, z, z < 40 ? 13 : 14.5, 9.6, 1.1, 'px_giron', 0, side*.2, NL); }      // the iron bands that hold him together
    for (let k = 0; k < 12; k++){ const h = H1(sd, k, 21), a = k*2.4; s.push(ell(.5 + Math.cos(a)*(.6 + h*.3), .5 + Math.sin(a)*(.6 + h*.3), 0, .16 + h*.14, .16 + h*.14, 2 + h*4, k % 3 ? 'slag' : 'ash', NL)); }
    if (side > 0){ s.push(rod([.5 + 30/32 + .3, .5 - 30/32 + .3, 0], [.5 + 14/32 + .3, .5 - 14/32 + .3, 128], 2.1, 'px_giron')); }      // the pole of the rake he leans on
    return {w: 1, h: 1, solids: s}; };
  MODELS.px_giantlegl = giantLeg(-1); MODELS.px_giantlegr = giantLeg(1);
  MODELS.px_giantbody = (lk, sd) => { const s = [], P2 = (a, f, z) => [.5 + a/32 + f, .5 - a/32 + f, z];
    clinker(s, [0, 0, 90], [0, 0, 104], 25, 24, 2, 3, sd, 30); clinker(s, [0, 0, 103], [0, .02, 154], 23, 36, 7, 4, sd, 33); clinker(s, [0, -.02, 152], [0, -.02, 163], 34, 22, 2, 4, sd, 37);      // hips, the trunk widening to the shoulders, the yoke
    for (let k = 0; k < 9; k++){ const z = 80 + k*7.2, w = k < 3 ? 13 + k*2 : 16.5; for (let j = 0; j < 3; j++) lump(s, (j - 1)*w*.68 + (H1(sd, k, j + 40) - .5)*1.6, .47, z, w*.36, 2.4, 3.9, k % 4 === 3 ? 'px_giron' : 'rbasalt', 0, (H1(sd, j, k + 41) - .5)*.1, NL); }      // the furnace man's long apron
    s.push(ell(...P2(0, .56, 134), .22, .22, 8.5, 'black', NN));      // the hollow in his chest
    for (const q of [-1, 1]){ clinker(s, [q*33, 0, 161], [q*42, 0, 146], 11, 10.5, 2, 2, sd, 50 + q); }      // shoulders
    clinker(s, [-42, 0, 148], [-52, .1, 118], 10, 8.5, 4, 1, sd, 54); clinker(s, [-52, .12, 120], [-47, .3, 92], 8.6, 6.6, 4, 1, sd, 56); s.push(rod(P2(-47, .3, 94), P2(-45, .36, 80), 1.6, 'px_giron'), rod(P2(-49, .3, 93), P2(-50, .34, 84), 1.2, 'px_giron', NL));      // the arm that lost its hand: two bars out of the stump
    clinker(s, [43, 0, 148], [66, .16, 128], 10, 8.5, 4, 1, sd, 58); clinker(s, [66, .18, 126], [66, .42, 138], 8.4, 7, 2, 1, sd, 60); clinker(s, [67, .3, 134], [64, .5, 148], 7, 6.4, 2, 1, sd, 61);      // the other, up to the rake
    lump(s, 63, .56, 150, 7, 6, 6, 'px_giron', .2, .1); for (let k = 0; k < 4; k++) lump(s, 60.6 + k*.6, .78, 145.6 + k*3, 6, 2.2, 1.3, 'px_giron', .1, .1, NL);
    s.push(rod(P2(62.3, .6, 126), P2(57.6, .6, 214), 2.1, 'px_giron'), rod(P2(44, .6, 212), P2(72, .6, 214), 2.6, 'px_giron')); for (let k = 0; k < 5; k++) s.push(rod(P2(45 + k*6.6, .6, 212.6 + k*.4), P2(44.6 + k*6.6, .66, 222), 1.3, 'px_giron', NL));
    clinker(s, [0, 0, 161], [0, .03, 170], 11, 10, 2, 2, sd, 62); clinker(s, [0, .06, 168], [0, .06, 194], 13.5, 13, 4, 2, sd, 64);      // neck, head
    lump(s, 0, .06, 197, 14.4, 11, 3, 'px_giron', 0, .04); lump(s, 0, .02, 202, 11, 8.6, 3.4, 'px_grust', .1, .05, NL); lump(s, 0, .42, 188.6, 13.6, 2.8, 2.2, 'px_giron', 0, .03, NL);      // a flat cap of iron and a brow under it
    for (const q of [-1, 1]) s.push(ell(...P2(q*5.6, .44, 184), .11, .11, 2.5, 'black', NN), ell(...P2(q*5.6, .5, 184), .075, .075, 1.8, 'glassteal', NN)); lump(s, 0, .5, 180.4, 2.7, 2.6, 5, 'px_gslag', .1, 0, NL); lump(s, 0, .46, 172.6, 7.6, 2, 1.1, 'black', 0, .03, NN); lump(s, 0, .44, 169, 9.4, 3, 2.4, 'px_gslag', 0, 0, NL);      // eyes of blue slag, a nose, a mouth, a jaw
    return {w: 1, h: 1, solids: s}; };
  // the hand he lost, on its back on the ground: iron plates riveted, the carters' coal in the palm of it (2x2)
  MODELS.px_ironhand = (lk, sd) => { const s = [ell(1, 1.02, 0, .74, .7, 5, 'iron'), ell(1, 1, 3.6, .5, .46, 2.6, 'px_dark', NN), rod([.3, 1.72, 4], [.62, 1.4, 4], 4.6, 'iron')];
    for (let k = 0; k < 4; k++){ const o = k*.27, a = [.96 + o*.95, .5 + o*.9 - .1, 5], b = [1.24 + o*.98, .16 + o*.96, 9.5]; s.push(rod(a, b, 2.4, 'iron'), rod(b, [b[0] - .02, b[1] + .08, 15 + (k % 2)*2], 2.1, k === 2 ? 'slagrust' : 'iron')); } s.push(rod([.5, .74, 5], [.32, .5, 12], 2.4, 'iron'));
    for (let k = 0; k < 12; k++){ const h = H1(sd, k, 2), a = k*2.4; s.push(ell(1 + Math.cos(a)*.34*h, 1 + Math.sin(a)*.32*h, 5 + (k % 3)*1.4, .1, .1, 1.7, k % 4 ? 'basalt' : 'black', NL)); } for (let k = 0; k < 6; k++) s.push(ell(.3 + H1(sd, k, 7)*1.5, 1.3 + H1(sd, k, 8)*.6, 0, .12, .12, 2, 'slag', NL)); return {w: 2, h: 2, solids: s}; };
  // the way in at his heel: a plate of iron let into the foot of the tip, and stood open (2x2)
  MODELS.px_giantheel = (lk, sd) => { const s = [ell(1, .9, 0, 1, .92, 15, 'slag', NL), ell(.7, .6, 6, .6, .5, 13, 'slag', NL)], at = (a, f) => [1 + a/32 + f, 1 - a/32 + f], P2 = (a, f, z) => [...at(a, f), z]; for (let k = 0; k < 16; k++){ const h = H1(sd, k, 3), a = k*2.4; s.push(ell(1 + Math.cos(a)*(.55 + h*.36), .94 + Math.sin(a)*(.5 + h*.36), 3 + h*5, .2, .2, 3 + h*3, k % 3 ? 'slag' : 'rbasalt', NL)); }
    s.push(ell(...at(0, .56), 7, .24, .24, 10.5, 'black', NN), rod(P2(-8.4, .68, 0), P2(-8, .66, 18), 1.6, 'iron'), rod(P2(8.4, .68, 0), P2(8, .66, 18), 1.6, 'iron'), rod(P2(-9, .68, 18), P2(9, .68, 18.6), 1.8, 'iron')); return {w: 2, h: 2, solids: s}; };
  for (const id of ['px_fawnpen', 'px_foxhutch', 'px_owlpost', 'px_lonepier']) easeLive(id);
  for (const id of ['px_turfhouse', 'px_turfbank', 'px_goatfold', 'px_villa', 'px_longpool', 'px_feasttable', 'px_orrinrest', 'px_bannerline']) easeLive(id, true);
}
