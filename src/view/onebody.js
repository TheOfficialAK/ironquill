/* A monster's body in one piece (the user, 23 Dec: "movement is emulated but the pixels shifting give it this weird splits
   across the body", and "is he walking or floating haha"). The rig (view/rig.js) cut every beast, crawler and giant into
   straight-edged pieces and slid them past each other, so the cuts opened as it moved. Now a monster's body is bent, never
   cut: a pose is a smooth field of shifts over the whole figure, and every pixel of the frame looks up where it came from,
   so nothing can open between two neighbours whatever the pose. Its legs are found in its own drawing (legsOf) and turn
   about the row where they join the body, which no pose moves; one with no legs apart (a serpent, a slug, a robe) keeps
   its foot on the ground and the bend runs through it. Pure pixel work, no DOM, so the policing (tools/police/onebody423.mjs)
   reads the very frames the game paints. View only. */
const sm = k => k <= 0 ? 0 : k >= 1 ? 1 : k*k*(3 - 2*k), cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const ONEBODY = {
  legs: [.14, .46],                // how much of the height a leg may be, least and most
  wide: .45,                       // a run of the foot wider than this share of the figure is no leg: a belly, a robe, roots
  tol: .17,                        // a foot stands within this share of the height of the lowest one (the far legs stand higher)
  serpent: 1.5,                    // a legless body this many times as long as high winds along the floor; a taller one heaves
  far: .34,                        // seen from behind the far feet stand higher still
  // legless whatever their drawing shows below: coils, tails, fins, a hundred little legs, a trail of light
  belly: /^(mgc_wb_(mirecoil|skerry)|mg?c_(beast_centipede|fungal|lurker|wraith)|mq_fin_seal)/, trail: /^m[bgx]_(champ_)?(aurora|wraith|bound|shard_heart)/,
  // on the wing or adrift: held off the floor over a small shadow, rising and falling
  fly: /^(mc_shard_moth|mc_wraith_ice|mg_shard_heart|m[bgx]_(champ_)?(aurora|wraith)|m[bg]_bound|ms_(beast_bats|construct_shards|fungal_spores|fey_wisps|crone_rooks|wraith_motes|blight_moths|rime_flurry|shard_splinters|gaunt_breath|fin_skuas|aurora_glimmer|storm_feathers))/};
/* the legs of a figure: d its pixels (RGBA, W wide), box [x0, y0, x1, y1] in them, cap the legs looked for (4, or 2 upright).
   {kind: 'legs' | 'hem' | 'belly', h: the row they join the body, sole, mask: 0 the body, n + 1 the leg n, legs: [{x (its
   foot), top (the middle of its join), front, side}]} */
