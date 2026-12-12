/* Highmoor's oval arena in the fight view (iq-m5-404; the user, 12 Dec: "the oval arena should be large enough so we feel
   the depth. and perhaps have crowds and stuff overlooking"). The sim lays only the sand and leaves the stands' ring void
   (sim/arenamap.js); this draws the stands along the true oval, never cell by cell:
   - the podium wall round the sand, coursed stone with a lit coping;
   - the tiers of the stands, each a riser and a seat row, rising away on the far side (each higher row farther, its people
     smaller and hazed toward the sky) and kept low on the near side so the sand stays in view (as a dungeon's near walls
     are cut low), the height easing round between them so no step ever shows;
   - the crowd on every seat row, two lines of people to a row, baked in two frames (the second with a wave of arms up
     running round) that the view swaps while a fight is on, so the stands cheer;
   - a colonnade of dark arches along the far rim with the guilds' banners, and the King's box at the far middle under a
     striped canopy;
   - at each end of the sand a gate: the way in cut through the stands, roofed where it leaves the arena, between two
     crenellated gate towers.
   The view looks along the oval's short axis, so a wall square to the long axis is seen edge on: a gate is a cut seen from
   above, framed by its towers, not an arch face. Baked once into sectors (screen pixels about the arena's middle), each
   drawn in the depth order and culled off screen: at most SECTORS draws a frame, whatever the crowd. Every edge is a curve
   or broken by noise or a merlon, nothing ruled straight across the ground. View only. */
