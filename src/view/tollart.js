/* A lord's toll stop on the road, as they were (look over, batch 3: strangers saw one dark heap and no chain at all): a chain
   of hand-long links hung waist high between two squared posts banded in limewash and red, red rags tied along it so a rider
   sees it in time, let down in the road once the toll is settled; the toll men's booth of boards under a shingled roof, its
   counter with the strongbox, the scale and the tally sticks; the board of charges in pictures, for folk who cannot read: a
   man on foot, a rider, a cart, and the coins each pays. Each fronts +y as built. View only (src/sim/scene.js sceneDress). */
/* the chain let down for good once somebody walks through (or it lies there already), asked of a scene's own things before
   they are drawn; what has just been let down, else null */
export const tollDown = (things, folk) => { let n = null; for (const o of things || []) if (o.type === 'tollchain' && !o.v && folk.some(h => h && Math.abs(h.x - o.x - .85) < .6 && h.y > o.y && h.y < o.y + 4)){ o.v = 1; n = o; } return n; };
export const tollProps = (MODELS, MAT, {box, cyl, cone, rod, ell, sph, obox, gable, board, tuft, R5, hh, K}) => { const NL = {noLine: true}, LT = {noLine: true, noShadow: true};
  Object.assign(MAT, {tlink: {r: R5('#e8ecf2', '#b4bac6', '#868d9a', '#5c6270', '#363a45')}, tlime: {r: R5('#fbf6e8', '#eae2cc', '#cfc4a8', '#a39878', '#6e654e')}, tred: {r: R5('#e8705a', '#cc4a3a', '#a43430', '#782626', '#4a1618')},
    tface: {r: R5('#fffdf4', '#fdf6e2', '#f6ebcd', '#d8c8a0', '#a08e68')}, tink: {r: R5('#4a3a34', '#3e302c', '#342826', '#2a201e', '#1e1616')}, tgold: {r: R5('#ffe89a', '#f4c84a', '#d49e30', '#9c7020', '#644614')}, tdark: {r: R5('#3c302a', '#322824', '#2a211e', '#221a18', '#191312')}});
  const post = (s, x, y, H, k) => { const w = .15; s.push(box(x - w, y - w, 0, x + w, y + w, H, 'oak'), cone(x, y, w*1.28, .03, H + 1.2, H + 5, 'iron'), box(x - w - .03, y - w - .03, H - .6, x + w + .03, y + w + .03, H + 1.4, 'iron'));
    for (const [a, b, m] of [[H - 5.2, H - .6, 'tlime'], [H - 8.6, H - 5.2, 'tred'], [H - 12, H - 8.6, 'tlime']]) s.push(box(x - w - .012, y - w - .012, a, x + w + .012, y + w + .012, b, m, NL));
    for (let i = 0; i < 6; i++){ const a = i*1.05 + hh(i, k, 61)*.5; s.push(ell(x + Math.cos(a)*.24, y + Math.sin(a)*.24, .3, .1, .09, 2 + hh(i, k, 62)*1.6, i % 2 ? 'rstone' : 'stone')); } tuft(s, x + .26, y + .2, 5, 'mhay'); };
  /* a link laid on its flat (its hole seen) or standing on edge, from a to b */
  const link = (s, a, b, flat, up) => { const d = [0, 1, 2].map(i => b[i] - a[i]), g = (p, q) => [p[0] + d[0]*q, p[1] + d[1]*q, p[2] + d[2]*q];
    if (!flat){ s.push(rod(g(a, -.12), g(a, 1.12), 1.05, 'tlink', NL)); return; }
    for (const q of [-1, 1]){ const o = p => up ? [p[0], p[1], p[2] + q*1.75] : [p[0] + q*.1, p[1], p[2]]; s.push(rod(o(g(a, .06)), o(g(a, .94)), .8, 'tlink', NL)); }
    for (const q of [0, 1]){ const p = g(a, q), u = up ? [0, 0, 1.5] : [.085, 0, 0]; s.push(rod([p[0] - u[0], p[1], p[2] - u[2]], [p[0] + u[0], p[1], p[2] + u[2]], .8, 'tlink', NL)); } };
  /* v odd: unhooked, lying across the road from the far post */
  MODELS.tollchain = v => { const s = [], X = .85, Y0 = .28, Y1 = 3.72, H = 23, n = 15, down = v & 1; post(s, X, Y0, H, 1); post(s, X, Y1, H, 2);
    const at = t => down ? (t < .1 ? [X, Y0 + .17 + t*.6, 15 - t*142] : [X + Math.sin(t*9)*.16, Y0 + .2 + (Y1 - Y0 - .5)*t, .9]) : [X, Y0 + .17 + (Y1 - Y0 - .34)*t, 8.6 + 8.6*Math.pow(2*t - 1, 2)];
    for (const y of [Y0 + .16, Y1 - .16]) s.push(rod([X, y - .03, 17], [X, y + .03, 17], 2, 'iron', NL));
    for (let k = 0; k < n; k++) link(s, at(k/n), at((k + 1)/n), k % 2 === 0, !down);
    for (const t of [3, 7, 11]){ const p = at((t + .5)/n), m = t === 7 ? 'tlime' : 'tred'; if (down) s.push(ell(p[0] + .1, p[1], .9, .13, .1, .7, m, NL)); else s.push(board(p[0] + .05, p[1], p[2] - .6, Math.PI/2, [[-2.4, 0], [-1.9, -7], [.1, -5.2], [1.7, -7.8], [2.4, 0]], .7, 0, m, NL)); }
    return {w: 1, h: 4, solids: s}; };

  MODELS.tollbooth = v => { const s = [], x0 = .14, x1 = 1.86, y0 = .2, y1 = 1.56, E = 31, M = v & 1 ? 'bgrey' : 'bwood';
    for (const x of [x0, x1]) for (const y of [y0, y1]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, E, 'oak'));
    s.push(box(x0, y0 - .05, 1, x1, y0, E - 1, M), box(x0, y0, 1, x1, y0 + .03, E - 1, 'tdark', NL), box(x0 - .02, y0, 1, x0 + .03, y1, E - 1, M, NL), box(x1 - .03, y0, 0, x1 + .03, y1, 13, M), box(x1 - .04, y0, 13, x1 + .05, y1, 14.2, 'oak', NL), box(x0, y0, 0, x1, y1, .8, 'tdark', NL));
    s.push(gable(x0 - .2, y0 - .22, x1 + .2, y1 + .5, E - 1, E + 15, 'x', 'bshingle'), rod([x0 - .2, (y0 + y1 + .28)/2, E + 15], [x1 + .2, (y0 + y1 + .28)/2, E + 15], 1.1, 'oak'), box(x0 - .1, y1 + .34, E - 2.2, x1 + .1, y1 + .4, E - .4, 'oak', NL));
    /* the counter: a front of boards with the lord's colours on a cloth over it, and what the toll is taken with */
    s.push(box(x0 + .06, y1 - .02, 0, x1 - .06, y1 + .06, 11, M), box(x0 - .02, y1 - .2, 11, x1 + .02, y1 + .26, 12.6, 'scrub'));
    s.push(box(.72, y1 + .25, 3.4, 1.28, y1 + .28, 12.8, 'tred', NL), box(.72, y1 - .14, 12.4, 1.28, y1 + .27, 13, 'tred', NL), box(.95, y1 + .27, 3.4, 1.05, y1 + .29, 12.9, 'tlime', LT));
    const T = 12.6, bx = .26, by = y1 - .12; s.push(box(bx, by, T, bx + .44, by + .3, T + 4.6, 'iron'), box(bx + .05, by + .05, T + 3.6, bx + .39, by + .25, T + 5.2, 'tgold', NL), box(bx, by - .05, T + 4.6, bx + .44, by + .01, T + 9.4, 'wood'), box(bx + .18, by + .3, T + 1.6, bx + .27, by + .33, T + 4, 'tgold', LT));
    s.push(rod([1.55, y1 + .04, T], [1.55, y1 + .04, T + 8], .6, 'brass'), rod([1.36, y1 + .04, T + 7.4], [1.74, y1 + .04, T + 7.4], .5, 'brass', NL)); for (const x of [1.36, 1.74]) s.push(rod([x, y1 + .04, T + 7.2], [x, y1 + .04, T + 2.8], .25, 'rope', LT), cone(x, y1 + .04, .05, .09, T + 1.9, T + 3, 'brass', NL));
    for (const [x, y, h] of [[.84, .1, 2], [.95, .14, 1.2], [1.12, .08, 1.5]]) s.push(cyl(x, y1 + y - .03, .045, T + .3, T + .3 + h, 'tgold', NL));
    /* tallies hung in a row under the eave, and a lantern at the corner */
    for (let i = 0; i < 5; i++) s.push(box(.3 + i*.11, y1 + .3, E - 8.4 - (i*3 % 4)*.8, .345 + i*.11, y1 + .33, E - 2.2, i % 2 ? 'tlime' : 'scrub', NL));
    s.push(rod([x1 + .02, y1 + .36, E - 1], [x1 + .02, y1 + .36, E - 4], .3, 'iron', LT), cyl(x1 + .02, y1 + .36, .06, E - 8, E - 4.4, 'lampglass'), cone(x1 + .02, y1 + .36, .08, .01, E - 4.6, E - 2.6, 'iron'), cyl(x1 + .02, y1 + .36, .075, E - 8.8, E - 8, 'iron', NL));
    for (const [x, y] of [[.05, 1.8], [1.98, 1.7], [1.96, .5]]) tuft(s, x, y, 5, 'mhay'); return {w: 2, h: 2, solids: s}; };

  /* the board of charges: [who pays, how many coins] */
  const WHO = [[['...kk..', '...kk..', '..rrrk.', '.rrrr.k', '..rr..k', '..k.k.k', '.kk.kk.'], 1], [['...kk.....', '..rrr..kk.', '..rr..kkkk', 'k.kkkkkk..', '.kkkkkkk..', '.k.k..k.k.', '.k.k..k.k.'], 2], [['.yyyyyyy....', '.yyyyyyy....', '.bbbbbbbbbb.', '..kkk.bkkk..', '..k.k..k.k..', '..kkk..kkk..'], 4]];
  MODELS.tollboard = v => { const s = [], x0 = .1, x1 = 1.9, y = .46, Z0 = 9, Z1 = 38; for (const x of [x0, x1]) s.push(box(x - .06, y - .06, 0, x + .06, y + .06, Z1 + 1, 'oak'));
    s.push(box(x0, y - .03, Z0, x1, y + .05, Z1, 'oak'), box(x0 + .1, y + .05, Z0 + 1.4, x1 - .1, y + .07, Z1 - 1.2, 'tface', NL), gable(x0 - .18, y - .3, x1 + .18, y + .36, Z1, Z1 + 7, 'x', 'bshingle'));
    const inks = {k: 'tink', r: v & 1 ? 'blue' : 'tred', b: 'oak', y: 'ochre'};
    WHO.forEach(([P, n], j) => { const z = Z1 - 2.4 - j*8.7; if (j) s.push(box(x0 + .14, y + .06, z + .5, x1 - .14, y + .075, z + 1.2, 'wax', LT)); P.forEach((r, i) => { for (let a = 0; a < r.length;){ const c = r[a]; let m = 1; while (r[a + m] === c) m++; if (inks[c]) s.push(box(.27 + a/16, y + .05, z - i - 1, .27 + (a + m)/16, y + .09, z - i, inks[c], LT)); a += m; } });
      for (let i = 0; i < n; i++){ const X = 1.23 + (i % 2)*.24, Z = z - 1.9 - (i >> 1)*3.6 - (n < 3 ? 1.6 : 0); s.push(rod([X, y + .05, Z], [X, y + .1, Z], 1.6, 'tgold', LT)); } });
    tuft(s, x0 + .12, y + .2, 5, 'mhay'); tuft(s, x1 - .1, y + .2, 4, 'mhay'); return {w: 2, h: 1, solids: s}; };
};
