/* The Stair Oak's painter, after photographs of the chapel oak at Allouville in Normandy: a trunk as broad as a cottage, burred and split, with grey shingles nailed over the bark it has
   lost and a little cap where its top used to be; one dead limb bare and white; great green boughs held up on poles; and a braced timber stair that climbs across the front of it to a door
   halfway up. Painted once, in two pictures: the tree with its stair, and what stands in front of whoever is on the stair. */
import { vn } from '../sim/whitehill.js';
import { stairAt, climbAt, OAK } from '../sim/oakstair.js';
import { SEASON, viewSeason } from '../world/rules.js';
import { AHEAD, nears } from './whitehill.js';
import { hh, TAU, since, did, KEPT, dayK } from './sightview.js';
export const TREE = {w: 360, h: 372, cx: 180, cy: 312};      // the picture, and where in it the middle of the trunk meets the ground
const H = (a, b) => { let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0)/4294967296; };
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
const ramp = (R, t) => R[Math.max(0, Math.min(R.length - 1, Math.floor(cl(t, 0, .999)*R.length)))];
const BARK = [[34, 26, 30], [52, 40, 38], [74, 58, 48], [98, 78, 60], [124, 102, 76], [150, 128, 96]], SHAKE = [[62, 60, 68], [84, 82, 86], [108, 106, 104], [132, 130, 122], [158, 154, 142], [182, 178, 164]], DEAD = [[96, 84, 78], [136, 122, 108], [172, 158, 138], [204, 192, 170], [228, 220, 200]],
  GOLD = [[58, 38, 34], [96, 56, 34], [140, 82, 36], [184, 118, 44], [214, 156, 60], [236, 194, 96]], RUSSET = [[46, 36, 38], [70, 50, 44], [98, 68, 50], [126, 90, 62], [150, 114, 80], [216, 222, 232]],
  GREEN = [[22, 44, 34], [30, 68, 38], [42, 94, 42], [66, 124, 48], [106, 158, 60], [158, 194, 88]], WOOD = [[58, 36, 26], [88, 56, 36], [122, 80, 48], [156, 108, 66], [186, 138, 88]], MOSS = [92, 116, 56];
/* half the trunk's width at a height (0 the ground, 1 the cap), and its middle */
const TOP = 236, girth = t => 33 + 25*Math.exp(-t*15) + 5*Math.exp(-((t - .33)**2)/.006) - 17*cl((t - .42)/.22) - 5*cl((t - .7)/.3), midOf = t => 3*Math.sin(t*3.4) - 5*cl((t - .5)*2);
/* the boughs: [x, y] from the trunk's foot, how thick at each end */
const BOUGHS = [[[[-20, -128], [-62, -170], [-118, -150], [-158, -118]], 11, 3, 0], [[[-14, -158], [-50, -214], [-98, -222], [-132, -196]], 8, 2, 0], [[[20, -120], [60, -158], [112, -148], [160, -108]], 12, 3, 0], [[[16, -164], [50, -214], [98, -232], [140, -198]], 8, 2, 0], [[[-62, -160], [-84, -120], [-110, -104], [-128, -76]], 5, 2, 0], [[[84, -156], [108, -118], [128, -100], [138, -74]], 5, 2, 0], [[[4, -176], [16, -236], [40, -262], [74, -274]], 6, 2, 0], [[[-6, -176], [-22, -232], [-52, -258], [-78, -262]], 6, 2, 0]],
  BARE = [[[22, -84], [58, -104], [34, -152], [62, -190]], 7, 1.6, 1], TWIGS = [[[[45, -140], [56, -148], [66, -146], [74, -156]], 2.4, .8, 1], [[[43, -122], [56, -124], [62, -116], [72, -118]], 2.2, .7, 1]];
