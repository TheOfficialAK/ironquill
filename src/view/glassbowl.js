/* The Ringing Bowl, painted (src/sim/glassbowl.js has the lie of it): something fell here, and punched a hole, and the sand it landed on ran like water and set as black glass. Real ones were looked at
   first (Meteor Crater in Arizona from the air: a hole in a plain, its rim a low broken swell, one wall in deep shade and the other in full sun, a pale apron thrown out round it; and Wabar in the
   Empty Quarter: black glass half choked with sand, white rock in thin layers under it, black drops lying about for a mile).
   One map of heights does all of it, so the sun, the shade and what hides what agree. Painted a slice at a time on the road there, as the Stair Oak is. */
import { BOWL, deepAt, rimAt, wayIn, landAt, standAt, roadAt } from '../sim/glassbowl.js';
import { hh, since, did, KEPT, dayK } from './sightview.js';
import { AHEAD, nears } from './whitehill.js';
const TAU = Math.PI*2, cl = x => x < 0 ? 0 : x > 1 ? 1 : x, H = (a, b) => { const q = Math.sin(a*127.1 + b*311.7)*43758.5453; return q - Math.floor(q); };
const vn = (x, y) => { const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, s = f*f*(3 - 2*f), t = g*g*(3 - 2*g); return (H(a, b)*(1 - s) + H(a + 1, b)*s)*(1 - t) + (H(a, b + 1)*(1 - s) + H(a + 1, b + 1)*s)*t; };
const ramp = (R, l) => R[Math.max(0, Math.min(R.length - 1, Math.round(cl(l)*(R.length - 1))))], mix = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k];
export const VIEW = {w: 540, h: 800, cx: 270, cy: 405};
const GLASS = [[10, 10, 18], [18, 20, 32], [30, 34, 52], [46, 56, 80], [76, 92, 120], [132, 156, 178], [214, 232, 236]], AMBER = [[36, 18, 22], [74, 36, 26], [128, 68, 32], [188, 116, 48], [236, 180, 92]];
const ROCK = [[62, 54, 72], [96, 84, 98], [140, 124, 124], [182, 164, 150], [214, 198, 178], [238, 226, 206]], DUNE = [[74, 34, 42], [104, 48, 46], [138, 68, 52], [172, 92, 62], [202, 120, 78], [226, 152, 102], [242, 184, 134]], SAND = [[104, 78, 78], [138, 106, 94], [172, 138, 112], [202, 168, 134], [226, 198, 162]], GRIT = [[74, 42, 40], [100, 54, 48], [128, 69, 56], [156, 90, 68], [182, 114, 84], [203, 140, 104]], FUSED = [[24, 20, 32], [42, 32, 44], [62, 46, 56], [88, 64, 68], [118, 88, 84]];
const {RX, RY, FLAT, DEEP} = BOWL;
/* long dunes lying across the wind: a slow back, a sharp crest, a steep face */
const duneAt = (X, Y) => { const q = Math.hypot(X/RX, Y/RY), far = cl((q - 1.5)/.6); if (!far) return 0; const road = Y > 60 ? cl((Math.abs(X - roadAt(BOWL.u + Y/16)*32) - 6)/60) : 1, p = (Y*1.25 + X*.42 + 74*vn(X*.0085 + 3, Y*.012) + 20*vn(X*.03, Y*.04))/78, f = p - Math.floor(p), s = f < .7 ? f/.7 : (1 - f)/.3; return far*road*(6 + 15*vn(X*.011 + 9, Y*.016 + Math.floor(p)*3.7))*s*s*(3 - 2*s); };
/* the plates it burst into where it was fused: which plate, and how near its edge */
const plate = (x, y) => { let d1 = 9, d2 = 9, id = 0; const a = Math.floor(x), b = Math.floor(y); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++){ const q = a + i, w = b + j, d = Math.hypot(q + .15 + .7*H(q, w) - x, w + .15 + .7*H(w, q + 7) - y); if (d < d1){ d2 = d1; d1 = d; id = H(q + 31, w); } else if (d < d2) d2 = d; } return [id, d2 - d1]; };
function* bowlSteps(){ const {w, h, cx, cy} = VIEW, back = new Uint8ClampedArray(w*h*4), front = new Uint8ClampedArray(w*h*4), Z = new Float32Array(w*h), P = new Float32Array(w*h);
  const set = (D, x, y, c, a = 255) => { x = Math.round(x) + cx; y = Math.round(y) + cy; if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y*w + x)*4, k = D[i + 3] ? a/255 : 1; for (let j = 0; j < 3; j++) D[i + j] = c[j]*k + D[i + j]*(1 - k); D[i + 3] = Math.max(D[i + 3], a); };
  /* the heights; along the rim the rock is broken off in blocks */
  for (let j = 0; j < h; j++){ if ((j & 7) === 7) yield; for (let i = 0; i < w; i++){ const X = i - cx, Y = j - cy, q = Math.hypot(X/RX, Y/RY); let z = landAt(X, Y) + duneAt(X, Y); if (q > .88 && q < 1.3){ const a = Math.atan2(Y/RY, X/RX), k = cl(1 - Math.abs(q/rimAt(a) - 1.05)/.14)*(1 - wayIn(X, Y)); z += k*(8*vn(a*8 + 2*vn(X*.05, Y*.08), 7) + 4*vn(a*27, 17) - 3.5); } if (q > 1 && q < 1.95 && !wayIn(X, Y)){ const a = Math.atan2(Y/RY, X/RX), [id, e] = plate(X*.085 + 2*vn(X*.03, Y*.05), Y*.15), hold = 1.15 - (q - 1)*1.45 + (vn(a*9 + 20, 2) - .5)*.5; if (id < hold && e > .07){ P[j*w + i] = id + .01; z += 1.2 + 2.6*H(Math.floor(id*999), 3); } }      /* (the crust, in plates as thick as a hand, some tipped up on others) */
    Z[j*w + i] = z; } }
  const zAt = (i, j) => Z[Math.max(0, Math.min(h - 1, j | 0))*w + Math.max(0, Math.min(w - 1, i | 0))];
  /* each column from the back to the front, so what stands nearer covers what lies behind it */
  const low = new Int16Array(w).fill(-999);
  for (let j = 0; j < h; j++){ if ((j & 3) === 3) yield; for (let i = 0; i < w; i++){ const X = i - cx, Y = j - cy, z = zAt(i, j), sy = Math.round(Y - z), q0 = Math.hypot(X/RX, Y/RY), a = Math.atan2(Y/RY, X/RX), gap = wayIn(X, Y), q = q0/(rimAt(a)*(1 - gap) + gap);
    const gx = (zAt(i + 2, j) - zAt(i - 2, j))/4, gy = (zAt(i, j + 2) - zAt(i, j - 2))/4; let lit = .55 + cl(.5 + (gx*.62 + gy*.3)*.62) - .5;      /* (the sun low in the upper left: what rises to the right faces it) */
    /* what stands between here and the sun */
    let dark = 0; for (let s = 3; s < 74; s += s < 20 ? 4 : 8){ const over = zAt(i - s*.86, j - s*.4) - z - s*.52; if (over > 0){ dark = cl(over/3); break; } }
    const edge = Math.min(i, w - 1 - i, j, h - 1 - j), wild = cl(1 - edge/170), n = vn(X*.06, Y*.11)*.6 + vn(X*.21, Y*.38)*.4; let c, l = lit - dark*.3, inside = q < 1;
    if (inside){ const wall = cl((q - FLAT)/(1 - FLAT)), run = vn(a*26 + 2*vn(a*9, q*4), q*5), rip = Math.sin(q*46 + 5*vn(Math.cos(a)*3 + 9, Math.sin(a)*3) + run*2);
      const bare = .92 - .26*vn(a*5, 3) - .09*vn(a*17, 5);      /* (the glass ran down off the rock; above it the layers lie open) */
      if (wall > bare){ const b = Math.floor((-z + 2.4*vn(a*9, 6))/2.6); c = mix(ramp(ROCK, Math.max(l, .2) + .2 - (b % 2 && Y < 12 ? .2 : 0) + (vn(a*22 + (Y < 12 ? b : 0)*3.1, Y < 12 ? b : 2) - .5)*.44 - (vn(a*40, 31) > .76 ? .2 : 0)), DUNE[2], .18); }
      else if (wall > .03){ let g = l*.9 - .02 + (run - .5)*.42; const e2 = vn(a*26 + .35 + 2*vn(a*9, q*4), q*5); if (run > .73 && e2 < run - .03) g += dark ? .16 : .42; c = ramp(GLASS, g); const shine = Math.exp(-Math.pow((wall - .34 - .1*vn(a*4, 2))/.1, 2)) + .6*Math.exp(-Math.pow((wall - .62)/.06, 2)); c = mix(c, dark ? GLASS[4] : GLASS[6], shine*(.35 + .5*run)*(dark ? .8 : .6)); if (run < .3 && l > .52) c = mix(c, ramp(AMBER, l*.6 + run*.5), .4); if (wall > bare - .06) c = ramp(GLASS, dark ? .5 : .95); }
      else { let g = .28 - dark*.14 + .12*rip*(.4 + q) + (vn(X*.05, Y*.1) - .5)*.3; const sky = vn(X*.028 + 4, Y*.085); if (sky > .58) g += (sky - .58)*(dark ? 1 : 2.1); c = ramp(GLASS, g); if (rip > .955 && vn(X*.1, Y*.2) > .45) c = ramp(GLASS, dark ? .6 : .88); }
      const sd = 1 - Math.hypot((X - 16)/112, (Y - 34)/46) + (vn(X*.045, Y*.09) - .5)*.7 + (vn(X*.2, Y*.4) - .5)*.16, way = gap > .25 + .5*vn(X*.1, Y*.12) && Y > 24;
      if (sd > .08 || way) c = ramp(SAND, .6 - dark*.3 + gx*.2 + .1*Math.sin(Y*.5 + X*.09 + 4*vn(X*.03, Y*.05)) + (vn(X*.3, Y*.5) - .5)*.16 - (sd < .14 && !way ? .16 : 0)); }
    else { const far = cl((q - 1)/.95), crest = z > 3 && zAt(i, j + 3) < z - 1.6 && zAt(i, j - 3) <= z + .6 ? .16 : 0;
      l += (n - .5)*.16 + crest + (Math.sin(Y*.85 + X*.16 + 6*vn(X*.02, Y*.04)) > .72 && !dark ? .07 : 0);
      c = ramp(DUNE, l + .02); const apron = (1 - far)*1.15 + (vn(a*13 + 40, 1) - .5)*.9*(1 - far*.4) + (n - .5)*.5;      /* (pale rock dust thrown out in rays, thinning) */
      if (apron > .5) c = mix(c, ramp(ROCK, l + .12), cl((apron - .5)*1.6)*.7);
      if (q < 1.9 && !gap){ const id = P[j*w + i]; if (id){ c = ramp(FUSED, l*.95 + (id - .5)*.25); if (id > .8 && !dark && vn(X*.2, Y*.3) > .55) c = GLASS[5]; } }
      if (q < 1.06 && n > .4) c = ramp(ROCK, l + .14);
      const rd = Y > 70 ? Math.abs(X - roadAt(BOWL.u + Y/16)*32) : 99, rut = Math.abs(rd - 9), ragged = 17 + 11*vn(Y*.045, X > 0 ? 5 : 15) + 7*vn(X*.2, Y*.3); if (rd < ragged || gap > .35 + .5*vn(X*.09, Y*.1) && Y < 118) c = mix(ramp(SAND, .5 + (lit - .55)*1.3 - dark*.3 + (n - .5)*.34 + (Math.sin(Y*.62 + 5*vn(X*.03, Y*.05)) > .6 ? .12 : 0) - (rut < 2.4 && vn(Y*.05, X > 0 ? 3 : 8) > .1 ? .1 : 0) - (H(X >> 1, Y >> 1) < .03 ? .2 : 0)), DUNE[4], .34 + cl((Y - 110)/170)*.6); }
    if (c && q > 1.3 && wild > 0) c = mix(c, ramp(GRIT, l - .04), wild*.9); if (edge < 120 && vn(X*.022 + 50, Y*.034)*.72 + vn(X*.11, Y*.2)*.18 + H(X >> 1, Y)*.1 > edge/120) c = null;      /* (thinning out into the plain, never to a line) */
    const top = sy, near = Y > 20 && q > .97 && q < 1.5 && !gap;
    if (c){ const tall = top - low[i]; for (let y = Math.min(top, low[i] + 1); y <= top; y++){ let k = c; if (tall > 5 && q > .8 && q < 1.02 && !gap){ const b = Math.floor((y + 2.5*vn(a*12, 6))/2.7), crack = H(Math.floor(a*47 + b*.5), b) < .16; k = mix(ramp(ROCK, .48 + .3*Math.cos(a) + .1*Math.sin(a*3) - (b % 2 ? .16 : 0) - (crack ? .2 : 0) + (vn(a*23 + b*2.7, b) - .5)*.5), DUNE[2], .2); } set(back, X, y, k); } if (near && top <= low[i]) set(front, X, top, c); }
    low[i] = Math.max(low[i], top); } }
  yield;
  /* and past it, the glass that flew: big pieces close by, drops and crumbs further out */
  for (let q = 0; q < 330; q++){ if (q % 40 === 39) yield; const ray = Math.floor(H(q, 40)*15), a = (ray + .5*(H(q, 30) - .5))/15*TAU + .2, rr = 1.1 + 1.25*Math.pow(H(q, 31), 1.7), X = Math.round(Math.cos(a)*RX*rr), Y = Math.round(Math.sin(a)*RY*rr), R = (.8 + 4.6*H(q, 32)*H(q, 33))*cl((2.5 - rr)/1.2); if (wayIn(X, Y) || R < .5) continue; const Y1 = Y - Math.round(zAt(X + cx, Y + cy)), T = R*(1 + H(q, 34)), tip = (H(q, 35) - .5)*1.4;
    for (let x = 0; x < T*1.6; x++) set(back, X + x + 1, Y1 + 1 + x*.3, [40, 18, 30], 120); for (let y = 0; y <= T; y++){ const W = R*(1 - y/(T + 1)); for (let x = -W; x <= W; x++) set(back, X + x + y*tip, Y1 - y, x < -W*.3 ? GLASS[5] : x < W*.35 ? GLASS[3] : GLASS[0]); } if (R > 2) set(back, X + T*tip, Y1 - T, GLASS[6]); }
  return {w, h, cy, back, front}; }
