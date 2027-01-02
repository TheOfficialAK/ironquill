/* The Ringing Bowl, painted (src/sim/glassbowl.js has its shape): something fell here, and the splash it made never came down again. Real ones were looked at first (Wabar in the Empty Quarter:
   a bowl of black glass half choked with sand, its walls "like the battlements of some great castle", bleached white rock in thin layers under the glass, black drops lying about for a mile).
   Painted a slice at a time on the road there, as the Stair Oak is. */
import { BOWL, outAt, deepAt } from '../sim/glassbowl.js';
import { hh, since, did, KEPT, dayK } from './sightview.js';
import { AHEAD, nears } from './whitehill.js';
const TAU = Math.PI*2, cl = x => x < 0 ? 0 : x > 1 ? 1 : x, H = (a, b) => { const q = Math.sin(a*127.1 + b*311.7)*43758.5453; return q - Math.floor(q); };
const vn = (x, y) => { const a = Math.floor(x), b = Math.floor(y), f = x - a, g = y - b, s = f*f*(3 - 2*f), t = g*g*(3 - 2*g); return (H(a, b)*(1 - s) + H(a + 1, b)*s)*(1 - t) + (H(a, b + 1)*(1 - s) + H(a + 1, b + 1)*s)*t; };
const ramp = (R, l) => R[Math.max(0, Math.min(R.length - 1, Math.round(cl(l)*(R.length - 1))))], mix = (a, b, k) => [a[0] + (b[0] - a[0])*k, a[1] + (b[1] - a[1])*k, a[2] + (b[2] - a[2])*k];
export const VIEW = {w: 560, h: 380, cx: 280, cy: 200};
const GLASS = [[10, 10, 18], [18, 20, 32], [30, 34, 52], [46, 56, 80], [76, 92, 120], [132, 156, 178], [214, 232, 236]], AMBER = [[36, 18, 22], [74, 36, 26], [128, 68, 32], [188, 116, 48], [236, 180, 92]];
const ROCK = [[74, 70, 84], [110, 104, 114], [150, 142, 144], [188, 180, 174], [218, 210, 198], [240, 234, 220]], SCORCH = [[40, 28, 34], [62, 42, 46], [92, 60, 56], [126, 84, 70], [160, 114, 90]], RED = [[58, 28, 34], [84, 40, 38], [112, 55, 45], [142, 76, 57], [174, 106, 78], [204, 146, 112]], SAND = [[92, 76, 76], [126, 104, 94], [160, 134, 114], [192, 166, 138], [216, 194, 164]];
const {RX, RY, FLAT, DEEP} = BOWL;
/* the crown of the splash: one thin sheet thrown up all round, scalloped along its top, drawn out into a blunt finger here and there with a drop on it, and broken down in places. Its height at an angle */
const FINGERS = Array.from({length: 17}, (_, i) => ({a: (i + .2 + .6*H(i, 1))/17*TAU, h: 9 + 15*H(i, 2), w: .035 + .03*H(i, 3), k: i, bead: 2.4 + 2.2*H(i, 6)}));
const off = (a, b) => { const d = Math.abs(a - b) % TAU; return Math.min(d, TAU - d); }, gapAt = a => Math.sin(a) > .3 && Math.abs(Math.cos(a)) < BOWL.gap + .04*vn(a*30, 2);
const sheetAt = a => { const b = -Math.sin(a), tall = b > 0 ? 13 + 15*b : 6 + 7*(1 + b), broke = Math.max(.3 + .3*vn(a*15, 6), cl((vn(a*3.1 + 20, 1) - .27)*5)); let h = tall*(.5 + .55*vn(a*6, 4) + .3*vn(a*19, 11))*broke + 2*Math.abs(Math.sin(a*33)); for (const F of FINGERS) h += F.h*(b > -.1 ? 1 : .4)*Math.exp(-Math.pow(off(a, F.a)/F.w, 2))*(.25 + .75*broke); const g = Math.sin(a) > .3 ? cl((Math.abs(Math.cos(a)) - BOWL.gap)*5 + .5*(vn(a*25, 8) - .5)) : 1; return h*g; };
function* bowlSteps(){ const {w, h, cx, cy} = VIEW, back = new Uint8ClampedArray(w*h*4), front = new Uint8ClampedArray(w*h*4);
  const put = (D, x, y, c, a = 255) => { x = Math.round(x) + cx; y = Math.round(y) + cy; if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y*w + x)*4, k = D[i + 3] ? a/255 : 1; for (let j = 0; j < 3; j++) D[i + j] = c[j]*k + D[i + j]*(1 - k); D[i + 3] = Math.max(D[i + 3], a); };
  /* what it did to the ground: heaved up into a lip all round, scorched, and streaked outward with glass that flew; thinning away to nothing, never to a line */
  const heave = (q, a) => { const sn = Math.sin(a); if (gapAt(a)) return 0; const t = cl((1.5 - q)/.5); return 17*t*t*(.55 + .75*vn(a*4.4 + 30, 5))*(.75 + .5*vn(a*17, q*9))*Math.max(.55, cl((.55 - sn)/.5)); };
  for (let Y = -cy; Y < h - cy; Y++){ if ((Y & 7) === 0) yield; for (let X = -cx; X < w - cx; X++){ const q = Math.hypot(X/RX, Y/RY), a = Math.atan2(Y/RY, X/RX); if (q < .985 || q > 1.95) continue; const ray = vn(a*11 + 40, 1)*.55 + vn(a*29 + 9, 2)*.3, reach = 1.2 + ray*.62, n = vn(X*.07, Y*.13)*.6 + vn(X*.22, Y*.4)*.4, e = (reach - q)/(reach - .97) + (n - .5)*.5; if (e <= 0) continue; const z = heave(q, a); if (z < 1.5 && e < .34 && H(X >> 1, Y) > e*3) continue;
    const sl = (heave(q + .05, a) - z)*-.09, l = .34 + .3*(n - .3) - Math.cos(a)*(.1 + sl)*1.5 + Math.sin(a)*.06 - (q < 1.03 ? .06 : 0);
    /* the plain's own red ground, heaved up; and where it broke, the pale rock that lay under it, showing a ledge at a time through the sand */
    const led = z*.34 + vn(a*7, 3)*2.2 + vn(X*.06, Y*.1)*1.3, f = led - Math.floor(led), bare = vn(a*5.3 + 11, 3)*.62 + vn(a*21 + 3, q*11)*.34 + (1.16 - q)*.9 - .1, face = Math.max(1, Math.round(z)); 
    let c = ramp(RED, l); if (z > 2 && bare > .5) c = mix(ramp(ROCK, l + .2 + (f < .26 ? -.34 : f > .8 ? .2 : 0)), RED[3], .2 + .2*n); else if (e > .3 && vn(a*46, q*7) > .71 && z < 6) c = ramp(GLASS, .2 + n*.5); else if (z < 3) c = mix(c, ramp(SCORCH, l), .5);
    put(back, X, Y - z, c); if (z > .6) for (let k = 1; k <= face; k++){ const b = Math.floor((Y - z + k + 2*vn(X*.09, 8))/2.4), deep = k/face; put(back, X, Y - z + k, q < 1.03 ? mix(ramp(ROCK, .62 - deep*.34 - (b % 2 ? .16 : 0) - Math.cos(a)*-.16 + .2*(vn(X*.2, b) - .5)), RED[2], .22) : c); } } }
  yield;
  /* the drops that did fall: black beads of it, lying where they rolled */
  for (let q = 0; q < 240; q++){ const a = H(q, 30)*TAU, rr = 1.12 + .8*H(q, 31), X = Math.cos(a)*RX*rr, Y = Math.sin(a)*RY*rr, R = .6 + 1.9*H(q, 32)*H(q, 33)*(2 - rr); for (let y = -R; y <= R; y += .5) for (let x = -R; x <= R; x += .5) if (Math.hypot(x, y) <= R) put(back, X + x, Y + y, x + y < -R*.5 ? GLASS[5] : GLASS[0]); put(back, X + R + 1, Y + R, [30, 22, 30], 110); }
  yield;
  /* the glass itself: down the far wall, over the floor, a skin that ran as it set */
  for (let Y = -RY - 4; Y <= RY + DEEP; Y++){ if ((Y & 7) === 0) yield; for (let X = -RX; X <= RX; X++){
    let r = -1, y0 = Y - DEEP, was = 9; for (let z = DEEP + 3; z >= 0; z -= 1){ const q = Math.hypot(X/RX, (Y - z)/RY); if (q > 1) continue; const g = Math.abs(deepAt(q) - z); if (g < was && !(Y - z > 0 && q > FLAT + .12 && !gapAt(Math.atan2((Y - z)/RY, X/RX)))){ was = g; r = q; y0 = Y - z; } } if (r < 0 || was > 3){ if (Math.hypot(X/RX, Y/RY) < .985) put(back, X, Y, ramp(GLASS, .1 + .22*vn(X*.3, Y*.06) + (X > 0 ? .08 : 0))); continue; }      /* (the near wall turns its back: only its rim is seen) */
    const a = Math.atan2(y0/RY, X/RX), wall = cl((r - FLAT)/(1 - FLAT)), run = vn(a*26 + 2*vn(a*9, r*4), r*5), rip = Math.sin(r*46 + 5*vn(Math.cos(a)*3 + 9, Math.sin(a)*3) + run*2);
    let c, l; const face = Math.cos(a)*.34 + Math.sin(a)*-.1;      /* the light comes low from the upper left, so the right-hand wall has it */
    if (wall > .02){ l = .3 + face*.62 + (run - .5)*.5 + wall*.14; const edge = vn(a*26 + .35 + 2*vn(a*9, r*4), r*5); if (run > .66 && edge < run - .035) l += .36; c = ramp(GLASS, l); if (wall > .5 + .46*vn(a*5, 3) && run < .3 + .4*vn(a*9, 6)) c = ramp(ROCK, .34 + face*.5 + (Math.floor(Y/2) % 2 ? .1 : 0) + .2*vn(a*30, Y*.5)); else if (face < -.05 && run > .6) c = mix(c, ramp(AMBER, .3 + run*.5), .6); }
    else { l = .3 + .13*rip*(.4 + r) + (vn(X*.05, Y*.1) - .5)*.34; const sky = vn(X*.028 + 4, Y*.075 + Y*.01); if (sky > .6) l += (sky - .6)*1.9; c = ramp(GLASS, l); if (rip > .955 && vn(X*.1, Y*.2) > .45) c = ramp(GLASS, .86); }
    /* sand blown in over the near side, thick in the hollows, feathering out on the glass */
    const sx = (X - 24)/124, sy = (y0 - 30)/50, sd = 1 - Math.hypot(sx, sy) + (vn(X*.045, Y*.09) - .5)*.9 + (vn(X*.2, Y*.4) - .5)*.25; const way = y0 > 20 && Math.abs(X) < 30 + 9*vn(Y*.2, 7) ? 1 : 0;
    if (sd > .1 || way && vn(X*.25, Y*.3) < .9) c = ramp(SAND, .52 + .2*Math.sin(Y*.62 + X*.05 + 3*vn(X*.03, Y*.05)) + (vn(X*.3, Y*.5) - .5)*.3 - (sd < .2 && !way ? .2 : 0)); else if (sd > .02) c = ramp(SAND, .24); else if (sd > -.05 && H(X >> 1, Y) < .3) c = ramp(SAND, .3);
    put(back, X, Y, c); } }
  /* the sheet: a skin of glass, dark at the foot, the light coming brown through it where it thins, bright along the torn top */
  const LEAN = .5; for (let i = 0; i < 2600; i++){ if (i % 200 === 199) yield; const a = i/2600*TAU, sn = Math.sin(a), cs = Math.cos(a); if (gapAt(a)) continue; const D = sn > .08 ? front : back, h = sheetAt(a), wob = 1 + .03*(vn(a*5 + 70, 3) - .5) + .022*(vn(a*17, 12) - .5), x0 = cs*RX*wob, y0 = sn*RY*wob, foot = (sn > .08 ? 6 + 4*vn(a*20, 1) : 2)*(sn > .3 ? cl((Math.abs(cs) - BOWL.gap)*7 + .3*vn(a*40, 9)) : 1), st = vn(a*40, 3), lit = -cs*.22 + .1; for (let z = -foot; z <= h; z += .6){ const t = z/Math.max(8, h), up = Math.max(0, z), x = x0 + cs*up*LEAN*t, y = y0 - z + sn*up*LEAN*.3*t; let l = .3 + lit + (st - .5)*.5 + t*.1, c; c = ramp(GLASS, l); if (t > .3 && st < .62) c = ramp(AMBER, .05 + t*.72 + (st - .3)*.5 + lit*.6); if (st > .78) c = ramp(GLASS, .82); if (z > h - 1.3) c = ramp(GLASS, st > .35 ? 1 : .8); if (z < 0) c = ramp(GLASS, .3 + lit + (st - .5)*.5 + z*.02); put(D, x, y, c); put(D, x + .5, y, c); } }
  for (const F of FINGERS){ if (gapAt(F.a)) continue; const sn = Math.sin(F.a), cs = Math.cos(F.a), D = sn > .08 ? front : back, h = sheetAt(F.a), R = F.bead*(sn > .08 ? .7 : 1), x = cs*RX + cs*h*LEAN, y = sn*RY - h + sn*h*LEAN*.3 - R*.5; for (let yy = -R; yy <= R; yy += .5) for (let xx = -R; xx <= R; xx += .5){ const e = Math.hypot(xx, yy)/R; if (e <= 1) put(D, x + xx, y + yy, xx + yy < -R*.75 && e < .8 ? GLASS[6] : xx + yy > R*.5 ? ramp(AMBER, .85 - e*.25) : ramp(GLASS, .2 + (1 - e)*.25)); } }
  yield;
  return {w, h, back, front}; }