const bez = (P, t) => { const q = 1 - t; return [0, 1].map(j => q*q*q*P[0][j] + 3*q*q*t*P[1][j] + 3*q*t*t*P[2][j] + t*t*t*P[3][j]); };
/* leaves in masses: [x, y, r] */
const CLUMPS = (() => { const L = []; const near = (P, a, b, n, r, s) => { for (let i = 0; i < n; i++){ const t = a + (b - a)*(i + H(i, s))/n, [x, y] = bez(P, t); L.push([x + (H(i, s + 1) - .5)*44, y - 8 + (H(i, s + 2) - .62)*46, r*(.7 + .6*H(i, s + 3)), H(i, s + 4)]); } };
  BOUGHS.forEach(([P], i) => near(P, i < 4 ? .3 : .34, 1.05, i < 4 ? 17 : 11, i < 4 ? 26 : 21, i*10 + 3)); return L; })();
/* painted a clump at a time, so it can be done on the road there without a stall */
function* oakSteps(season){ const bare = /winter/.test(season), LEAF = bare ? RUSSET : /autumn/.test(season) ? GOLD : GREEN; const {w, h, cx, cy} = TREE, back = new Uint8ClampedArray(w*h*4), front = new Uint8ClampedArray(w*h*4);
  const put = (D, x, y, c, a = 255) => { x = Math.round(x) + cx; y = Math.round(y) + cy; if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y*w + x)*4; if (a >= 255 || !D[i + 3]){ D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = a; return; } const k = a/255; for (let j = 0; j < 3; j++) D[i + j] = c[j]*k + D[i + j]*(1 - k); D[i + 3] = Math.max(D[i + 3], a); };
  const bough = (D, [P, r0, r1, dead], from = 0, to = 1) => { const n = 260; for (let i = Math.floor(from*n); i <= to*n; i++){ const t = i/n, [x, y] = bez(P, t), [x2, y2] = bez(P, Math.min(1, t + .01)), L = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y)/L, ny = (x2 - x)/L, r = r0 + (r1 - r0)*Math.pow(t, .7);
      for (let q = -r; q <= r; q += .5){ const s = q/r, up = ny*s < 0 ? 1 : -1, l = .5 + .36*up*Math.abs(ny)*Math.abs(s) - .2*nx*s*-1 + (vn(t*46, s*3 + 9) - .5)*.5; put(D, x + nx*q, y + ny*q, ramp(dead ? DEAD : BARK, l + (dead ? .08 : -.04))); } } };
  /* a clump of leaf is a heap of small round heads, the high ones behind, each lit on its own top left and dark where the next begins */
  const head = (D, x0, y0, r, l0, k) => { const R = Math.ceil(r) + 1; for (let y = -R; y <= R; y++) for (let x = -R*1.2; x <= R*1.2; x++){ const an = Math.atan2(y, x), e = Math.hypot(x/1.2, y/.9)/(r*(1 + .1*Math.sin(an*5 + k) + .07*Math.sin(an*9 + k*3))); if (e > 1) continue; const X = Math.floor(x0 + x), Y = Math.floor(y0 + y), row = Y >> 1, sc = (X + (row & 1)*2 + 4000) % 4, leaf = H((X + (row & 1)*2) >> 2, row + k); if (e > .8 && leaf < (bare ? .6 : .22)) continue; if (bare && leaf < .42) continue;
      const l = l0 - y/r*.25 - x/r*.13 + (leaf - .5)*.2 + (sc === 3 || (Y & 1) && sc === 0 ? -.09 : .02) - (e > .84 ? (y > -x ? .3 : .06) : 0); put(D, X, Y, ramp(LEAF, l)); } };
  const clump = (D, [x0, y0, r, s], lit = 0) => { const k = Math.round(s*997), N = Math.round(r*r/17) + 5, L = []; for (let i = 0; i < N; i++){ const a = H(i, k)*Math.PI*2, q = Math.sqrt(H(i, k + 1))*.86; L.push([Math.cos(a)*q*r*1.22, Math.sin(a)*q*r*.86, 5 + 4.5*H(i, k + 2), i]); } L.sort((a, b) => a[1] - b[1]); for (const [x, y, q, i] of L) head(D, x0 + x, y0 + y, q, .5 - y/r*.25 - x/r*.13 + lit + (H(i, k + 3) - .5)*.1, (i*7 + k) % 97); };
  /* behind it all: the far half of the crown, in shade */
  const far = CLUMPS.filter((c, i) => i % 3 !== 0), near = CLUMPS.filter((c, i) => i % 3 === 0); for (const c of far){ clump(back, [c[0]*.94, c[1] - 9, c[2]*1.05, c[3]], -.24); yield; } for (const b of BOUGHS) bough(back, b);
  for (const c of far.filter((c, i) => i % 2)){ clump(back, [c[0], c[1] - 2, c[2]*.9, c[3] + .3], -.02); yield; }
  /* the trunk */
  const sunk = {}; for (let y = 0; y < TOP + 26; y++){ const t = y/TOP; for (let x = -70; x <= 70; x++){ let W = girth(Math.min(1, t)), X = x - midOf(Math.min(1, t));
      if (t < .1){ const an = Math.atan2(1, X/30), root = vn(X*.13 + 5, 2)*24*(1 - t/.1); W += root - 6; }
      if (t > 1){ const k = (y - TOP)/18; if (k <= 1){ W = 16*(1 - k*k*.95); if (Math.abs(X) > W) continue; const l = .62 - X/16*.34 - (Math.floor(y/3) % 2 ? .1 : 0); put(back, x, -y, ramp(SHAKE, l - .16)); } else if (Math.abs(X) < 1 && k < 1.36) put(back, x, -y, [40, 38, 46]); continue; }
      const n = X/W; if (Math.abs(n) > 1) continue; const foot = Math.round(Math.sqrt(1 - n*n)*W*.42*Math.min(1, 1)), an = Math.asin(n), Y = -y + foot;
      const patch = vn(an*1.5 + 40, t*5.2 + 3)*.8 + vn(an*4, t*15 + 8)*.24 + (t > .5 ? (t - .5)*2.4 : 0) - (Math.abs(an - .5) < .34 && t < .66 ? .3 : 0);
      let c; if (patch > .58 && t > .06){ /* shingles: rows that follow the round of it, each its own weathered grey */
        const yy = y + Math.cos(an)*4 + vn(an*2, t*4)*2, row = Math.floor(yy/4), cw = 2.6 + .9*H(row, 3), f0 = (an*W*.62 + row*1.7 + 400)/cw, col = Math.floor(f0), e = f0 - col, tone = H(col, row), low = (yy - row*4 - tone*1.3)/4; let l = .6 - n*.36 + (tone - .5)*.34 - (low < .16 ? .34 : low > .72 ? -.1 : 0) - (e < .16 ? .16 : 0); c = mix(ramp(SHAKE, l), ramp(WOOD, l + .05), .16 + .3*vn(an*2 + 3, t*6)); if (tone > .955) c = ramp(WOOD, l + .12); if (tone < .025) c = [30, 24, 28]; const mo = vn(an*3 + 9, t*7) - t*.35; if (mo > .48) c = mix(c, MOSS, .42); if (patch < .61) c = ramp(BARK, .12); }
      else { /* bark: deep plates running up it and winding a little, and burrs where a limb was */
        const wv = vn(an*2.4, t*6)*1.6, rg = Math.abs(vn(an*7.5 + wv + t*2, t*9) - .5)*2, br = vn(an*2.6 + 12, t*8 + 4); let l = .54 - n*.32 + (rg - .42)*.62 + (vn(an*19, t*60) - .5)*.22; if (br > .72){ const k = (br - .72)*6; l += .2*Math.sin(k*9) + .06; } c = ramp(BARK, l); if (t < .16 && vn(an*5, t*22) > .56 + t*2) c = mix(c, MOSS, .62); }
      const split = Math.abs(an - .42 - .1*Math.sin(t*17)) - .1*Math.sin(cl((t - .3)/.34)*Math.PI); if (t > .3 && t < .64 && split < 0) c = split < -.03 ? [18, 12, 18] : ramp(BARK, .16);
      c = mix(c, [20, 18, 34], cl((Math.abs(n) - .72)*1.3)*(n > 0 ? .8 : .3)); if (t > .42 && t < .6) c = mix(c, [18, 26, 26], .24); for (let k = Y; k < (sunk[x] === undefined ? Y + 1 : Math.max(Y + 1, sunk[x])); k++) put(back, x, k, c); sunk[x] = Y; } }      /* (no row left open where the foot spreads) */
  bough(back, BARE); for (const b of TWIGS) bough(back, b);
  /* two ways in: the hollow at its foot where the letters are left, and the door at the head of the stair */
  const arch = (x0, y0, W, HH, inside) => { for (let y = 0; y <= HH; y++) for (let x = -W; x <= W; x++){ const top = HH - W, e = y > top ? Math.hypot(x, y - top)/W : Math.abs(x)/W; if (e > 1) continue; put(back, x0 + x, y0 - y, e > .82 ? ramp(WOOD, .5 - x/W*.25 + (y % 5 ? 0 : -.2)) : inside(x, y)); } };
  arch(-17, 11, 12, 27, (x, y) => { const sh = y % 7 === 2 && y > 3, cell = Math.floor((x + 12)/5), lt = H(cell, Math.floor(y/7)) > .34 && y % 7 > 2 && y % 7 < 6 && (x + 12) % 5 > 0; return sh ? [92, 62, 40] : (x + 12) % 5 === 0 ? [64, 42, 30] : lt && y > 3 ? [212, 198, 162] : [20, 13, 18]; });
  const D = OAK.door; arch(D.x, D.y, 9, 25, (x, y) => x > 5 && y === 10 ? [214, 176, 92] : ramp(WOOD, .4 - x*.02 + (Math.floor((x + 20)/4) % 2 ? .06 : -.04) - (y === 5 || y === 18 ? .28 : 0)));
  /* the stair: broad treads up across the front of it, on posts, with a rail and its crosses */
  const {x0, x1, n, rise, deep, y: sy, land} = OAK.stair, step = (x1 - x0)/n, fr = x => sy - stairAt(-x), putS = (Dd, x, y, c) => put(Dd, -x, y, c);
  const slab = (xa, xb, top, tone) => { for (let x = Math.round(xa); x < Math.round(xb); x++){ for (let q = 0; q < deep; q++) putS(back, x, top - q, ramp(WOOD, tone + (H(x, Math.floor(q/5)) - .5)*.1 - (q % 6 === 0 ? .16 : 0) + q/deep*.06)); putS(back, x, top + 1, ramp(WOOD, .24)); putS(back, x, top + 2, ramp(WOOD, .1)); } };
  const post = (Dd, x, a, b, W = 2) => { for (let y = a; y <= b; y++) for (let q = 0; q < W; q++) putS(Dd, x + q, y, ramp(WOOD, (q ? .16 : .5) + (H(x, y >> 2) - .5)*.14)); };
  const beam = (Dd, xa, ya, xb, yb, tone, W = 2) => { const N = Math.ceil(Math.max(Math.abs(xb - xa), Math.abs(yb - ya))); for (let i = 0; i <= N; i++) for (let q = 0; q < W; q++) putS(Dd, xa + (xb - xa)*i/N, ya + (yb - ya)*i/N + q, ramp(WOOD, tone - q*.2)); };
  for (let y = 0; y < deep; y += deep - 2) for (const x of [x0 + step*4, x0 + step*8, x1 + 2, land - 3]) post(back, x, fr(x) - y, sy - y + 1, 3);
  beam(back, x1 + 3, sy - 4, land - 3, sy - rise + 6, .34); beam(back, land - 3, sy - 4, x1 + 3, sy - rise + 6, .3);
  for (let i = 0; i < n; i++){ const xa = x0 + i*step, top = sy - Math.round((i + 1)*rise/n); slab(xa, xa + step, top, .62); for (let q = 0; q < deep; q++) for (let k = 0; k < rise/n - 1; k++) putS(back, xa, top - q + k + 1, ramp(WOOD, .2)); }
  slab(x1, land, sy - rise, .66); beam(back, x0 - 2, sy + 1, x1, sy - rise + 5, .4, 4);
  const R = 15; for (const [Dd, off] of [[back, deep - 1], [front, 0]]){ if (off) continue; let px = null; for (const x of [x0, x0 + step*3, x0 + step*6, x0 + step*9, x1, x1 + (land - x1)/2, land - 2]){ const f = fr(x + 1) - off; post(Dd, x, f - R - 1, f + 1); if (px != null){ const pf = fr(px + 1) - off; beam(Dd, px, pf - R, x, f - R, .74); beam(Dd, px + 2, pf - R + 4, x, f - 2, .5, 1); beam(Dd, px + 2, pf - 2, x, f - R + 4, .46, 1); } px = x; } }
  /* the near boughs come down in front of everything, and the poles that hold them */
  for (const [tx, ty, fx, fy] of OAK.poles) { const N = Math.abs(fy - ty); for (let i = 0; i <= N; i++) for (let q = -1; q <= 1; q++) put(fy > 20 ? front : back, tx + (fx - tx)*i/N + q, ty + (fy - ty)*i/N, ramp(WOOD, .5 - q*.2 + (H(fx, i >> 3) - .5)*.12)); for (let q = -6; q <= 6; q++) for (let k = 0; k < 3; k++) put(fy > 20 ? front : back, tx + q, ty - k, ramp(WOOD, .56 - k*.1 - q*.02)); }
  for (const c0 of near){ const c = Math.abs(c0[0]) - c0[2]*1.3 < 16 && c0[1] < -100 ? [Math.sign(c0[0])*(c0[2]*1.3 + 18), ...c0.slice(1)] : c0; clump(c[1] > -150 && Math.abs(c[0]) > 60 ? front : back, c, .06); yield; }      /* (none over the cap) */
  return {w, h, back, front}; }