export const bowlArt = () => { const it = bowlSteps(); let q; while (!(q = it.next()).done); return q.value; };

let BOWLS = null, MAKING = null, SEEN = 0;
const sheet = (w, h, D) => { const c = document.createElement('canvas'); /* (drawlint: made once, kept in BOWLS) */ c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(D, w, h), 0, 0); return c; };
const keep = A => { const F = sheet(A.w, A.h, A.front), f = document.createElement('canvas'); /* (drawlint: made once, kept in BOWLS) */ f.width = A.w; f.height = 130; f.getContext('2d').drawImage(F, 0, -A.cy, A.w, A.h); BOWLS = [sheet(A.w, A.h, A.back), f]; MAKING = null; };
/* a few milliseconds a frame while the Company nears it; let go a while after it was last seen (from main.js) */
export function bowlAhead(g){ if (typeof document === 'undefined') return; const t0 = performance.now(); if (!nears(g, 'sight_ringingbowl')){ if ((BOWLS || MAKING) && t0 - SEEN > AHEAD.keep*1000) BOWLS = MAKING = null; return; }
  SEEN = t0; if (BOWLS) return; if (!MAKING) MAKING = bowlSteps(); while (performance.now() - t0 < AHEAD.ms){ const q = MAKING.next(); if (q.done){ keep(q.value); break; } } }