const BOWL = {sectors: 64, cut: 6, nearRise: 1.6, col: 13, box: 3, gate: 1, tower: 3, crown: 14};      // sectors round; the near rows' first cut and rise; the colonnade's height; the King's box over this tier; the gate's sectors either side of each end, its towers' outer sector; the towers over the stands
const SQ = Math.SQRT2*16, SV = Math.SQRT2*8;      // screen pixels for a cell along u (across) and v (into the picture)
const BAKED = new WeakMap();
const mk = (w, h) => { const c = (typeof document !== 'undefined' && document.createElement) ? document.createElement('canvas') : new OffscreenCanvas(w, h); c.width = w; c.height = h; return c; };
const CROWD = [[192, 83, 58], [61, 109, 179], [232, 195, 90], [106, 163, 90], [232, 226, 210], [138, 79, 160], [217, 137, 74], [74, 138, 138], [176, 58, 90], [240, 208, 168]];
const SKIN = [[226, 184, 150], [176, 128, 96], [204, 156, 120], [140, 96, 70]];
const BANNERS = [[[122, 58, 58], [216, 192, 112]], [[46, 90, 58], [224, 224, 224]], [[74, 58, 122], [192, 160, 96]], [[48, 96, 160], [240, 240, 240]], [[160, 96, 32], [32, 32, 32]]];
const STONE = [158, 146, 128], STONE_D = [100, 90, 84], HAZE = [196, 200, 210], ROYAL = [168, 36, 48], GOLD = [232, 196, 90], CREAM = [236, 226, 200];
const mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
const shade = (a, k) => k < 0 ? mix(a, [12, 10, 20], -k) : mix(a, [255, 246, 220], k);
const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const hash = (a, b, c) => { let h = (a*374761393 + b*668265263 + c*2147483647) | 0; h = (h ^ (h >>> 13))*1274126177; return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
/* a convex polygon filled row by row: exact pixels, the same in every browser, no seams between neighbouring quads */
function poly(g, q, c){ g.fillStyle = css(c); let y0 = Infinity, y1 = -Infinity; for (const p of q){ y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  for (let y = Math.floor(y0); y <= Math.ceil(y1); y++){ const yc = y + .5; let a = Infinity, b = -Infinity;
    for (let i = 0; i < q.length; i++){ const [x0, ya] = q[i], [x1, yb] = q[(i + 1) % q.length]; if ((ya <= yc && yb >= yc) || (yb <= yc && ya >= yc)){ if (ya === yb){ a = Math.min(a, x0, x1); b = Math.max(b, x0, x1); } else { const x = x0 + (x1 - x0)*(yc - ya)/(yb - ya); a = Math.min(a, x); b = Math.max(b, x); } } }
    if (b >= a) g.fillRect(Math.round(a), y, Math.max(1, Math.round(b) - Math.round(a)), 1); } }

/* how far round the near side a point of the oval is: 1 on the far arc, 0 on the near, easing between */
const farOf = th => { const s = -Math.sin(th), t = Math.max(0, Math.min(1, (s + .35)/.7)); return t*t*(3 - 2*t); };
/* a tier's seat height in pixels at the angle th (k from 0) */
function zOf(o, k, th){ const full = o.podium + (k + 1)*o.rise, low = BOWL.cut + (k + 1)*BOWL.nearRise; return low + (full - low)*farOf(th); }
const podOf = (o, th) => { const F = farOf(th); return o.podium*F + BOWL.cut*(1 - F); };
/* the screen point (from the arena's middle) of the angle th, s cells out from the sand's edge, z pixels up */
const at = (o, th, s, z) => [SQ*(o.A + s)*Math.cos(th), SV*(o.B + s)*Math.sin(th) - z];
/* which part a sector is: the stands, a gate's way in, or one of its towers (edge: the one by the way in) */
function partOf(si, M){ for (const end of [0, M/2]){ let dd = ((si - end) % M + M) % M; if (dd > M/2) dd -= M; const a = Math.abs(dd);
    if (a <= BOWL.gate) return {kind: 'gate'}; if (a <= BOWL.tower) return {kind: 'tower', edge: a === BOWL.gate + 1, side: Math.sign(dd)}; } return {kind: 'stands'}; }
const towerTop = (o, th) => zOf(o, o.tiers - 1, th) + BOWL.col*farOf(th) + BOWL.crown;

/* the stands for this arena: {sec: [{ox, oy, w, h, key, part, far, cv: [frame0, frame1] once baked}], o} or null. Only
   the frame and the place are worked out here; bakeBowl paints them a few at a time */
export function bowlOf(d){ if (!d || !d.oval) return null; let K = BAKED.get(d); if (K) return K;
  const o = d.oval, T = o.tiers, t = o.tier, M = BOWL.sectors, sec = [];
  for (let s = 0; s < M; s++){ const a0 = s/M*2*Math.PI - Math.PI/M, a1 = a0 + 2*Math.PI/M, am = (a0 + a1)/2, far = Math.sin(am) < 0, part = partOf(s, M);
    const pts = []; for (const th of [a0, am, a1]) for (const ss of part.kind === 'gate' ? [-.6, T*t + .9] : [-.3, T*t + .3]) for (const z of [0, Math.max(towerTop(o, a0), towerTop(o, a1)) + 18]) pts.push(at(o, th, ss, z));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), ox = Math.floor(Math.min(...xs)) - 4, oy = Math.floor(Math.min(...ys)) - 4, w = Math.ceil(Math.max(...xs)) - ox + 5, h = Math.ceil(Math.max(...ys)) - oy + 5;
    /* its place in the depth order, by the map's x + y (= the middle's + √2·v): a gate's way in is ground, under all;
       the far stands at the podium's foot (behind all on the sand); the near stands and towers at the rim (in front) */
    const ss = far ? 0 : T*t, v = (o.B + ss)*Math.sin(am), key = part.kind === 'gate' ? -1e6 : o.cx + o.cy + Math.SQRT2*v - (far ? 1.5 : 0);
    sec.push({s, a0, a1, far, part: part.kind, pt: part, ox, oy, w, h, key, cv: null}); }
  K = {sec, o, left: M}; BAKED.set(d, K); return K; }

/* paints the stands' sectors still unbaked, those want() asks for first, until ms have gone (as the ground is baked, a
   little each frame, view/ground.js): a sector not yet baked is simply not drawn that frame */
export function bakeBowl(K, ms, want){ if (!K || !K.left) return 0; const clock = typeof performance !== 'undefined' ? performance : Date, end = clock.now() + ms; let n = 0;
  for (const pass of [0, 1]) for (const q of K.sec){ if (q.cv || (pass === 0 && want && !want(q))) continue; if (n && clock.now() > end) return n;
    const arms = [], c0 = paintSector(K.o, q.a0, q.a1, q.far, q.ox, q.oy, q.w, q.h, arms, q.s, q.pt), c1 = arms.length ? mk(q.w, q.h) : c0;
    if (arms.length){ const g1 = c1.getContext('2d'); g1.drawImage(c0, 0, 0); for (const [x, y, ww, hh, c] of arms){ g1.fillStyle = c; g1.fillRect(x, y, ww, hh); } }
    q.cv = [c0, c1]; K.left--; n++; }
  return n; }

/* one sector, painted: the stands (risers and seat rows from the back forward with their crowd, the podium wall, the
   colonnade, banners and the King's box where they fall), or a gate's way in, or a gate tower */
function paintSector(o, a0, a1, far, ox, oy, w, h, arms, si, part){ const cv = mk(w, h), g = cv.getContext('2d'), T = o.tiers, t = o.tier, R = T*t; g.imageSmoothingEnabled = false;
  const steps = Math.max(6, Math.ceil((a1 - a0)*(o.A + R)*SQ/2)), dth = (a1 - a0)/steps;
  const P = (th, s, z) => { const [x, y] = at(o, th, s, z); return [x - ox, y - oy]; };
  const quad = (q, c) => poly(g, q, c);
  const light = th => .1 - .16*(Math.cos(th)*.8 + Math.sin(th)*.6);      // a face toward the middle, lit from the upper left
  if (part.kind === 'gate'){ paintGate(o, a0, steps, dth, g, P, quad, si); return cv; }
  if (part.kind === 'tower'){ paintTower(o, a0, a1, far, steps, dth, g, P, quad, si, part); return cv; }
  const order = far ? [...Array(T).keys()].reverse() : [...Array(T).keys()];
  for (let i = 0; i < steps; i++){ const th0 = a0 + i*dth, th1 = th0 + dth + .002, thm = th0 + dth/2, F = farOf(thm);
    for (const k of order){ const zk = zOf(o, k, thm), zb = k ? zOf(o, k - 1, thm) : podOf(o, thm), s0 = k*t, s1 = (k + 1)*t, haze = far ? Math.min(.42, k*.06*F) : 0, n = hash(si, i, k);
      const seat = mix(shade(STONE, .06 + (n - .5)*.08), HAZE, haze), riser = mix(shade(STONE_D, light(thm) - .1 + (n - .5)*.06), HAZE, haze);
      if (far || F > .45) quad([P(th0, s0, zb), P(th1, s0, zb), P(th1, s0, zk), P(th0, s0, zk)], riser);      // the riser, facing the sand
      quad([P(th0, s0, zk), P(th1, s0, zk), P(th1, s1, zk), P(th0, s1, zk)], seat);      // the seat row, seen from above
      // the crowd on this row, two lines of people, the back line first; smaller and hazier up the far side; arms up in the wave
      const sc = far ? Math.max(.55, 1 - k*.07*F) : 1, every = 2.6/sc;
      for (const line of [.72, .3]){ const sl = s0 + t*line, [xa, ya] = at(o, th0, sl, 0), [xb, yb] = at(o, th1, sl, 0), m = Math.max(1, Math.round(Math.hypot(xb - xa, yb - ya)/every));
        for (let j = 0; j < m; j++){ const r = hash(si*31 + i, k*3 + (line > .5 ? 1 : 0), j); if (r < .1 || (!far && k === 0 && F < .5)) continue;      // (the near first row stands as people the view draws, sim/arenamap.js d.crowd)
          const th = th0 + (j + .5)/m*dth, [x, y] = P(th, sl + (hash(i, j, k) - .5)*.12, zk), c = mix(CROWD[(r*97 | 0) % CROWD.length], HAZE, haze), sk = mix(SKIN[(r*53 | 0) % 4], HAZE, haze), up = Math.sin(th*7 - k*.7) > .25;
          const X = Math.round(x), Y = Math.round(y);
          if (sc > .7){ g.fillStyle = css(c); g.fillRect(X - 1, Y - 2, 2, 2); g.fillStyle = css(shade(c, -.22)); g.fillRect(X, Y - 1, 1, 1); g.fillStyle = css(sk); g.fillRect(X - 1, Y - 4, 2, 2); if (up) arms.push([X - 2, Y - 6, 1, 2, css(sk)], [X + 1, Y - 6, 1, 2, css(sk)]); }
          else { g.fillStyle = css(c); g.fillRect(X, Y - 2, 1, 2); g.fillStyle = css(sk); g.fillRect(X, Y - 3, 1, 1); if (up) arms.push([X + (j & 1 ? 1 : -1), Y - 4, 1, 1, css(sk)]); } } } }
    // the near side's outer wall, its face toward the eye, and the podium's coping round the sand
    if (!far){ const zo = zOf(o, T - 1, thm); quad([P(th0, R, zo), P(th1, R, zo), P(th1, R, 0), P(th0, R, 0)], shade(STONE_D, -.12 + (hash(si, i, 99) - .5)*.08)); }
    { const zp = podOf(o, thm); quad([P(th0, -.12, zp), P(th1, -.12, zp), P(th1, .1, zp), P(th0, .1, zp)], shade(STONE, .22)); }
    // the podium wall's face round the sand (far side: full height, coursed; near side: unseen, its back to the eye)
    if (far || F > .45){ const zp = podOf(o, thm), c = shade(mix(STONE_D, STONE, .45), light(thm) + (hash(si, i, 7) - .5)*.07);
      quad([P(th0, 0, 0), P(th1, 0, 0), P(th1, 0, zp), P(th0, 0, zp)], c);
      g.fillStyle = css(shade(c, -.18)); for (let z = 5; z < zp - 1; z += 5){ const [x0, y0] = P(th0, 0, z), [x1, y1] = P(th1, 0, z + ((i + z) % 3 === 0 ? .8 : 0)); g.fillRect(Math.round(Math.min(x0, x1)), Math.round((y0 + y1)/2), Math.max(1, Math.round(Math.abs(x1 - x0))), 1); } }
    // the far rim: a colonnade of columns and dark arches under a lit cornice; a banner now and then
    if (F > .3){ const zt = zOf(o, T - 1, thm), ch = BOWL.col*F, col = (si*steps + i) % 4 === 0, c = col ? shade(STONE, .16) : mix([46, 40, 50], HAZE, .2);
      quad([P(th0, R, zt), P(th1, R, zt), P(th1, R, zt + ch), P(th0, R, zt + ch)], c);
      quad([P(th0, R - .25, zt + ch), P(th1, R - .25, zt + ch), P(th1, R + .15, zt + ch + 1), P(th0, R + .15, zt + ch + 1)], shade(STONE, .3));
      if ((si*steps + i) % 11 === 5){ const B = BANNERS[(si + i) % BANNERS.length], [bx, by] = P(thm, R - .1, zt + ch); g.fillStyle = 'rgb(86,64,46)'; g.fillRect(Math.round(bx), Math.round(by) - 4, 1, 4);
        for (let jj = 0; jj < 9; jj++){ const wv = Math.round(Math.sin(jj*.8 + si)*.7), tip = jj > 6 ? jj - 6 : 0; for (let ii = tip; ii < 6 - tip; ii++){ g.fillStyle = css(shade(ii < 3 ? B[0] : B[1], ((ii + wv) % 3 === 0) ? -.18 : .04)); g.fillRect(Math.round(bx) + 1 + ii + wv, Math.round(by) - 4 + jj, 1, 1); } } } }
    // the King's box at the far middle: a red drape over its tier's riser, a striped canopy on posts, the court seated under it
    const dk = Math.abs(Math.atan2(Math.sin(thm + Math.PI/2), Math.cos(thm + Math.PI/2)));
    if (dk < .14){ const k = BOWL.box, zk = zOf(o, k, thm), zb = zOf(o, k - 1, thm), s0 = k*t, s1 = (k + 2)*t, zc = zk + 15, edge = dk > .11;
      quad([P(th0, s0 - .02, zb), P(th1, s0 - .02, zb), P(th1, s0 - .02, zk), P(th0, s0 - .02, zk)], shade(ROYAL, (i % 2 ? -.1 : 0)));
      { const [x0, y0] = P(th0, s0 - .02, zk), [x1, y1] = P(th1, s0 - .02, zk); g.fillStyle = css(GOLD); g.fillRect(Math.round(Math.min(x0, x1)), Math.round((y0 + y1)/2), Math.max(1, Math.round(Math.abs(x1 - x0))), 1); }
      if (!edge && i % 2){ const [x, y] = P(thm, s0 + t*.5, zk); g.fillStyle = css([110, 60, 150]); g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 3, 3); g.fillStyle = css(SKIN[0]); g.fillRect(Math.round(x), Math.round(y) - 5, 2, 2); g.fillStyle = css(GOLD); g.fillRect(Math.round(x), Math.round(y) - 6, 2, 1); }
      if (edge){ for (const ss of [s0, s1]){ const [x, y] = P(thm, ss, zk), [, yt] = P(thm, ss, zc); g.fillStyle = css(shade(GOLD, -.3)); g.fillRect(Math.round(x), Math.round(yt), 1, Math.round(y - yt)); } }
      quad([P(th0, s0 - .25, zc), P(th1, s0 - .25, zc), P(th1, s1, zc + 2), P(th0, s1, zc + 2)], (Math.floor((thm + Math.PI/2)*40) & 1) ? ROYAL : CREAM);
      { const [x0, y0] = P(th0, s0 - .25, zc), [x1] = P(th1, s0 - .25, zc); g.fillStyle = css(GOLD); for (let x = Math.round(Math.min(x0, x1)); x <= Math.round(Math.max(x0, x1)); x++) g.fillRect(x, Math.round(y0) + (x % 3 === 0 ? 2 : 1), 1, 1); } } }
  return cv; }