export function legsOf(d, W, box, name, cap, upright){
  const [x0, y0, x1, y1] = box, H = y1 - y0 + 1, Wd = x1 - x0 + 1, sole = y1, op = (x, y) => d[(y*W + x)*4 + 3] > 40;
  const none = {kind: 'hem', h: sole - Math.max(2, Math.round(H*(upright ? .26 : .34))), sole, legs: [], mask: null};
  if (ONEBODY.belly.test(name) || ONEBODY.trail.test(name)) return Object.assign(none, {kind: 'belly'});
  const tol = Math.max(1, Math.round(H*(/_bk$/.test(name) && !upright ? ONEBODY.far : ONEBODY.tol))), lo = Math.max(2, Math.round(H*ONEBODY.legs[0])), hi = Math.round(H*ONEBODY.legs[1]), lab = new Int16Array(Wd*H), st = [];
  let best = null, bs = -1;
  for (let len = lo; len <= hi; len++){ const h = sole - len + 1; lab.fill(0); const C = []; let n = 0;
    for (let x = x0; x <= x1; x++){ if (!op(x, h) || lab[(h - y0)*Wd + x - x0]) continue; n++; const c = {n, a: x, b: x, y: h, px: 0, ja: x, jb: x, fx: 0, fn: 0}; st.push(x, h); lab[(h - y0)*Wd + x - x0] = n;      // (grown from the join: what hangs loose below it stays the body's)
      while (st.length){ const y = st.pop(), u = st.pop(); c.px++; if (u < c.a) c.a = u; if (u > c.b) c.b = u; if (y > c.y) c.y = y; if (y === h){ if (u < c.ja) c.ja = u; if (u > c.jb) c.jb = u; }
        for (const [w, v] of [[u - 1, y], [u + 1, y], [u, y - 1], [u, y + 1]]){ if (w < x0 || w > x1 || v < h || v > sole) continue; const i = (v - y0)*Wd + w - x0; if (!lab[i] && op(w, v)){ lab[i] = n; st.push(w, v); } } }
      C.push(c); }
    const G = C.filter(c => c.y >= sole - tol), big = Math.max(0, ...G.map(c => c.px)), L = G.filter(c => c.px >= big*.16 && c.px >= len*1.3); if (L.length < 2 || L.some(c => c.b - c.a + 1 > Wd*ONEBODY.wide)) continue;      // (the body itself on the floor between them: no legs to part)
    const s = Math.min(L.length, cap) + 3*len/H; if (s > bs){ bs = s; best = {h, L, lab: lab.slice()}; } }
  if (!best) return none;
  const lab1 = best.lab, mid = (x0 + x1)/2; let legs = best.L.map(c => { let sx = 0, n = 0; for (let y = c.y - 1; y <= c.y; y++) for (let x = c.a; x <= c.b; x++) if (lab1[(y - y0)*Wd + x - x0] === c.n){ sx += x; n++; } return {n: c.n, x: n ? sx/n : (c.a + c.b)/2, foot: c.y, a: c.a, b: c.b}; }).sort((a, b) => a.x - b.x);
  if (upright && legs.length > 2){ let sx = 0, n = 0; for (let y = y0; y < best.h; y++) for (let x = x0; x <= x1; x++) if (op(x, y)){ sx += x; n++; }      // (on two legs: the pair the body stands over; an arm, an axe or a cloth hung to the floor stays the body's)
    const cx = sx/Math.max(1, n); let pair = null, ps = 1e9; for (let i = 0; i < legs.length; i++) for (let j = i + 1; j < legs.length; j++){ const v = Math.abs((legs[i].x + legs[j].x)/2 - cx) + .15*(legs[j].x - legs[i].x); if (v < ps){ ps = v; pair = [legs[i], legs[j]]; } } legs = pair; }
  legs.forEach((l, i) => { l.front = l.x > mid; l.side = i % 2; }); const at = new Map(legs.map((l, i) => [l.n, i + 1])), mask = new Uint8Array(Wd*H);
  for (let i = 0; i < mask.length; i++) mask[i] = at.get(lab1[i]) || 0;
  return {kind: 'legs', h: best.h, sole, legs, mask, x0, y0, Wd, H};
}
/* how a legless body goes: 'wind' (a serpent, a centipede, a fish: the bend runs down its length along the floor), 'heave'
   (a slug), 'neck' (a sea serpent up out of its waves), 'trail' (what drifts: its train sways) */
export const bellyOf = name => /skerry/.test(name) ? 'neck' : /fungal/.test(name) ? 'heave' : ONEBODY.trail.test(name) ? 'trail' : 'wind';
/* everything the bend needs of a look seen one way, worked out once: name, its pixels d (W x H canvas), box, F the family's
   cuts from the anchor (AX, AY) for an upright figure, null for a beast */
