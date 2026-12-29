/* Ironquill: ways that stand in water, built and not painted on it (a boardwalk on its piles, a causeway of stone).
   Alastair, of the drowned tower's boards and the lighthouse's causeway lying flat on the water: "id expect some stilts for the
   wooden walkways or something". A map gives `d.over` = {tiles, kind, at, dir, bank, rail, posts}: `tiles` is the map's own with
   water under the way (view/ground.js paints that, so the water runs on beneath), `at(x, y)` whether a point is on the way,
   `dir(x, y)` 1 where the boards lie across a way that runs along x. The top is at the floor's own height and the water stands
   OVER.drop pixels below it, so everybody walks on it as on any floor. The way is painted once a map; only the water at its foot
   moves. View only. */
export const OVER = {drop: 21, stone: 17, pile: 2, board: .235};
const KEPT = new WeakMap(), TAU = Math.PI*2;
const hh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0)/4294967296; };
const BOARDS = [[176, 160, 134], [158, 141, 115], [140, 123, 99], [120, 104, 84]], PILE = [[140, 119, 92], [104, 85, 64], [72, 58, 44], [44, 36, 30]], STONE = [[152, 152, 146], [128, 129, 126], [106, 108, 108], [82, 85, 88]], WEED = [62, 82, 44], KELP = [84, 76, 36];
const mix = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k], dim = (a, k) => [a[0]*k, a[1]*k, a[2]*k];
/* the painted way: {cv, x0, y0 (its corner on the map's own screen), feet: where a pile goes into the water, foot: its water line} */
export function overWater(d){ const O = d.over; if (!O || typeof document === 'undefined') return null; let K = KEPT.get(d); if (K) return K;
  const stone = O.kind === 'stone', D = stone ? OVER.stone : OVER.drop, W = d.W, H = d.H; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (O.tiles[y*W + x] !== d.tiles[y*W + x]){ x0 = Math.min(x0, (x - y - 1)*16); x1 = Math.max(x1, (x - y + 1)*16); y0 = Math.min(y0, (x + y)*8); y1 = Math.max(y1, (x + y + 2)*8); }
  x0 -= 24; x1 += 24; y0 -= 24; y1 += D + 24; const w = x1 - x0, h = y1 - y0, cv = document.createElement('canvas'); cv.width = w; cv.height = h;      /* (drawlint: made once a map, kept in KEPT) */
  const g = cv.getContext('2d'), I = g.createImageData(w, h), P = I.data, feet = [], foot = [], seen = new Set();
  const X = (i, j) => { const a = (i + x0 + .5)/32, b = (j + y0 + .5)/16; return [a + b, b - a]; }, put = (n, c, a = 255) => { P[n] = c[0]; P[n + 1] = c[1]; P[n + 2] = c[2]; P[n + 3] = a; };
  const deep = (x, y) => O.bank ? Math.max(0, Math.min(1, O.bank(x, y))) : 1;      // (1 out over the water, 0 where the way comes down on the bank: its legs shorten)
  for (let i = 0; i < w; i++){ let under = -1, ed = 0, al = 0, cap = -1, dr = D;      // each column from the top down: the boards, then what hangs below their near edge
    for (let j = 0; j < h; j++){ const n = (j*w + i)*4, [x, y] = X(i, j);
      if (O.at(x, y)){ under = 0; const [px, py] = X(i, j + 1); ed = 0; al = 0;
        if (!O.at(px, py)){ const eY = !O.at(x, y + .07); ed = eY ? 1 : 2; al = eY ? x : y; cap = -1; for (let q = 0; q < .2 && cap < 0; q += .03) if (!O.at(eY ? x + q + .03 : x, eY ? y : y + q + .03)) cap = q;      /* (a pile under every outer corner) */
          dr = Math.round(D*deep(x, y)); }
        const lipX = !O.at(x - .07, y), lipY = !O.at(x, y - .07), cut = !O.at(x + .09, y) || !O.at(x, y + .09);
        if (stone){ /* slabs laid rough, worn hollow along the middle where everybody walks, wet, with weed creeping in from the edges */
          const u = x*.62 + y*.24, v = y*.74 - x*.2 + hh(Math.floor(u), 5)*.6, a = Math.floor(u), b = Math.floor(v), fu = u - a, fv = v - b, q = hh(a, b*7 + 3), joint = fu < .07 || fv < .08; let c = mix(STONE[q < .4 ? 0 : 1], STONE[2], q*.6);
          if (joint) c = STONE[3]; else if (fu < .13 || fv < .15) c = mix(c, [186, 188, 180], .35); else if (hh(i, j) < .1) c = dim(c, .88);
          const edge = O.edge ? O.edge(x, y) : 1; if (edge < .5 && hh(i >> 1, j) < .75 - edge*1.5) c = mix(c, hh(i, j >> 1) < .5 ? WEED : KELP, .62); if (!joint && q > .72 && fu > .3 && fu < .8 && fv > .3 && fv < .75) c = mix(c, [112, 140, 154], .55);
          put(n, dim(c, lipX || lipY ? 1.08 : .96)); continue; }
        const along = O.dir(x, y) ? x : y, across = O.dir(x, y) ? y : x, k = Math.floor(along/OVER.board), f = along/OVER.board - k, q = hh(k, 11), nail = Math.abs((across % 1) - .16) < .035 && f > .4 && f < .75; let c = BOARDS[1 + Math.floor(q*2.2)];
        if (hh(k*3 + Math.floor(across*1.6), 17) < .1) c = mix(c, WEED, .25); if (f < .2) c = dim(BOARDS[3], .42); else if (f < .42) c = mix(c, BOARDS[0], .75); if (hh(Math.floor(across*9), k) < .13) c = dim(c, .87); if (nail) c = [64, 54, 46];
        if (cut) c = mix(c, BOARDS[0], .4); put(n, c); continue; }
      if (under < 0) continue; under++; if (under > dr + 13) continue; if (!ed){ under = -1; continue; }
      const side = ed === 1 ? .92 : .7, h0 = under;
      if (stone){ if (h0 <= dr){ const row = Math.floor((h0 + hh(Math.floor(al*2.1), 3)*2)/5), u = al*2.1 + row*.47, s = Math.floor(u), q = hh(s, row + 40); let c = mix(STONE[1], STONE[3], .2 + q*.6); if (u - s < .1 || (h0 + Math.floor(hh(s, 9)*2)) % 5 === 0) c = dim(STONE[3], .55); else if ((h0 % 5) === 1) c = mix(c, [190, 192, 184], .3);
          const wet = h0/dr; if (wet > .35) c = dim(c, .78); if (hh(Math.floor(al*9), 71)*1.1 < wet) c = mix(c, hh(Math.floor(al*13), h0 >> 1) < .55 ? WEED : KELP, .75); put(n, dim(c, side)); if (h0 === dr && i % 2 === 0) foot.push([i + x0, j + y0, hh(i, 5)]); }
        else put(n, [14, 26, 36], Math.round(120*(1 - (h0 - dr)/13))); continue; }
      if (h0 <= 4){ let c = h0 === 1 ? BOARDS[0] : h0 < 4 ? BOARDS[2] : dim(BOARDS[3], .6); if (h0 > 1 && ((al*1 + .3) % 3) < .05) c = dim(c, .55); put(n, dim(c, side)); continue; }      // the beam along the edge
      const r = .105, m = cap >= 0 ? r*2 - cap : ((al % OVER.pile) + OVER.pile) % OVER.pile, on = m < r*2, back = Math.abs(m - .62) < r*.8, t = (h0 - 4)/Math.max(1, dr - 4);      // a pile every two cells, its fellow across the way showing dark behind it, and the braces between
      const brace = Math.abs((m - r)/(OVER.pile) - t) < .06 || Math.abs((m - r)/(OVER.pile) - 1 + t) < .06;
      if (on && h0 <= dr + 1){ const f = m/(r*2); let c = f < .25 ? PILE[1] : f < .55 ? PILE[0] : f < .8 ? PILE[2] : PILE[3]; if (t > .62) c = dim(c, .66); if (t > .78) c = mix(c, WEED, hh(i, h0) < .7 ? .7 : .35); put(n, dim(c, side + .3)); const id = ed + ':' + Math.floor(al/OVER.pile + .001) + ':' + Math.round(ed === 1 ? y : x); if (h0 >= dr && !seen.has(id)){ seen.add(id); feet.push([i + x0 + 1, j + y0, hh(i, j)]); } continue; }
      if (h0 <= dr){ if (brace) put(n, dim(PILE[t > .6 ? 2 : 1], side + .02)); else if (back) put(n, dim(PILE[2], .8)); else put(n, [10, 15, 20], Math.round(232 - 90*t)); continue; }
      const e = (h0 - dr)/13, wob = m + .06*Math.sin(h0*1.3); if (wob > 0 && wob < r*2 && h0 % 3) put(n, [30, 26, 22], Math.round(150*(1 - e))); else put(n, [10, 18, 24], Math.round(130*(1 - e))); } }
  g.putImageData(I, 0, 0);
  /* a rail of posts and slack rope along the far side */
  const pt = (x, y) => [(x - y)*16 - x0, (x + y)*8 - y0];
  for (const L of O.rail || []){ const N = Math.max(1, Math.round(Math.hypot(L[2] - L[0], L[3] - L[1])/2)), Q = Array.from({length: N + 1}, (_, i) => pt(L[0] + (L[2] - L[0])*i/N, L[1] + (L[3] - L[1])*i/N).map(Math.round));
    for (const [k, [a, b]] of Q.entries()){ const top = 15 + Math.round(hh(k, a)*2); for (const [dx, c] of [[-1, '#a48c6a'], [0, '#7c6549'], [1, '#4a3b2c']]){ g.fillStyle = c; g.fillRect(a + dx, b - top, 1, top + 1); } g.fillStyle = '#c0a985'; g.fillRect(a - 1, b - top, 2, 1); g.fillStyle = 'rgba(16,20,24,.35)'; g.fillRect(a + 2, b, 4, 1); }
    for (let k = 0; k < N; k++) for (const z of [13, 7]){ /* (drawlint: made once a map, kept in KEPT) */ const [a, b] = Q[k], [c, e] = Q[k + 1], n = Math.abs(c - a); for (let i = 1; i < n; i++){ const t = i/n, yy = Math.round(b + (e - b)*t - z + 3*4*t*(1 - t)), xx = a + Math.sign(c - a)*i; g.fillStyle = i % 3 ? '#b59b6c' : '#8a7048'; g.fillRect(xx, yy, 1, 1); g.fillStyle = 'rgba(30,24,18,.5)'; g.fillRect(xx, yy + 1, 1, 1); } } }
  K = {cv, x0, y0, feet, foot}; KEPT.set(d, K); return K; }