export const oakArt = season => { const it = oakSteps(season || ''); let q; while (!(q = it.next()).done); return q.value; };

let OAKS = null, OAKKEY = null, SHADOW = null, MAKING = null, MAKEKEY = null, SEEN = 0;
const keyOf = s => /winter/.test(s || '') ? 'winter' : /autumn/.test(s || '') ? 'autumn' : 'summer';
const keep = (A, key) => { OAKS = [sheet(A.w, A.h, A.back), sheet(A.w, A.h, A.front)]; OAKKEY = key; MAKING = null; };
/* a few milliseconds a frame while the Company nears it; let go a while after it was last seen (from main.js) */
export function oakAhead(g){ if (typeof document === 'undefined') return; const t0 = performance.now(); if (!nears(g, 'sight_stairoak')){ if ((OAKS || MAKING) && t0 - SEEN > AHEAD.keep*1000) OAKS = OAKKEY = SHADOW = MAKING = null; return; }
  SEEN = t0; const key = keyOf(viewSeason(SEASON.month, 'deepweald')); if (OAKKEY === key) return; if (!MAKING || MAKEKEY !== key){ MAKING = oakSteps(key); MAKEKEY = key; } while (performance.now() - t0 < AHEAD.ms){ const q = MAKING.next(); if (q.done){ keep(q.value, key); break; } } }