export function bodyOf(d, W, H, box, name, F, AX, AY, swarm){
  const [x0, y0, x1, y1] = box; if (swarm) return {kind: 'swarm', box, name, bits: bitsOf(d, W, box), fly: ONEBODY.fly.test(name), line: null, h: y1 + 1};
  const B = legsOf(d, W, box, name, F ? 2 : 4, !!F); Object.assign(B, {box, name, F: F || null, AX, AY, fly: ONEBODY.fly.test(name), go: B.kind === 'belly' ? bellyOf(name) : null});
  if (B.kind === 'belly' && B.go !== 'wind') B.h = y1; else if (B.kind === 'belly') B.h = y1 + 1;
  // the row its bend dies out at, and how fast it grows above it
  const span = Math.max(4, B.h - y0), n = H + 1; B.V = new Float32Array(n); for (let y = 0; y < n; y++) B.V[y] = sm((B.h - y)/(span*.6));
  B.X = new Float32Array(W); B.Y = new Float32Array(n); B.TL = new Float32Array(W);
  if (!F){ const Wd = x1 - x0 + 1; for (let x = 0; x < W; x++){ B.X[x] = sm((x - (x1 - Wd*.5))/(Wd*.34)); B.TL[x] = sm((x0 + Wd*.26 - x)/(Wd*.24)); } for (let y = 0; y < n; y++) B.Y[y] = sm((B.h - y)/(span*.4)); B.neck = Wd*.34; }
  else { const k = Math.max(1, (AY - y0)/30), hy = AY + F.head, m = 3.5*k; B.X.fill(1); for (let y = 0; y < n; y++) B.Y[y] = sm((hy + m - y)/(2*m)); B.neck = 2*m; }
  B.line = groundOf(d, W, B); return B;
}
/* a swarm's creatures: each patch of touching pixels one of them, the specks gone with the nearest */
function bitsOf(d, W, box){ const [x0, y0, x1, y1] = box, Wd = x1 - x0 + 1, H = y1 - y0 + 1, lab = new Int16Array(Wd*H), C = [], st = []; const op = (x, y) => d[(y*W + x)*4 + 3] > 0;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ if (!op(x, y) || lab[(y - y0)*Wd + x - x0]) continue; const c = {px: [], sx: 0, sy: 0}; C.push(c); st.push(x, y); lab[(y - y0)*Wd + x - x0] = C.length;
    while (st.length){ const v = st.pop(), u = st.pop(); c.px.push(u, v); c.sx += u; c.sy += v; for (let b = Math.max(y0, v - 1); b <= Math.min(y1, v + 1); b++) for (let a = Math.max(x0, u - 1); a <= Math.min(x1, u + 1); a++){ const i = (b - y0)*Wd + a - x0; if (!lab[i] && op(a, b)){ lab[i] = C.length; st.push(a, b); } } } }
  const big = C.filter(c => c.px.length >= 24), at = c => [c.sx*2/c.px.length, c.sy*2/c.px.length];
  for (const c of C) if (c.px.length < 24 && big.length){ const [a, b] = at(c); let best = big[0], bd = 1e9; for (const o of big){ const [u, v] = at(o), q = (u - a)**2 + (v - b)**2; if (q < bd){ bd = q; best = o; } } (best.more || (best.more = [])).push(c.px); }
  return (big.length ? big : C).map(c => (c.more || []).reduce((a, q) => a.concat(q), c.px)); }
/* where a body meets the floor: {x0, x1, a, b (the line y = a + b*x its feet or its belly lie on), at: the floor under each
   column of a winding body, ry} in the look's canvas */
function groundOf(d, W, B){ const [x0, y0, x1, y1] = B.box, H = y1 - y0 + 1, Wd = x1 - x0 + 1, P = [];
  if (B.kind === 'legs') for (const l of B.legs) P.push([l.x, l.foot]);
  else for (let x = x0; x <= x1; x++) for (let y = y1; y >= y0; y--) if (d[(y*W + x)*4 + 3] > 40){ if (y >= B.h - 1 || B.kind === 'belly') P.push([x, y]); break; }
  const wind = B.go === 'wind', use = wind ? P.filter(p => p[0] < x0 + Wd*.62) : B.kind === 'belly' ? P.filter(p => p[1] >= y1 - H*.12) : P; let n = 0, sx = 0, sy = 0, xx = 0, xy = 0; for (const [x, y] of use){ n++; sx += x; sy += y; xx += x*x; xy += x*y; }
  const den = n*xx - sx*sx; let b = n > 1 && den ? (n*xy - sx*sy)/den : 0; if (!(wind || B.kind === 'legs' && /_bk$/.test(B.name))) b = 0; b = cl(b, -.9, .9); const a = n ? (b ? (sy - b*sx)/n : Math.max(...use.map(p => p[1]))) : y1;
  let lo = x0, hi = x1; if (B.kind === 'legs'){ lo = Math.min(...B.legs.map(l => l.a)); hi = Math.max(...B.legs.map(l => l.b)); } else if (!wind && use.length){ lo = use[0][0]; hi = use[use.length - 1][0]; }
  const L = {x0: lo, x1: hi, a, b, ry: Math.max(2, Math.min(H*.1, Wd*.09)), feet: B.kind === 'legs' ? B.legs.map(l => [l.x, l.foot, (l.b - l.a + 1)/2]) : []};
  if (wind){ const w = Math.max(2, Math.round(Wd*.07)), at = new Float32Array(Wd); for (let i = 0; i < P.length; i++){ let s = 0, k = 0; for (let j = Math.max(0, i - w); j <= Math.min(P.length - 1, i + w); j++){ s += P[j][1]; k++; } at[P[i][0] - x0] = Math.max(s/k, a + b*P[i][0]); } L.at = at; L.ax = x0; L.ry = Math.max(2, H*(b < -.2 ? .1 : .12)); }
  return L; }
