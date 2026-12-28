/* The models of the White Downs' four places (src/world/more/downs.js; sim/downsigs.js what is done with them):
   Chalkminster's white rails, its winning post, the judge's box and the riders' scales; Dewpond's round pond and the
   scourers' tubs; the standing stones of Sarsen Cross, no two forms alike; Ramsfold's wash, its clipping boards and the
   lambing fold, their sheep alive (P.easeNext). */
export function downsModels(MODELS, MAT, P){
  const {box, cyl, cone, ell, rod, sph, gable, obox, hh, K, easeNext: E, easeLive} = P, NN = {noShadow: true, noLine: true}, NL = {noLine: true};
  const H1 = (a, b, c) => hh(a*131 + b*17 + (c | 0)), TAU = Math.PI*2;
  const hurdle = (s, x0, y0, x1, y1, H) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L/.3)); for (let k = 0; k <= n; k++){ const t = k/n; s.push(rod([x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, 0], [x0 + (x1 - x0)*t, y0 + (y1 - y0)*t, H + .6 + (k*7 % 3)*.5], .42, 'oak', NL)); }
    for (let r = 0; r < Math.round(H/2); r++) s.push(rod([x0, y0, 1.4 + r*2], [x1, y1, 1.2 + r*2 + (r % 2)*.4], .66, r % 3 ? 'wicker' : 'osier', r % 2 ? NL : {})); };
  const straw = (s, x, y, rx, ry, sd, n) => { s.push(ell(x, y, 0, rx, ry, 1.4, 'straw', NL)); for (let i = 0; i < n; i++){ const a = H1(sd, i, 1)*TAU, q = Math.sqrt(H1(sd, i, 2))*.9, X = x + Math.cos(a)*rx*q, Y = y + Math.sin(a)*ry*q; s.push(rod([X, Y, 1.2], [X + Math.cos(i*2.4)*.13, Y + Math.sin(i*2.4)*.13, 1.9], .28, 'straw', NN)); } };
  // a down sheep, blunt and round in her wool, black of face and leg; q which way she looks, lie: down on the straw,
  // bare: clipped; a lamb is all legs and ears
  const sheep = (s, x, y, q, o) => { const e = E(), c = o.lamb ? .56 : 1, m = o.bare ? 'cream' : 'whitewash', z = o.lie ? 3.4*c : 6.8*c, dn = (e.k ? -4.4 : 0)*c*(o.lie ? .3 : 1), lk = .1*(e.look || 0), hx = x + q*(.4 + (e.k && !o.lie ? .06 : 0))*c, hz = z + (o.lamb ? 5.6 : 4.2)*c + dn, r = o.bare ? .82 : 1;
    if (!o.lie) for (const [a, b, u] of [[-.2, -.08, 0], [-.2, .08, 0], [.19, -.08, e.stamp ? 1.6 : 0], [.19, .08, 0]]) s.push(rod([x + q*a*c, y + b*c, u], [x + q*a*c, y + b*c, z - 1*c], .8*c, o.lamb ? 'cream' : 'black', NL));
    else s.push(rod([x + q*.2*c, y + .12*c, 1.1], [x + q*.42*c, y + .15*c, .9], .75*c, 'black', NN));
    s.push(ell(x, y, z + .6*c, .34*c, .2*c*r, 4.3*c*r, m)); if (!o.bare && !o.lamb) for (let i = 0; i < 7; i++) s.push(ell(x - .24 + i*.08, y + ((i*5) % 3 - 1)*.08, z + 3.1*c - Math.abs(i - 3)*.45, .09, .085, 1.5, i % 3 ? m : 'cream', NN));
    s.push(rod([x + q*.24*c, y, z + 2*c], [hx - q*.06*c, y + lk*.5, hz - .3*c], 1.7*c, m, NL), ell(hx, y + lk, hz, .13*c, .075*c, 1.7*c, 'black'), ell(hx + q*.09*c, y + lk, hz - .7*c, .07*c, .06*c, 1.1*c, 'black', NN), ell(hx - q*.07*c, y + lk, hz + 1.2*c, .09*c, .08*c, 1.1*c, m, NN));
    for (const b of [-1, 1]) s.push(rod([hx - q*.04*c, y + lk + b*.05*c, hz + .8*c], [hx - q*.05*c, y + lk + b*.17*c, hz + (e.ear && b > 0 ? -.6 : .5)*c], .6*c, 'black', NN)); s.push(sph(hx + q*.04*c, y + lk + .07*c, hz + .3*c, .32*c, 'ochre', NN));
    s.push(rod([x - q*.32*c, y, z + 1.6*c], [x - q*.38*c, y + (e.tail || 0)*.05, z - 1.4*c], .7*c, m, NN)); };
  const fleece = (s, x, y, z, r, sd) => { for (let i = 0; i < 6; i++){ const a = i*TAU/6 + sd; s.push(ell(x + Math.cos(a)*r*.6, y + Math.sin(a)*r*.5, z + 1 + (i % 2)*.5, r*.6, r*.5, 1.7, i % 3 ? 'whitewash' : 'cream', NL)); } s.push(ell(x, y, z + 2, r*.6, r*.55, 1.8, 'whitewash', NL)); };

  /* ---------------------------------------------------------------- Chalkminster: the race ground */
  // a length of the white rail (4x1): posts let into the turf, one rail along their tops, the grass long at their feet
  MODELS.px_racerail = (lk, sd) => { const s = []; for (let i = 0; i < 4; i++){ const x = .5 + i, d = (H1(sd, i, 1) - .5)*.07; s.push(rod([x, .5, 0], [x + d*.4, .5 + d, 12.6], 1, 'whitewash'), ell(x, .5, 0, .17, .13, 1.9, 'grass', NL)); }
    for (let i = 0; i < 4; i++) s.push(rod([i, .5, 13 + (H1(sd, i, 2) - .5)*.5], [i + 1, .5, 13 + (H1(sd, i, 2) - .5)*.5], 1.05, 'whitewash')); if ((lk & 3) === 1) s.push(box(1.2, .44, 5.5, 1.9, .56, 13, 'pblue', NL), box(1.42, .57, 7.6, 1.68, .58, 11, 'whitewash', NN)); if ((lk & 3) === 2) s.push(ell(2.6, .56, 12, .2, .09, 3.4, 'crimson', NL), sph(2.6, .64, 9, 1, 'gold', NN));
    return {w: 4, h: 1, solids: s}; };
  // the winning post (1x1): a tall white pole banded with red, a gilt horse's shoe of a ring at its top, worn grass round it
  MODELS.px_winpost = () => { const s = [cyl(.5, .5, .3, 0, 1, 'earth', NL), cyl(.5, .5, .17, 0, 3, 'stone')]; for (let i = 0; i < 8; i++) s.push(cyl(.5, .5, .085, 3 + i*5, 8 + i*5, i % 2 ? 'crimson' : 'whitewash', i % 2 ? NL : {}));
    s.push(cyl(.5, .5, .15, 43, 44.4, 'gold')); const n = 12; for (let i = 0; i < n; i++){ const a = .68 + i*(TAU - 1.36)/n, b = .68 + (i + 1)*(TAU - 1.36)/n, R = .25; s.push(rod([.5 + Math.sin(a)*R, .5, 50 + Math.cos(a)*R*K], [.5 + Math.sin(b)*R, .5, 50 + Math.cos(b)*R*K], .9, 'gold', NL)); }
    return {w: 1, h: 1, solids: s}; };
  // the judge's box (2x2): a little roofed gallery on four legs with a ladder, a bell, and a slate for the numbers
  MODELS.px_judgebox = (lk, sd) => { const s = []; for (const [x, y] of [[.2, .2], [1.8, .2], [.2, 1.6], [1.8, 1.6]]) s.push(box(x - .08, y - .08, 0, x + .08, y + .08, 40, 'oak')); s.push(rod([.2, 1.6, 2], [1.8, 1.6, 15], .8, 'oak', NL), rod([1.8, 1.6, 2], [1.8, .2, 15], .8, 'oak', NL));
    s.push(box(.06, .06, 16, 1.94, 1.74, 17.6, 'wood'), box(.1, 1.56, 17.6, 1.9, 1.66, 25, 'whitewash'), box(1.8, .1, 17.6, 1.9, 1.66, 25, 'whitewash'), box(.1, .1, 17.6, 1.9, .2, 25, 'whitewash', NL), box(.06, 1.54, 25, 1.94, 1.7, 26, 'pblue', NL), box(1.78, .06, 25, 1.94, 1.7, 26, 'pblue', NL));
    s.push(gable(-.12, -.1, 2.12, 1.96, 40, 50, 'x', 'tilebrown' in MAT ? 'tilebrown' : 'browntile')); for (let i = 0; i < 6; i++) s.push(box(.02 + i*.34, 1.93, 36.4 + (i % 2)*.6, .3 + i*.34, 1.96, 40.4, i % 2 ? 'whitewash' : 'pblue', NN));
    s.push(rod([1, 1.8, 40], [1, 1.8, 36.6], .3, 'iron', NN), cone(1, 1.8, .13, .05, 33, 36.6, 'brass'), box(.3, 1.67, 18.4, .96, 1.7, 24, 'soot', NL)); for (let i = 0; i < 3; i++) s.push(rod([.4, 1.71, 22.8 - i*1.7], [.4 + .2 + H1(sd, i, 3)*.26, 1.71, 22.8 - i*1.7], .28, 'whitewash', NN));
    for (const x of [1.16, 1.54]) s.push(rod([x, 1.98, 0], [x, 1.72, 18], .55, 'wood', NL)); for (let z = 3; z < 17; z += 3.2) s.push(rod([1.16, 1.97 - z*.0145, z], [1.54, 1.97 - z*.0145, z], .42, 'wood', NN)); return {w: 2, h: 2, solids: s}; };
  // the riders' scales (2x1): a great beam on an oak post, a seat hung from one arm, a pan of flints from the other
  MODELS.px_riderscale = (lk, sd) => { const s = [box(.7, .2, 0, 1.3, .8, 2.4, 'oak'), box(.9, .4, 2.4, 1.1, .6, 36, 'oak'), sph(1, .5, 37.4, 1.6, 'brass', NL)]; const t = 1.1; s.push(rod([.18, .5, 33.6 - t], [1.82, .5, 33.6 + t], 1.2, 'iron'), cyl(1, .6, .14, 32.4, 34.8, 'brass', NL));
    const pan = (x, z, m) => { for (const q of [-1, 1]) s.push(rod([x, .5, z + 24], [x + q*.24, .5, z + 1], .3, 'iron', NN), rod([x, .5, z + 24], [x, .5 + q*.24, z + 1], .3, 'iron', NN)); s.push(m ? cyl(x, .5, .27, z, z + 1.3, 'copper') : box(x - .24, .28, z, x + .24, .74, z + 1.4, 'leather')); }; pan(.24, 8.2, 0); pan(1.76, 10.4, 1);
    s.push(box(.02, .28, 9.6, .08, .72, 17, 'leather', NL)); for (let i = 0; i < 6; i++) s.push(ell(1.62 + H1(sd, i, 1)*.28, .36 + H1(sd, i, 2)*.28, 12.2 + (i > 3 ? 1.5 : 0), .09, .08, 1.4, 'flint', NL)); return {w: 2, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- Dewpond */
  // the pond (6x5): a dish of puddled chalk in the turf, brimming, its rim no true round, sky in it, a duck and her line
  MODELS.px_dewpond = (lk, sd) => { const s = [], n = 22, R = a => 1 + .07*Math.sin(a*2 + sd) + .05*Math.sin(a*3 + 1.3), e = E(), g = .22*(e.look || 0) + .12*(e.k || 0);
    for (let i = 0; i < n; i++){ const a = i*TAU/n, q = R(a); s.push(ell(3 + Math.cos(a)*2.62*q, 2.5 + Math.sin(a)*2.06*q, 0, .56, .42, 1.2 + H1(sd, i, 1)*.5, i % 4 === 1 ? 'grass' : i % 3 ? 'pale' : 'whitewash', NN)); if (i % 3 === 0) s.push(ell(3 + Math.cos(a)*2.86*q, 2.5 + Math.sin(a)*2.24*q, 0, .34, .22, 2.6, 'grass', NL)); }
    for (let i = 0; i < 9; i++){ const a = i*TAU/9 + .2, q = R(a)*.5; s.push(ell(3 + Math.cos(a)*2.4*q, 2.5 + Math.sin(a)*1.9*q, .5, 1.3, 1.02, .75, 'water', NN)); }
    for (const [x, y, w] of [[2.1, 1.9, .8], [3.5, 3, 1], [3.9, 1.8, .5]]) s.push(rod([x, y, 1.3], [x + w, y + .04, 1.3], .22, 'cream', NN));
    const dx = 2.7 + g, dy = 2.6; s.push(ell(dx, dy, 2.2, .2, .13, 1.6, 'bark'), sph(dx + .2, dy, 4.3, .95, 'leaf', NL), rod([dx + .24, dy, 4.1], [dx + .34, dy, 3.9], .35, 'ochre', NN)); for (let i = 1; i < 5; i++) s.push(ell(dx - .1 - i*.22, dy + .05*((i % 2)*2 - 1), 1.7, .08, .06, .95, 'ochre', NN));
    for (let i = 0; i < 9; i++){ const a = 3.6 + i*.09; s.push(rod([3 + Math.cos(a)*2.3, 2.5 + Math.sin(a)*1.82, .6], [3 + Math.cos(a)*2.36 + (H1(sd, i, 5) - .5)*.2, 2.5 + Math.sin(a)*1.86, 9 + H1(sd, i, 6)*6], .34, 'leaf', NN)); } return {w: 6, h: 5, solids: s}; };
  // the scourers' tubs (2x1): two brimming with clean chalk, a rammer and two spades against them, a turf thrown down
  MODELS.px_chalktubs = (lk, sd) => { const s = []; for (const [x, y, r, h] of [[.5, .5, .32, 9], [1.24, .6, .28, 7.6]]){ s.push(cyl(x, y, r, 0, h, 'wood'), cyl(x, y, r + .02, 1.6, 2.6, 'iron', NL), cyl(x, y, r + .02, h - 2.4, h - 1.4, 'iron', NL), ell(x, y, h, r*.9, r*.9, 3, 'whitewash')); for (let i = 0; i < 6; i++) s.push(ell(x + (H1(sd, i, x*9) - .5)*r*1.2, y + (H1(sd, i, 2) - .5)*r, h + 2.2, .08, .07, 1.2, i % 3 ? 'whitewash' : 'pale', NN)); }
    s.push(rod([.9, .24, 0], [.92, .16, 23], .6, 'wood'), cyl(.9, .24, .14, 0, 3.4, 'oak'), rod([1.62, .5, 0], [1.44, .3, 20], .55, 'wood'), obox([1.63, .5, 2.8], [1, 0, 0], [0, 1, 0], [0, 0, 1], .15*K, .5, 3, 'iron', NL), rod([1.36, .3, 20.4], [1.54, .3, 20.4], .5, 'wood', NL));
    s.push(box(1.56, .7, 0, 1.94, .94, 2, 'earth', NL), box(1.56, .7, 2, 1.94, .94, 3, 'grass', NL)); for (let i = 0; i < 5; i++) s.push(ell(.2 + H1(sd, i, 8)*1.5, .88, .2, .1, .06, .8, 'whitewash', NN)); return {w: 2, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- Sarsen Cross */
  // a standing stone (2x1), eight of them and none alike: tall, leaning, broad-shouldered, holed, broken, one that has
  // lain down, one with a twin, one wrapped in ivy. Each is a stack of slabs a little out of true, so its edges wander
  const SAR = 'sarsen';
  const STONE = [[.62, .3, 50, .02], [.56, .3, 45, .2], [.86, .34, 36, -.04], [.78, .32, 42, .03], [.7, .34, 22, -.08], null, [.44, .28, 47, .06], [.66, .32, 41, -.12]];
  const menhir = (s, cx, cy, w, d, h, lean, sd, m) => { const n = Math.max(4, Math.round(h/5)); for (let i = 0; i < n; i++){ const t = i/n, z = t*h, q = (1 - .34*t*t - (t < .12 ? 0 : .02))*(1 + (H1(sd, i, 1) - .5)*.09), x = cx + lean*t + (H1(sd, i, 2) - .5)*.035, a = (H1(sd, i, 3) - .5)*.16, c = Math.cos(a), k = Math.sin(a);
      s.push(obox([x, cy, z + h/n/2], [c, k, 0], [-k, c, 0], [0, 0, 1], w/2*K*q, d/2*K*(1 - .2*t), h/n/2 + .45, m, i ? NL : {})); if (H1(sd, i, 4) < .5) s.push(ell(x + (H1(sd, i, 5) - .5)*w*.6, cy + d*.5*(1 - .2*t), z + 2, .11, .035, 1.7, H1(sd, i, 6) < .5 ? 'moss' : 'ochre', NN)); }
    s.push(ell(cx + lean, cy, h - .5, w*.3, d*.4, 2.6, m, NL)); for (let i = 0; i < 5; i++) s.push(ell(cx - w*.6 + i*w*.3, cy + d*.62, 0, .13, .1, 2.2 + (i % 2), 'grass', NL)); };
  MODELS.px_sarsen = (lk, sd) => { const s = [], k = lk & 7, m = SAR;
    if (k === 5){ for (let i = 0; i < 7; i++) s.push(obox([.36 + i*.215, .52 + (H1(k, i, 2) - .5)*.05, 3.6 - (i > 5 ? .8 : 0)], [1, 0, 0], [0, 1, 0], [0, 0, 1], .13*K, (.32 + H1(k, i, 1)*.06)*K*(i === 0 || i === 6 ? .72 : 1), 3.8 - (i === 0 || i === 6 ? 1.1 : 0), m, i ? NL : {})); for (let i = 0; i < 6; i++) s.push(ell(.3 + i*.28, .6, 6.8, .14, .1, 1.1, i % 2 ? 'moss' : 'grass', NN), ell(.2 + i*.32, .95, 0, .15, .09, 2.6, 'grass', NL)); return {w: 2, h: 1, solids: s}; }
    const [w, d, h, lean] = STONE[k]; menhir(s, k === 6 ? .7 : 1, .5, w, d, h, lean, 7 + k*5, m); if (k === 6) menhir(s, 1.45, .52, .4, .26, 27, -.05, 61, SAR);
    if (k === 3) s.push(cyl(0, 0, .001, 0, .01, m, NN), ell(1.02, .665, 27, .13, .03, 3.4, 'black', NN), ell(1.0, .67, 27.6, .16, .02, 4.2, 'rstone', NN)); if (k === 4) s.push(obox([1.62, .7, 1.8], [.9, .43, 0], [-.43, .9, 0], [0, 0, 1], .24*K, .14*K, 2, m));
    if (k === 7) for (let i = 0; i < 16; i++){ const z = 2 + i*1.7; s.push(ell(.78 + H1(sd, i, 7)*.4 - z*.0016, .7, z, .1, .05, 1.5, i % 3 ? 'leaf' : 'yew', NN)); } return {w: 2, h: 1, solids: s}; };
  // two uprights with a stone across them (4x1): the way in, worn shiny at shoulder height by four hundred years of sheep
  MODELS.px_trilithon = () => { const s = []; menhir(s, .72, .5, .74, .4, 46, .03, 3, SAR); menhir(s, 3.24, .5, .8, .42, 46, -.04, 11, SAR); for (let i = 0; i < 8; i++) s.push(obox([.42 + i*.45, .5 + (H1(5, i, 1) - .5)*.03, 50.6 + (H1(5, i, 2) - .5)*.9], [1, 0, 0], [0, 1, 0], [0, 0, 1], .25*K, (.24 + H1(5, i, 3)*.03)*K, 3.9 - (i === 0 || i === 7 ? .8 : 0), SAR, i ? NL : {}));
    for (let i = 0; i < 7; i++) s.push(ell(.5 + i*.48, .54, 54.6, .16, .12, 1.1, i % 3 ? 'moss' : 'grass', NN)); for (const x of [.74, 3.22]) s.push(ell(x, .715, 11, .2, .02, 3, 'pale', NN)); return {w: 4, h: 1, solids: s}; };

  /* ---------------------------------------------------------------- Ramsfold */
  // the clipping boards (5x3): a polished floor a step up, a ewe being held, three waiting in hurdles and two let go,
  // the fleeces rolled on a table, shears on the post
  MODELS.px_clipboards = (lk, sd) => { const s = []; s.push(box(2.1, .3, 0, 4.9, 2.1, 2.2, 'oak')); for (let i = 0; i < 6; i++) s.push(box(2.12, .32 + i*.3, 2.2, 4.88, .59 + i*.3, 2.9, i % 3 ? 'newwood' : 'wood', NL));
    hurdle(s, .1, .12, 1.95, .12, 11); hurdle(s, .1, .12, .1, 2.2, 11); hurdle(s, .1, 2.2, 1.2, 2.2, 9); hurdle(s, 1.95, .12, 1.95, .9, 11); straw(s, 1, 1.2, .8, .8, sd, 12);
    sheep(s, .72, .62, 1, {}); sheep(s, 1.2, 1.14, -1, {}); sheep(s, .66, 1.72, 1, {});
    s.push(box(3.9, .36, 2.9, 4.8, .8, 10, 'oak', {cut: [box(4, .3, 2.9, 4.7, .9, 8.6, 'oak')]})); fleece(s, 4.14, .58, 10, .2, 1); fleece(s, 4.58, .56, 10, .19, 2); fleece(s, 4.36, .6, 12.6, .18, 3); fleece(s, 3.1, 1.76, 2.9, .3, 4);
    s.push(box(2.16, .34, 2.9, 2.3, .48, 24, 'oak'), rod([2.3, .42, 20], [2.5, .42, 20], .4, 'iron', NL), rod([2.42, .5, 19.8], [2.36, .5, 14], .45, 'iron', NN), rod([2.46, .5, 19.8], [2.52, .5, 14], .45, 'iron', NN), sph(2.44, .5, 20, .8, 'iron', NN));
    sheep(s, 1.7, 2.68, 1, {bare: 1}); sheep(s, 3.7, 2.62, 1, {bare: 1}); s.push(cyl(4.6, 2.55, .2, 0, 5, 'wood'), cyl(4.6, 2.55, .17, 5, 5.3, 'water', NN)); return {w: 5, h: 3, solids: s}; };
  // the wash (5x2): the chalk stream let into a stone trough, a sheep going down the slipway, a sheep standing in it
  MODELS.px_sheepwash = (lk, sd) => { const s = [box(.9, .1, 0, 4.95, 1.9, 6.4, 'stone', {cut: [box(1.1, .32, 1, 4.75, 1.68, 9, 'stone')]}), box(1.1, .32, 1, 4.75, 1.68, 4.9, 'water', NN)]; for (let i = 0; i < 7; i++) s.push(box(.92 + i*.575, 1.72, 6.4, 1.44 + i*.575, 1.92, 7.4 + H1(sd, i, 1)*.5, 'pale', NL));
    s.push(obox([.58, 1, 3], [.93, 0, .36], [0, 1, 0], [-.36, 0, .93], .56*K, .5*K, .9, 'wood')); for (let i = 0; i < 4; i++) s.push(rod([.18 + i*.22, .54, 1.7 + i*1.3], [.18 + i*.22, 1.46, 1.7 + i*1.3], .35, 'oak', NN));
    for (const [x, y] of [[2.3, .9], [3.6, 1.1]]){ const e = E(), q = x < 3 ? 1 : -1, b = e.k ? .4 : 0; s.push(ell(x, y, 5.4 + b, .32, .19, 3, 'whitewash'), ell(x + q*.36, y + .08*(e.look || 0), 9 + b, .13, .075, 1.6, 'black'), ell(x + q*.28, y, 9.9 + b, .09, .08, 1, 'whitewash', NN)); for (const g of [-1, 1]) s.push(rod([x + q*.32, y + g*.05, 9.6 + b], [x + q*.3, y + g*.17, 9.2 + b - (e.ear && g > 0 ? 1 : 0)], .55, 'black', NN)); for (let i = 0; i < 6; i++) s.push(ell(x + Math.cos(i*1.05)*.42, y + Math.sin(i*1.05)*.27, 5, .09, .05, .4, 'cream', NN)); }
    s.push(rod([4.4, .1, 0], [4.4, .1, 17], .8, 'oak'), rod([4.4, .1, 16], [4.1, .6, 13], .7, 'oak', NL), rod([4.1, .6, 13], [4.1, .66, 5], .4, 'water', NN)); return {w: 5, h: 2, solids: s}; };
  // the lambing fold (4x3): a thatched lean-to in a ring of hurdles, straw to the knee, a lantern; one ewe down with a
  // pair, one up with one, and a lamb in the way
  MODELS.px_lambfold = (lk, sd) => { const s = []; hurdle(s, .12, .12, 3.88, .12, 12); hurdle(s, .12, .12, .12, 2.88, 12); hurdle(s, 3.88, .12, 3.88, 2.88, 11); hurdle(s, .12, 2.88, 1.5, 2.88, 9); hurdle(s, 2.6, 2.88, 3.88, 2.88, 9); straw(s, 2, 1.6, 1.7, 1.15, sd, 34);
    for (const [x, y, z] of [[.2, .22, 25], [2.2, .22, 25], [.2, 1.12, 18], [2.2, 1.12, 18]]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, z, 'oak', NL)); s.push(obox([1.2, .66, 23], [1, 0, 0], [0, .94, -.33], [0, .33, .94], 1.24*K, .66*K, 1.5, 'thatch'));
    sheep(s, 1.1, 1.62, 1, {lie: 1}); sheep(s, 1.18, 2.08, 1, {lamb: 1}); sheep(s, .66, 2.2, -1, {lamb: 1, lie: 1}); sheep(s, 2.9, 1.1, -1, {}); sheep(s, 2.62, 1.6, 1, {lamb: 1}); sheep(s, 3.2, 2.2, -1, {lamb: 1});
    s.push(rod([2.2, 1.12, 18], [2.5, 1.2, 18], .4, 'iron', NL), rod([2.5, 1.2, 18], [2.5, 1.2, 15.6], .28, 'iron', NN), box(2.42, 1.12, 11.6, 2.58, 1.28, 15.6, 'lampglass', NN), box(2.4, 1.1, 15.4, 2.6, 1.3, 16.2, 'iron', NL), box(3.3, .3, 0, 3.76, .66, 3.6, 'wood', NL), box(3.35, .34, 3, 3.71, .62, 3.9, 'water', NN), cyl(.44, .6, .16, 0, 4.4, 'wood', NL)); return {w: 4, h: 3, solids: s}; };
  for (const id of ['px_dewpond', 'px_clipboards', 'px_sheepwash', 'px_lambfold']) easeLive(id, true);
}
