/* The models of the new places on today's map (src/world/more/places.js; world-growth/new-places.md). Sallowbar's lifting
   bridge is a balance bridge: a timber leaf hinged at the west bank, a tall frame at its foot, and over each side a beam
   that rocks on the frame, chained to the leaf's far end and weighted with stone at the other, so two people can wind it
   up. The beam and the leaf turn by the same angle, so the chain hangs straight. Hartsmend's pens hold beasts that are
   mending: each breathes, looks about, twitches an ear (P.easeNext), none alike. */
/* the bridge's stages, down (0) to stood on end (LIFT_N), and its angle at each (degrees) */
export const LIFT_N = 8, LIFT_TOP = 74, liftAngle = v => LIFT_TOP*(1 - Math.cos(Math.PI*Math.min(1, v/LIFT_N)))/2;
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
  for (const id of ['px_fawnpen', 'px_foxhutch', 'px_owlpost', 'px_lonepier']) easeLive(id);
  for (const id of ['px_turfhouse', 'px_turfbank', 'px_goatfold', 'px_villa', 'px_longpool', 'px_feasttable']) easeLive(id, true);
}