/* a gate's way in: the stands cut through, the passage's floor (worn sand darkening outward), roofed for its outer half
   (the arch over the way out, seen from above), a portcullis' teeth where the roof starts */
function paintGate(o, a0, steps, dth, g, P, quad, si){ const T = o.tiers, R = T*o.tier, roof = R*.5;
  for (let i = 0; i < steps; i++){ const th0 = a0 + i*dth, th1 = th0 + dth + .002;
    for (let s = -.3, j = 0; s < R + .2; s += .5, j++){ const f = Math.max(0, s)/R, n = hash(si, i, j); quad([P(th0, s, 0), P(th1, s, 0), P(th1, s + .52, 0), P(th0, s + .52, 0)], mix(shade([196, 166, 116], (n - .5)*.06), [40, 32, 30], f*.75)); }
    const zr = podOf(o, th0) + 8; quad([P(th0, roof, zr), P(th1, roof, zr), P(th1, R + .2, zr), P(th0, R + .2, zr)], shade(STONE, -.04 + (hash(si, i, 5) - .5)*.08));
    quad([P(th0, roof - .15, zr + 1), P(th1, roof - .15, zr + 1), P(th1, roof + .1, zr + 1), P(th0, roof + .1, zr + 1)], shade(STONE, .25));
    { const [x, y] = P(th0 + dth/2, roof - .05, 0); g.fillStyle = 'rgb(46,40,44)'; g.fillRect(Math.round(x), Math.round(y) - 3, 1, 3); } } }