/* laid on the ground, under everybody: the way, and the water moving at its foot */
export const overGround = d => (g, now, H) => { const K = overWater(d); if (!K) return; const [ax, ay] = H.S(0, 0), X = Math.round(ax), Y = Math.round(ay), a0 = g.globalAlpha; g.drawImage(K.cv, X + K.x0, Y + K.y0); g.fillStyle = '#d8e8e8';
  for (const [x, y, s] of K.feet){ const p = (now*.32 + s) % 1, r = 3 + Math.round(p*6); g.globalAlpha = a0*(1 - p)*.6; g.fillRect(X + x - r, Y + y + 1, 3, 1); g.fillRect(X + x + r - 2, Y + y + 1, 3, 1); g.fillRect(X + x - (r >> 1), Y + y + 1 + (r >> 2), r, 1); }
  for (const [x, y, s] of K.foot){ const k = .5 + .5*Math.sin(now*1.1 + x*.11 + s*2); g.globalAlpha = a0*(.25 + .65*k)*(.4 + .6*s); g.fillRect(X + x - 1, Y + y - Math.round(k*2), 3, 1); if (s > .7){ g.globalAlpha *= .5; g.fillRect(X + x, Y + y + 3, 4, 1); } } g.globalAlpha = a0; };
/* a pile standing proud of the near edge, for the depth order (somebody behind it is hidden by it), and what sits on it */
export function proudPile(x, y, top, bird){ return {x, y, dk: .2, draw: (g, X, Y, now) => { X = Math.round(X); Y = Math.round(Y); for (const [dx, c] of [[-2, '#8c7758'], [-1, '#b29a76'], [0, '#9a8260'], [1, '#6c573f'], [2, '#44362a']]){ g.fillStyle = c; g.fillRect(X + dx, Y - top, 1, top + 2); } g.fillStyle = '#c9b38e'; g.fillRect(X - 1, Y - top - 1, 3, 1); g.fillStyle = '#d6c59a'; g.fillRect(X - 2, Y - top + 5, 5, 1); g.fillRect(X - 2, Y - top + 7, 5, 1); if (bird) bird(g, X, Y - top - 1); }}; }