/* the soft shadow under all of it, its darkest where it meets the floor: {a: alpha field, w, h, x, y} at scale sc, x and y from
   the anchor; f true when it faces left, small for what hovers */
export function shadeUnder(B, AX, AY, sc, f, k){ const G = B.line; if (!G) return null; const pad = 2, small = B.fly ? .62 : 1, mid = (G.x0 + G.x1)/2, hw = Math.max(4, ((G.x1 - G.x0 + 1)/2 + 2)*small), ry = Math.max(2, G.ry*sc*(B.fly ? .8 : 1));
  const fl = x => G.at ? (() => { const i = cl(Math.round(x) - G.ax, 0, G.at.length - 1); return G.at[i] || G.a + G.b*x; })() : G.a + G.b*x;
  const X0 = Math.floor((mid - hw - AX)*sc) - pad, X1 = Math.ceil((mid + hw + 1 - AX)*sc) + pad; let lo = 1e9, hi = -1e9; for (let x = mid - hw; x <= mid + hw; x++){ const y = fl(x); if (y < lo) lo = y; if (y > hi) hi = y; } for (const q of G.feet){ if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
  const Y0 = Math.floor((lo - AY)*sc - ry) - pad, Y1 = Math.ceil((hi - AY + 1)*sc + ry) + pad, w = X1 - X0, h = Y1 - Y0, a = new Float32Array(w*h);
  for (let u = 0; u < w; u++){ const x = (X0 + u + .5)/sc + AX, e = (x - mid)/hw; if (Math.abs(e) >= 1) continue; const r = ry*Math.sqrt(1 - e*e*e*e), cy = (fl(x) + .4 - AY)*sc - Y0;
    for (let v = Math.max(0, Math.floor(cy - r)); v <= Math.min(h - 1, Math.ceil(cy + r)); v++){ const q = (v + .5 - cy)/r; if (q*q < 1) a[v*w + (f ? w - 1 - u : u)] = k*Math.pow(1 - q*q, .8)*Math.min(1, (1 - Math.abs(e))*4)*(G.feet.length ? .75 : 1); } }
  if (!B.fly) for (const [fx, fy, r0] of G.feet){ const rx = Math.max(2, (r0 + 1)*sc), r = Math.max(1.5, rx*.38), cx = (fx + .5 - AX)*sc - X0, cy = (fy + .5 - AY)*sc - Y0;
    for (let v = Math.max(0, Math.floor(cy - r)); v <= Math.min(h - 1, Math.ceil(cy + r)); v++) for (let u = Math.max(0, Math.floor(cx - rx)); u <= Math.min(w - 1, Math.ceil(cx + rx)); u++){ const q = ((u + .5 - cx)/rx)**2 + ((v + .5 - cy)/r)**2; if (q < 1){ const i = v*w + (f ? w - 1 - u : u); a[i] = Math.max(a[i], k*Math.pow(1 - q, .7)); } } }
  return {a, w, h, x: f ? -X1 : X0, y: Y0}; }
const wdf = B => B.box[2] - B.box[0] + 1;
/* one frame of the body: src and out the look's canvas as 32-bit pixels (W x H), P the pose (view/rig.js: g the body, hd the
   head, bk the far side, ar the near arm, la, lb the front and hind (or left and right) legs, tl the tail, br a breath, wv
   [phase 0..1, how much] the bend of a legless body, nolegs when its legs are drawn apart), flip mirrored. keep(x, y): the
   pixels of the body itself (a weapon arm's are not). Returns the box painted, or null */
export function bendBody(src, out, W, H, B, P, flip, k, keep){
  const [x0, y0, x1, y1] = B.box, bb = [W, H, -1, -1], put = (x, y, v) => { if (x < 0 || y < 0 || x >= W || y >= H) return; out[y*W + (flip ? W - 1 - x : x)] = v; if (x < bb[0]) bb[0] = x; if (x > bb[2]) bb[2] = x; if (y < bb[1]) bb[1] = y; if (y > bb[3]) bb[3] = y; };
  if (B.kind === 'swarm'){ const j = P.j || 0; B.bits.forEach((q, i) => { const t = (j/8 + i*.377) % 1*6.283, ox = Math.round(Math.sin(t)*(B.fly ? 1.4 : .8)), oy = B.fly ? Math.round(Math.cos(t + i)*1.4) : -(Math.sin(t*2) > .3 ? 1 : 0); for (let n = 0; n < q.length; n += 2) put(q[n] + ox, q[n + 1] + oy, src[q[n + 1]*W + q[n]]); }); return fin(); }
  const g = P.g || [0, 0], hd = P.hd || [0, 0], bk = P.bk || [0, 0], ar = P.ar && !P.arm ? P.ar : null, tx = Math.round(P.air ? g[0] : g[0]*.4), ty = Math.round(P.air ? g[1] : g[1] < 0 ? g[1]*.4 : 0), span = Math.max(4, B.h - y0);
  const lx = cl(g[0] - tx + (P.ar && !P.arm ? P.ar[1]*.6 : 0), -span*.36, span*.36), ly = cl(g[1] - ty - (P.up ? k : 0), -span*.3, span*.3), nk = B.neck*.5, hx = cl(hd[0], -nk, nk), hy = cl(hd[1], -nk, nk), tl = P.tl ? Math.max(1, k) : 0, br = P.br ? Math.max(1, Math.round(k*.7)) : 0;
  const F = B.F, px = F ? x0 + wdf(B)*.35 : 0, py = F ? B.AY + F.pivot[1] : 0, th = ar ? cl(ar[0]*.12, -.2, .2) : 0, aw = F ? Math.max(4, x1 - px) : 1, a1 = ar ? cl(ar[1]*.6, -aw*.3, aw*.3) : 0, a2 = ar ? cl(ar[2], -aw*.4, aw*.4) : 0, bx = F ? B.AX + F.back[0] : 0, bw = Math.max(3, (bx - x0)*.8);
  const wv = P.wv, wd = x1 - x0 + 1, lam = B.go === 'wind' ? Math.max(12, wd*.62) : span*1.1, A = wv ? Math.max(1, Math.min(wd*.03, lam*.07))*wv[1] : 0, ph = wv ? wv[0] : 0, twoPi = Math.PI*2;
  const len = Math.max(1, B.sole - B.h), op = v => (v >>> 24) > 0;
  // the legs, when the pose holds them: each turned about its join, the far side's first
  if (B.kind === 'legs' && !P.nolegs) for (const s of [1, 0]) B.legs.forEach((l, i) => { if (l.side !== s) return; const o = (F ? l.side === 0 : l.front) ? P.la : P.lb; let dx = o ? cl(o[0], -len*.8, len*.8) : 0, dy = o ? cl(o[1], -len*.6, len*.3) : 0;
    let y1s = B.h - 1, s1 = 0; const row = (y, ys, sh) => { for (let x = l.a; x <= l.b; x++) if (B.mask[(ys - B.y0)*B.Wd + x - B.x0] === i + 1) put(x + sh + tx, y + ty, src[ys*W + x]); };
    for (let y = B.h; y <= B.sole + 2; y++){ const ys = Math.round(B.h + (y - B.h)/(1 + dy/len)); if (ys > B.sole) break; const sh = Math.round(dx*(y - B.h)/len); for (let v = y1s + 1; v < ys; v++) row(y, v, sh); if (sh !== s1) row(y, ys, s1); row(y, ys, sh); y1s = ys; s1 = sh; } });
  const pad = Math.ceil(Math.abs(lx) + Math.abs(hx) + Math.abs(bk[0]) + Math.abs(a1) + Math.abs(tx) + A) + (th ? Math.ceil(span*.4) : 0) + 2, pd = Math.ceil(Math.abs(ly) + Math.abs(hy) + Math.abs(ty) + Math.abs(a2) + tl + br + A) + (th ? Math.ceil(aw*.5) : 0) + 2;
  const Yb = B.kind === 'hem' && P.nolegs ? B.h - 1 : y1, legs = B.kind === 'legs';
  for (let y = Math.max(0, y0 - pd); y <= Math.min(H - 1, y1 + pd); y++){ const q = y - ty, V = q < 0 ? 1 : B.V[q], Y = q < 0 ? 1 : B.Y[q], sway = wv && B.go !== 'wind' && B.go !== 'heave' ? A*Math.sin(twoPi*(q/lam - ph))*(B.go === 'trail' ? sm((q - y0)/(y1 - y0)) : V) : 0;
    for (let x = Math.max(0, x0 - pad); x <= Math.min(W - 1, x1 + pad); x++){ const u = x - tx; if (u < 0 || u >= W) continue; const X = B.X[u]*Y; let ex = lx*V + hx*X + sway, ey = (ly - br)*V + hy*X;
      if (F){ if (u < bx + 2 && (bk[0] || bk[1])){ const w = sm((bx + 2 - u)/bw)*V; ex += bk[0]*w; ey += bk[1]*w; }
        if (ar && u > px && q > py - aw){ const w = sm((u - px)/aw)*V*sm((q - py + aw)/aw);      // (the arm and its shoulder, never the head over them)
          ex += a1*w; ey += a2*w; if (th){ const c = Math.cos(th*w), s = Math.sin(th*w), rx = u - px, ry = q - py; ex += rx - (rx*c + ry*s); ey += ry - (ry*c - rx*s); } } }
      else if (tl) ey -= tl*B.TL[u]*Y;
      if (A){ if (B.go === 'wind') ey += A*Math.sin(twoPi*((u - x0)/lam + ph))*(1 - .55*sm((u - x0)/wd)); else if (B.go === 'heave') ey -= A*1.4*Math.max(0, Math.sin(twoPi*((u - x0)/lam*1.6 + ph)))*V; }
      const sx = Math.round(u - ex), sy = Math.round(q - ey); if (sx < x0 || sx > x1 || sy < y0 || sy > Yb) continue;
      if (legs && sy >= B.h && B.mask[(sy - B.y0)*B.Wd + sx - B.x0]) continue;
      const v = src[sy*W + sx]; if (op(v) && (!keep || keep(sx, sy))) put(x, y, v); } }
  return fin();
  function fin(){ if (bb[2] < 0) return null; if (flip){ const a = bb[0]; bb[0] = W - 1 - bb[2]; bb[2] = W - 1 - a; } return bb; }
}
/* the foot of a robe, a rooted mass or legs drawn as one: its left end brought to a, its right end to b (px from where it
   stands), one cloth between them; from two rows above the join, so it lies under the body's edge */
export function bendHem(src, W, B, a, b, out, w, h, X0, Y0, flip){ const [x0, , x1, y1] = B.box, len = Math.max(1, y1 - B.h), m = (B.line.x0 + B.line.x1)/2, hw = Math.max(2, (B.line.x1 - B.line.x0)*.42);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const u = X0 + x, v = Y0 + y, f = cl((v - B.h)/len, 0, 1), s = sm((u - m)/(2*hw) + .5), sx = Math.round(u - (a[0] + (b[0] - a[0])*s)*f), sy = Math.round(v - (a[1] + (b[1] - a[1])*s)*f);
    if (sx < x0 || sx > x1 || sy < B.h - 2 || sy > y1) continue; const c = src[sy*W + sx]; if (c >>> 24) out[y*w + (flip ? w - 1 - x : x)] = c; } }