export const bowlArt = () => { const it = bowlSteps(); let q; while (!(q = it.next()).done); return q.value; };

let BOWLS = null, MAKING = null, SEEN = 0;
const sheet = (w, h, D) => { const c = document.createElement('canvas'); /* (drawlint: made once, kept in BOWLS) */ c.width = w; c.height = h; c.getContext('2d').putImageData(new ImageData(D, w, h), 0, 0); return c; };
const keep = A => { BOWLS = [sheet(A.w, A.h, A.back), sheet(A.w, A.h, A.front)]; MAKING = null; };
/* a few milliseconds a frame while the Company nears it; let go a while after it was last seen (from main.js) */
export function bowlAhead(g){ if (typeof document === 'undefined') return; const t0 = performance.now(); if (!nears(g, 'sight_ringingbowl')){ if ((BOWLS || MAKING) && t0 - SEEN > AHEAD.keep*1000) BOWLS = MAKING = null; return; }
  SEEN = t0; if (BOWLS) return; if (!MAKING) MAKING = bowlSteps(); while (performance.now() - t0 < AHEAD.ms){ const q = MAKING.next(); if (q.done){ keep(q.value); break; } } }
const uv = (u, v) => [u + v, u - v];
/* a note runs round the glass: rings of light going out over the floor and up the wall, from wherever it was struck */
const ring = (g, X, Y, age, str, now) => { const a0 = g.globalAlpha; g.fillStyle = '#d8ecf0'; for (let k = 0; k < 5; k++){ const R = (age - k*.16)*72; if (R < 2 || R > 190) continue; g.globalAlpha = a0*str*Math.max(0, 1 - R/190)*(1 - k*.15); for (let i = 0; i < 130; i++){ const a = i/130*TAU, x = Math.cos(a)*R, y = Math.sin(a)*R*.56, q = Math.hypot(x/RX, y/RY); if (q > 1 || hh(i, k + 40) < .28) continue; const z = deepAt(q) - DEEP; g.fillRect(Math.round(X + x), Math.round(Y + y + z), 2, 1); } } g.globalAlpha = a0; };
export function ringingbowl(F, sr, d, h, sky, now){ if (typeof document === 'undefined') return F; const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), S0 = sr.scene, b = S0.branch, sp = d.spots, st = [];
  SEEN = performance.now(); if (!BOWLS) keep(bowlArt()); const dt = Math.min(.1, Math.max(0, now - (C.t || now))); C.t = now;
  const zOf = (x, y) => -deepAt(outAt((x + y)/2, (x - y)/2));
  /* in the bowl they stand as deep as the glass does; let down on the rope, or hauled up on it, they hang */
  for (const e of [...sr.heroes, ...(sr.npcs || []), ...(sr.foes || [])]){ const z = zOf(e.x, e.y); e.whz = e.whz == null || Math.abs(e.whz - z) > 30 ? z : e.whz + (z - e.whz)*Math.min(1, dt*10); e.heave = Math.round(e.whz); }
  const mid = uv(BOWL.u, BOWL.v), {cx, cy, w} = VIEW;
  /* the near rim stands in front of whoever is down on that side */
  const lip = uv(BOWL.u + 4.1, 0); st.push({x: lip[0], y: lip[1], draw: (g, X, Y) => g.drawImage(BOWLS[1], Math.round(X) - cx, Math.round(Y - 4.1*16) - cy)});
  /* the pane over the hollow, and what is left of it */
  const hole = sp.hole, open = b === 'tapping' && did(S0, 'pane') ? Math.min(1, since(sr, 'pane')/.4) : 0, up = b === 'tapping' && did(S0, 'rope');
  if (b === 'heap'){ const gone = did(S0, 'wake'), ag = gone ? since(sr, 'wake') : 0; if (!gone || ag < 1.1) st.push({x: sp.heap[0], y: sp.heap[1], draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y - zOf(...sp.heap)) + (gone ? Math.round(Math.sin(now*50)) : 0); const lift = gone ? ag*16 : Math.round(.6 + .6*Math.sin(now*1.3)); g.fillStyle = '#10111c'; for (let y = 0; y < 21; y++){ const W = 23*Math.sqrt(1 - y/21); g.fillRect(Math.round(X - W), Y + 3 - Math.round(y + lift*y/24), Math.round(W*2), 1); } for (let i = 0; i < 74; i++){ const q = i/74, a = hh(i, 60)*TAU, r = 21*Math.sqrt(1 - q)*(.5 + .5*hh(i, 61)), W = 4 + Math.round(8*hh(i, 62)*(1 - q*.5)), x = X + Math.round(Math.cos(a)*r - W/2), y = Y - Math.round(q*20 + lift*q) + Math.round(Math.sin(a)*r*.42); const c = SHARD[Math.floor(hh(i, 63)*4)]; g.fillStyle = c[0]; g.fillRect(x, y, W, 4); g.fillStyle = c[1]; g.fillRect(x, y, W, 1); g.fillRect(x, y, 1, 3); g.fillStyle = c[2]; g.fillRect(x + W - 2, y + 2, 2, 2); } } }); }
  F.stage = st; F.stageGround = [(g, t, H) => { const [X, Y] = H.S(...mid).map(Math.round); g.drawImage(BOWLS[0], X - cx, Y - cy);
    if (b === 'tapping'){ const [hx, hy0] = H.S(...hole).map(Math.round), hy = hy0 + Math.round(DEEP); if (!open){ const lit = .5 + .5*Math.sin(now*2.2); g.fillStyle = '#232a3e'; oval(g, hx, hy, 17, 8); g.fillStyle = '#3a2a22'; oval(g, hx, hy, 12, 5); g.globalAlpha *= .45 + .35*lit; g.fillStyle = '#c87a34'; oval(g, hx, hy, 7, 3); g.globalAlpha /= .45 + .35*lit; g.fillStyle = '#8fb0c0'; for (let i = 0; i < 9; i++) g.fillRect(hx - 12 + i*3, hy - 6 + (i*i % 5), 2, 1); }
      else { g.fillStyle = '#05060c'; oval(g, hx, hy, 17, 8); g.fillStyle = '#4a2c1c'; oval(g, hx, hy + 3, 11, 4); g.fillStyle = '#b4cad2'; for (let i = 0; i < 26; i++){ const a = i/26*TAU, r = 1 + .22*hh(i, 70); g.fillRect(Math.round(hx + Math.cos(a)*17*r), Math.round(hy + Math.sin(a)*8*r), 2, 1 + (i & 1)); } } } }];
  if (k < .6) st.push({x: sp.mid[0], y: sp.mid[1], draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y - zOf(...sp.mid)); const on = Math.sin(now*11) > -.6 ? '#ffe9a8' : '#ffc860'; g.fillStyle = '#2a2026'; g.fillRect(X - 3, Y - 9, 7, 9); g.fillRect(X - 1, Y - 12, 3, 3); g.fillStyle = on; g.fillRect(X - 2, Y - 7, 5, 5); g.fillStyle = '#fffbe2'; g.fillRect(X, Y - 6, 1, 3); }});
  /* the light: a lamp under the glass, a fire to eat by */
  F.stageLights = []; if (b === 'tapping') F.stageLights.push({x: hole[0], y: hole[1], z: -DEEP, r: 54, c: '255,160,80', a: (open ? .6 : .34)*(1.1 - k*.6), flick: 1});
  if (k < .6) F.stageLights.push({x: sp.mid[0], y: sp.mid[1], z: -6, r: 128, c: '255,196,124', a: .85*(1 - k), flick: 1}, {x: mid[0], y: mid[1], z: -10, r: 190, c: '150,186,240', a: .34*(1 - k)});      /* (their lantern, set down on the sand, and the moon caught in the glass) */
  F.overlay = (g, S) => { const at = p => { const [X, Y] = S(...p); return [Math.round(X), Math.round(Y - zOf(...p))]; };
    /* struck, it sings */
    for (const [f, p, s] of [['drop', sp.stone, .9], ['tap', hole, .5], ['tap2', hole, .6], ['pane', hole, .8], ['wake', sp.heap, .9]]) if (p && did(S0, f) && since(sr, f) < 3.4) ring(g, ...at(p), since(sr, f), s, now);
    /* the rope, from the rim down to whoever is on it */
    if (up && since(sr, 'rope') < 60){ const [x0, y0] = at(sp.rope), [x1, y1] = at(hole); g.fillStyle = '#d8c296'; for (let i = 0; i <= 40; i++){ const q = i/40; g.fillRect(Math.round(x0 + (x1 - x0)*q), Math.round(y0 - 13 + (y1 - y0 + 13)*q + 4*Math.sin(q*Math.PI)), 1, 1); } }
    /* the sun goes along the edge of it, a glint at a time; sand runs in over the rim and never stops */
    const [X, Y] = S(...mid).map(Math.round), a0 = g.globalAlpha; for (let i = 0; i < 7; i++){ const p = (now*.13 + hh(i, 80)) % 1, a = -Math.PI*(.06 + .88*hh(i, 81 + Math.floor(now*.13 + hh(i, 80)))), z = sheetAt(a), tw = Math.sin(p*Math.PI), x = Math.round(X + Math.cos(a)*(RX + z*.5)), y = Math.round(Y + Math.sin(a)*RY - z); if (gapAt(a) || tw < .55) continue; g.globalAlpha = a0*(tw - .5)*2*(.35 + .65*k); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); } g.globalAlpha = a0;
    g.fillStyle = '#c8a888'; for (let i = 0; i < 16; i++){ const p = (now*.5 + hh(i, 90)) % 1, x = X + 62 + Math.round(6*hh(i, 91) - p*9), y = Y - 72 + Math.round(p*p*44); g.fillRect(x, y, 1, 2); } };
  return F; }
const oval = (g, x, y, a, b) => { for (let i = -b; i <= b; i++){ const w = Math.round(a*Math.sqrt(1 - i*i/(b*b + .01))); if (w > 0) g.fillRect(x - w, y + i, w*2, 1); } }, SHARD = [['#1a1c2a', '#8fb0c0', '#0a0a12'], ['#2c3450', '#d6e8ec', '#14141f'], ['#6e3820', '#ecb45c', '#2a1618'], ['#121420', '#5a7090', '#0a0a12']];