const uv = (u, v) => [u + v, u - v];
/* a note runs round the glass: rings of light going out over the floor and up the wall, from wherever it was struck */
const ring = (g, X, Y, age, str, now) => { const a0 = g.globalAlpha; g.fillStyle = '#d8ecf0'; for (let k = 0; k < 5; k++){ const R = (age - k*.16)*72; if (R < 2 || R > 190) continue; g.globalAlpha = a0*str*Math.max(0, 1 - R/190)*(1 - k*.15); for (let i = 0; i < 130; i++){ const a = i/130*TAU, x = Math.cos(a)*R, y = Math.sin(a)*R*.56, q = Math.hypot(x/RX, y/RY); if (q > 1 || hh(i, k + 40) < .28) continue; const z = deepAt(q) - DEEP; g.fillRect(Math.round(X + x), Math.round(Y + y + z), 2, 1); } } g.globalAlpha = a0; };
export function ringingbowl(F, sr, d, h, sky, now){ if (typeof document === 'undefined') return F; const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), S0 = sr.scene, b = S0.branch, sp = d.spots, st = [];
  SEEN = performance.now(); if (!BOWLS) keep(bowlArt()); const dt = Math.min(.1, Math.max(0, now - (C.t || now))); C.t = now;
  const zOf = (x, y) => standAt((x + y)/2, (x - y)/2);
  /* in the bowl they stand as deep as the glass does; let down on the rope, or hauled up on it, they hang */
  for (const e of [...sr.heroes, ...(sr.npcs || []), ...(sr.foes || [])]){ const z = zOf(e.x, e.y); e.whz = e.whz == null || Math.abs(e.whz - z) > 30 ? z : e.whz + (z - e.whz)*Math.min(1, dt*10); e.heave = Math.round(e.whz); }
  const mid = uv(BOWL.u, BOWL.v), {cx, cy, w} = VIEW;
  /* the near rim stands in front of whoever is down on that side */
  const lip = uv(BOWL.u + 4.9, 0); st.push({x: lip[0], y: lip[1], draw: (g, X, Y) => g.drawImage(BOWLS[1], Math.round(X) - cx, Math.round(Y - 4.9*16))});
  /* the pane over the hollow, and what is left of it */
  const hole = sp.hole, open = b === 'tapping' && did(S0, 'pane') ? Math.min(1, since(sr, 'pane')/.4) : 0, up = b === 'tapping' && did(S0, 'rope');
  if (b === 'heap'){ const gone = did(S0, 'wake'), ag = gone ? since(sr, 'wake') : 0; if (!gone || ag < 1.1) st.push({x: sp.heap[0], y: sp.heap[1], draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y - zOf(...sp.heap)) + (gone ? Math.round(Math.sin(now*50)) : 0); const lift = gone ? ag*16 : Math.round(.6 + .6*Math.sin(now*1.3)); g.fillStyle = '#10111c'; for (let y = 0; y < 21; y++){ const W = 23*Math.sqrt(1 - y/21); g.fillRect(Math.round(X - W), Y + 3 - Math.round(y + lift*y/24), Math.round(W*2), 1); } for (let i = 0; i < 74; i++){ const q = i/74, a = hh(i, 60)*TAU, r = 21*Math.sqrt(1 - q)*(.5 + .5*hh(i, 61)), W = 4 + Math.round(8*hh(i, 62)*(1 - q*.5)), x = X + Math.round(Math.cos(a)*r - W/2), y = Y - Math.round(q*20 + lift*q) + Math.round(Math.sin(a)*r*.42); const c = SHARD[Math.floor(hh(i, 63)*4)]; g.fillStyle = c[0]; g.fillRect(x, y, W, 4); g.fillStyle = c[1]; g.fillRect(x, y, W, 1); g.fillRect(x, y, 1, 3); g.fillStyle = c[2]; g.fillRect(x + W - 2, y + 2, 2, 2); } } }); }
  F.stage = st; F.stageGround = [(g, t, H) => { const [X, Y] = H.S(...mid).map(Math.round); g.drawImage(BOWLS[0], X - cx, Y - cy);
    if (b === 'tapping'){ const [hx, hy0] = H.S(...hole).map(Math.round), hy = hy0 + Math.round(DEEP); if (!open){ const lit = .5 + .5*Math.sin(now*2.2); g.fillStyle = '#232a3e'; oval(g, hx, hy, 17, 8); g.fillStyle = '#3a2a22'; oval(g, hx, hy, 12, 5); g.globalAlpha *= .45 + .35*lit; g.fillStyle = '#c87a34'; oval(g, hx, hy, 7, 3); g.globalAlpha /= .45 + .35*lit; g.fillStyle = '#8fb0c0'; for (let i = 0; i < 9; i++) g.fillRect(hx - 12 + i*3, hy - 6 + (i*i % 5), 2, 1); }
      else { g.fillStyle = '#05060c'; oval(g, hx, hy, 17, 8); g.fillStyle = '#4a2c1c'; oval(g, hx, hy + 3, 11, 4); g.fillStyle = '#b4cad2'; for (let i = 0; i < 26; i++){ const a = i/26*TAU, r = 1 + .22*hh(i, 70); g.fillRect(Math.round(hx + Math.cos(a)*17*r), Math.round(hy + Math.sin(a)*8*r), 2, 1 + (i & 1)); } } } }];
  if (k < .6) st.push({x: sp.mid[0], y: sp.mid[1], draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y - zOf(...sp.mid)); const on = Math.sin(now*11) > -.6 ? '#ffe9a8' : '#ffc860'; g.fillStyle = '#2a2026'; g.fillRect(X - 3, Y - 9, 7, 9); g.fillRect(X - 1, Y - 12, 3, 3); g.fillStyle = on; g.fillRect(X - 2, Y - 7, 5, 5); g.fillStyle = '#fffbe2'; g.fillRect(X, Y - 6, 1, 3); }});
  /* the light: a lamp under the glass, a fire to eat by */
  F.stageLights = []; if (b === 'tapping') F.stageLights.push({x: hole[0], y: hole[1], z: -DEEP, r: 54, c: '255,160,80', a: (open ? .6 : .34)*(1.1 - k*.6), flick: 1});
  if (k < .6) F.stageLights.push({x: sp.mid[0], y: sp.mid[1], z: -6, r: 128, c: '255,196,124', a: .85*(1 - k), flick: 1}, {x: mid[0], y: mid[1], z: -10, r: 190, c: '150,186,240', a: .4*(1 - k)}, ...[[22, -7], [24, 2], [20, 7], [32, -8], [33, 9], [45, -7], [46, 7]].map(([u, v], i) => { const p = uv(u, v); return {x: p[0], y: p[1], z: 0, r: 150, c: '138,166,236', a: (.5 - .03*i)*(1 - k)}; }));      /* (their lantern, set down on the sand, and the moon caught in the glass) */
  F.overlay = (g, S) => { const at = p => { const [X, Y] = S(...p); return [Math.round(X), Math.round(Y - zOf(...p))]; };
    /* struck, it sings */
    for (const [f, p, s] of [['drop', sp.stone, .9], ['tap', hole, .5], ['tap2', hole, .6], ['pane', hole, .8], ['wake', sp.heap, .9]]) if (p && did(S0, f) && since(sr, f) < 3.4) ring(g, ...at(p), since(sr, f), s, now);
    /* the rope, from the rim down to whoever is on it */
    if (up && since(sr, 'rope') < 60){ const [x0, y0] = at(sp.rope), [x1, y1] = at(hole); g.fillStyle = '#d8c296'; for (let i = 0; i <= 40; i++){ const q = i/40; g.fillRect(Math.round(x0 + (x1 - x0)*q), Math.round(y0 - 13 + (y1 - y0 + 13)*q + 4*Math.sin(q*Math.PI)), 1, 1); } }
    /* the sun goes along the edge of it, a glint at a time; sand runs in over the rim and never stops */
    const [X, Y] = S(...mid).map(Math.round), a0 = g.globalAlpha; for (let i = 0; i < 7; i++){ const p = (now*.13 + hh(i, 80)) % 1, a = -Math.PI*(.06 + .88*hh(i, 81 + Math.floor(now*.13 + hh(i, 80)))), tw = Math.sin(p*Math.PI), R = rimAt(a), x = Math.round(X + Math.cos(a)*RX*R*.97), y = Math.round(Y + Math.sin(a)*RY*R*.97 + 5); if (tw < .55) continue; g.globalAlpha = a0*(tw - .5)*2*(.35 + .65*k); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); } g.globalAlpha = a0;
    g.fillStyle = '#c8a888'; for (let i = 0; i < 16; i++){ const p = (now*.5 + hh(i, 90)) % 1, x = X + 62 + Math.round(6*hh(i, 91) - p*9), y = Y - 72 + Math.round(p*p*44); g.fillRect(x, y, 1, 2); } };
  return F; }
const oval = (g, x, y, a, b) => { for (let i = -b; i <= b; i++){ const w = Math.round(a*Math.sqrt(1 - i*i/(b*b + .01))); if (w > 0) g.fillRect(x - w, y + i, w*2, 1); } }, SHARD = [['#1a1c2a', '#8fb0c0', '#0a0a12'], ['#2c3450', '#d6e8ec', '#14141f'], ['#6e3820', '#ecb45c', '#2a1618'], ['#121420', '#5a7090', '#0a0a12']];