const sheet = (w, h, D) => { const c = document.createElement('canvas'); /* (drawlint: made once a season, kept in OAKS and SHADOW) */ c.width = w; c.height = h; if (D) c.getContext('2d').putImageData(new ImageData(D, w, h), 0, 0); return c; };
/* the shade under so wide a crown: one still pool of it, with light let through in spots */
const shade = () => { const c = sheet(420, 190), g = c.getContext('2d'), D = g.createImageData(420, 190); for (let y = 0; y < 190; y++) for (let x = 0; x < 420; x++){ const e = Math.hypot((x - 210)/205, (y - 92)/88) + (vn(x*.03, y*.05) - .5)*.3, hole = vn(x*.09 + 7, y*.16), a = cl((1 - e)*3)*(hole > .7 ? .3 : 1); if (a <= 0) continue; const i = (y*420 + x)*4; D.data[i] = 20; D.data[i + 1] = 24; D.data[i + 2] = 40; D.data[i + 3] = Math.round(a*5)/5*92; } g.putImageData(D, 0, 0); return c; };
/* how far the great limb has sunk, in pixels: sound, going, or up on its new prop */
const sagOf = (S0, sr) => S0.branch !== 'prop' ? 0 : did(S0, 'raise') ? 9*(1 - cl((since(sr, 'raise') - 3.2)/1.4)) : did(S0, 'crack') ? 5 + 4*cl(since(sr, 'crack')/.5) : 5;
export function stairoak(F, sr, d, h, sky, now){ if (typeof document === 'undefined') return F; const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), S0 = sr.scene, b = S0.branch, sp = d.spots, st = [], key = keyOf(SEASON.now);
  SEEN = performance.now(); if (OAKKEY !== key) keep(oakArt(key), key); SHADOW = SHADOW || shade();
  const dt = Math.min(.1, Math.max(0, now - (C.t || now))); C.t = now;
  /* whoever is on the stair stands at the height of its treads, and comes off the end of the landing with a drop */
  for (const e of [...sr.heroes, ...(sr.npcs || []), ...(sr.foes || [])]){ const z = climbAt((e.x + e.y)/2, (e.x - e.y)/2), was = e.whz || 0; e.whz = z < was - 20 ? Math.max(z, was - dt*190) : was + (z - was)*Math.min(1, dt*9); if (Math.abs(e.whz - z) < .5) e.whz = z; e.heave = Math.round(e.whz); }
  const foot = uv(OAK.u, OAK.v), {w, cx, cy} = TREE, sway = Math.round(.8*Math.sin(now*.7)), sag = sagOf(S0, sr), sh = did(S0, 'crack') && since(sr, 'crack') < .6 ? Math.round(1.6*Math.sin(now*60)) : 0;
  st.push({x: foot[0], y: foot[1], dk: 2.2, draw: (g, X, Y) => { g.drawImage(OAKS[0], Math.round(X) - cx, Math.round(Y) - cy); } });
  /* in front of whoever is on the stair: its rail, and the near boughs; the left one rides on the prop */
  const near = uv(38.95, .2); st.push({x: near[0], y: near[1], dk: .1, draw: (g, X, Y) => { X = Math.round(X - .2*32) - cx; Y = Math.round(Y - (38.95 - OAK.u)*16) - cy; const L = cx - 58, R = cx + 62; g.drawImage(OAKS[1], 0, 0, L, cy, X + sway + sh, Y + Math.round(sag), L, cy); g.drawImage(OAKS[1], L, 0, R - L, TREE.h, X + L, Y, R - L, TREE.h); g.drawImage(OAKS[1], R, 0, w - R, cy - 30, X + R + sway, Y, w - R, cy - 30); g.drawImage(OAKS[1], R, cy - 30, w - R, TREE.h - cy + 30, X + R, Y + cy - 30, w - R, TREE.h - cy + 30); g.drawImage(OAKS[1], 0, cy, L, TREE.h - cy, X, Y + cy, L, TREE.h - cy); } });
  /* the prop under the great limb: lying ready, then walked upright on two ropes */
  const [tx, ty, fx, fy] = OAK.prop, up = b !== 'prop' ? 1 : did(S0, 'raise') ? Math.pow(cl(since(sr, 'raise')/3.4), 1.5) : 0, len = Math.hypot(tx - fx, ty - fy), a1 = Math.atan2(ty - fy, tx - fx), an = (.06 + (a1 + Math.PI - .06)*up) - Math.PI + (up > 0 && up < 1 ? .012*Math.sin(now*9) : 0), hx = Math.cos(an)*len, hy = Math.sin(an)*len, at = uv(38.3, fx/32);
  st.push({x: at[0], y: at[1], draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y); g.fillStyle = 'rgba(16,18,32,.34)'; if (up < .5) for (let i = 0; i < len; i += 3) g.fillRect(Math.round(X + hx*i/len), Math.round(Y + 3 + hy*.06*i/len), 4, 2); for (const [o, c] of [[1, '#4a2e20'], [0, '#8e6040'], [-1, '#ba8a58']]){ g.fillStyle = c; for (let i = 0; i <= len; i++) g.fillRect(Math.round(X + hx*i/len - Math.sin(an)*o), Math.round(Y + hy*i/len + Math.cos(an)*o), 2, 1); }
    g.fillStyle = '#6a4630'; for (let q = -6; q <= 6; q++) g.fillRect(Math.round(X + hx - Math.sin(an)*q), Math.round(Y + hy + Math.cos(an)*q) - 1, 2, 2);
    if (b === 'prop' && did(S0, 'rope') && up < 1) for (const s of ['ropeW', 'ropeE']){ const [u1, v1] = [(sp[s][0] + sp[s][1])/2, (sp[s][0] - sp[s][1])/2], ex = X + (v1 - fx/32)*32, ey = Y + (u1 - 38.3)*16 - 13, sl = up > 0 ? 3 : 12; g.fillStyle = '#d8c296'; for (let i = 0; i <= 60; i++){ const q = i/60; g.fillRect(Math.round(X + hx + (ex - X - hx)*q), Math.round(Y + hy + (ey - Y - hy)*q + sl*Math.sin(q*Math.PI)), 1, 1); } } } });
  /* a lantern on the landing's post, one in the hollow when somebody is at the letters */
  F.stageLights = []; if (k < .6){ const dim = 1 - k; if (b !== 'post' || did(S0, 'caught')) F.stageLights.push({x: sp.t1[0], y: sp.t1[1], z: 66, r: 92, c: '255,186,104', a: .5*dim, flick: 1}); if (b === 'post' && did(S0, 'lantern')) F.stageLights.push({x: sp.post[0], y: sp.post[1], z: 12, r: 70, c: '255,170,86', a: .62*dim, flick: 1}); }
  F.stage = st; F.stageGround = [(g, t, H) => { const [X, Y] = H.S(...foot).map(Math.round), a0 = g.globalAlpha; g.globalAlpha = a0*(.35 + .65*k); g.drawImage(SHADOW, X - 205, Y - 74); g.globalAlpha = a0;
    /* last year's leaves, and this year's acorns */
    for (let i = 0; i < 150; i++){ const r = Math.sqrt(hh(i, 500)), q = hh(i, 501)*TAU, x = X + Math.round(170*r*Math.cos(q)), y = Y + 22 + Math.round(74*r*Math.sin(q)); if (y < Y + 4) continue; g.fillStyle = LITTER[i % 5]; g.fillRect(x, y, 2 + i % 2, 1); } }];
  /* it is never quite still: a leaf lets go, a jay goes over, an owl looks out of the hole under the cap */
  F.overlay = (g, S) => { const [X, Y] = S(...foot).map(Math.round), a0 = g.globalAlpha, burst = did(S0, 'crack') && since(sr, 'crack') < 5 ? 26 : 0; for (let i = 0; i < 9 + burst; i++){ const own = i >= 9, p = own ? cl(since(sr, 'crack')/(2.4 + 2*hh(i, 511))) : (now*.07 + hh(i, 510)) % 1; if (own && p >= 1) continue; const x = X - (own ? 130 - 90*hh(i, 512) : 150 - 300*hh(i, 512)) + 9*Math.sin(p*11 + i) + 12*p, y = Y - 90 - 40*hh(i, 513) + p*(118 + 30*hh(i, 514)); g.globalAlpha = a0*Math.min(1, (1 - p)*6); g.fillStyle = LITTER[(i*3) % 5]; g.fillRect(Math.round(x), Math.round(y), Math.sin(p*16 + i) > 0 ? 2 : 1, 1 + (i & 1)); } g.globalAlpha = a0;
    const ox = X - 2, oy = Y - 214, blink = now % 4.7 < .18, turn = Math.sin(now*.31) > .35 ? 1 : 0; g.fillStyle = '#17121a'; g.fillRect(ox - 4, oy - 6, 9, 9); g.fillStyle = '#8a7358'; g.fillRect(ox - 3, oy - 3, 7, 6); g.fillStyle = '#b89c78'; g.fillRect(ox - 2, oy - 4, 5, 4); if (!blink){ g.fillStyle = k < .5 ? '#ffcf5e' : '#2a1c14'; g.fillRect(ox - 2 + turn, oy - 3, 1, 1); g.fillRect(ox + 1 + turn, oy - 3, 1, 1); } };
  return F; }
const LITTER = ['#8a6238', '#a87a44', '#6e4c30', '#7e7a3e', '#54402e'], uv = (u, v) => [u + v, u - v];