/* a gate tower: a block over the stands' height either side of the way in, its top crenellated (merlons round both
   edges, never a ruled line), its outer face toward the eye on the near side, its face to the way in on the far side */
function paintTower(o, a0, a1, far, steps, dth, g, P, quad, si, part){ const T = o.tiers, R = T*o.tier, side = part.side;
  const Ht = Math.max(towerTop(o, a0), towerTop(o, a1)), stone = th => shade(STONE, .02 + .14*Math.cos(th)*(far ? 1 : -1));
  // the face to the way in (only the far tower's shows): the plane at the sector's edge by the gate, with an archer's slit up it
  if (far && part.edge){ const tb = side < 0 ? a1 : a0;
    for (let s = -.2, j = 0; s < R + .2; s += .5, j++) quad([P(tb, s, 0), P(tb, s + .52, 0), P(tb, s + .52, Ht), P(tb, s, Ht)], shade(STONE_D, .06 + (hash(si, j, 11) - .5)*.08));
    // coursed: a mortar line every few pixels up, the joints staggered from course to course; a lit corner on the sand's side
    for (let z = 5, c = 0; z < Ht - 1; z += 5, c++){ const [x0, y0] = P(tb, -.2, z), [x1, y1] = P(tb, R + .2, z); g.fillStyle = css(shade(STONE_D, -.12)); for (let x = Math.round(Math.min(x0, x1)); x < Math.max(x0, x1); x++){ const f = (x - x0)/(x1 - x0), y = Math.round(y0 + (y1 - y0)*f); g.fillRect(x, y, 1, 1); if ((x + c*5) % 11 === 0) g.fillRect(x, y + 1, 1, 4); } }
    { const [x0, y0] = P(tb, -.2, 0), [, y1] = P(tb, -.2, Ht); g.fillStyle = css(shade(STONE, .3)); g.fillRect(Math.round(x0), Math.round(y1), 2, Math.round(y0 - y1)); }
    for (let z = 14; z < Ht - 10; z += 18) for (const s of [R*.3, R*.7]){ const [x, y] = P(tb, s, z); g.fillStyle = 'rgb(30,24,28)'; g.fillRect(Math.round(x) - 1, Math.round(y) - 6, 2, 6); g.fillRect(Math.round(x), Math.round(y) - 7, 1, 1); }
    // a door at its foot by the sand, round headed, dark inside
    { const [x, y] = P(tb, R*.12, 0); g.fillStyle = 'rgb(24,18,22)'; for (let dx = -3; dx <= 3; dx++){ const hh = 11 - Math.round(dx*dx/3); g.fillRect(Math.round(x) + dx, Math.round(y) - hh, 1, hh); } } }
  for (let i = 0; i < steps; i++){ const th0 = a0 + i*dth, th1 = th0 + dth + .002, thm = th0 + dth/2, n = hash(si, i, 3);
    if (!far){ quad([P(th0, R + .1, Ht), P(th1, R + .1, Ht), P(th1, R + .1, 0), P(th0, R + .1, 0)], shade(STONE_D, -.05 + (n - .5)*.08));
      g.fillStyle = css(shade(STONE_D, -.2)); for (let z = 6; z < Ht - 2; z += 6){ const [x0, y0] = P(th0, R + .1, z), [x1, y1] = P(th1, R + .1, z); g.fillRect(Math.round(Math.min(x0, x1)), Math.round((y0 + y1)/2) + (i + z) % 2, Math.max(1, Math.round(Math.abs(x1 - x0))), 1); } }
    else quad([P(th0, -.1, 0), P(th1, -.1, 0), P(th1, -.1, Ht), P(th0, -.1, Ht)], shade(STONE_D, .05 + (n - .5)*.08));      // (its face to the sand, seen nearly edge on)
    quad([P(th0, -.15, Ht), P(th1, -.15, Ht), P(th1, R + .15, Ht), P(th0, R + .15, Ht)], stone(thm));      // its top
    // merlons along both edges of the top, gaps between, so its outline is broken
    if (i % 2 === 0) for (const s of [-.15, R - .55]){ quad([P(th0, s + .7, Ht), P(th1, s + .7, Ht), P(th1, s + .7, Ht + 3), P(th0, s + .7, Ht + 3)], shade(STONE_D, .1)); quad([P(th0, s, Ht + 3), P(th1, s, Ht + 3), P(th1, s + .7, Ht + 3), P(th0, s + .7, Ht + 3)], shade(STONE, .26)); }
    if (i === (steps >> 1) && part.edge){ const B = BANNERS[si % BANNERS.length], [bx, by] = P(thm, R*.5, Ht); g.fillStyle = 'rgb(86,64,46)'; g.fillRect(Math.round(bx), Math.round(by) - 14, 1, 14);
      for (let jj = 0; jj < 6; jj++) for (let ii = 0; ii < 7 - (jj > 3 ? jj - 3 : 0); ii++){ g.fillStyle = css(shade(B[jj < 3 ? 0 : 1], (ii + jj) % 3 ? 0 : -.15)); g.fillRect(Math.round(bx) + 1 + ii, Math.round(by) - 14 + jj + (ii > 4 ? 1 : 0), 1, 1); } } } }

/* the measures for the policing: sectors, the pixels they cover, and how long baking took */
export function bowlReport(d){ const clock = typeof performance !== 'undefined' ? performance : Date, t0 = clock.now(); BAKED.delete(d); const K = bowlOf(d); bakeBowl(K, Infinity); const ms = clock.now() - t0;
  let px = 0; for (const s of K.sec) px += s.w*s.h*(s.cv[1] === s.cv[0] ? 1 : 2); return {sectors: K.sec.length, gates: K.sec.filter(s => s.part === 'gate').length, towers: K.sec.filter(s => s.part === 'tower').length, px, ms}; }
export { BOWL, partOf };
