/* The north's roadside places drawn (sim/sightmap.js lays them): the painters view/sightview.js hands a place to by its
   d.sight.k. Everything solid here is painted once and kept; only water, steam and living things move. View only. */
import { hh, TAU, speck, since, did, puff, KEPT, WETTING, gull, art, faced, dayK, groundSnowKey } from './sightview.js';
import { FORCE, WHITE, STRAND } from '../sim/sightmap.js';
import { withSceneLap } from './waterlap.js';

const uv = (u, v) => [u + v, u - v];
const sm = (a, i) => { const f = Math.floor(a), t = a - f, s = t*t*(3 - 2*t); return hh(f, i)*(1 - s) + hh(f + 1, i)*s; };      // (a soft wander along a line)
const sm2 = (x, y, i) => { const f = Math.floor(y), t = y - f, s = t*t*(3 - 2*t); return sm(x, i + f*7)*(1 - s) + sm(x, i + (f + 1)*7)*s; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }; /* (drawlint: only painted() and the kept pieces call it, each made once and kept in its own let) */
/* paint(px): every pixel's colour once, [r, g, b, a] or null */
function painted(w, h, px){ const c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const q = px(x, y); if (!q) continue; const i = (y*w + x)*4; im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = q[3] == null ? 255 : q[3]; } g.putImageData(im, 0, 0); return c; }
const ramp = (R, k) => R[Math.max(0, Math.min(R.length - 1, Math.round(k*(R.length - 1))))];
const SLATE = [[30, 35, 44], [42, 49, 59], [57, 66, 77], [75, 86, 97], [97, 108, 117], [122, 133, 139], [152, 161, 163]], WETMOSS = [[24, 34, 34], [34, 48, 40], [46, 64, 48], [62, 82, 54], [82, 102, 64], [106, 126, 80], [134, 150, 104]], FELL = [[58, 74, 44], [72, 90, 52], [86, 106, 60], [102, 122, 70], [122, 140, 84]], SNOWY = [[158, 174, 196], [186, 200, 216], [210, 221, 232], [230, 237, 243], [246, 249, 252]];

/* EYRE FORCE. The cliff: beds of slate a hand thick, split into blocks, standing out in buttresses, black and mossy by the
   water, the turf hanging over its lip and the beck coming to it; worn back into a hollow at the foot, with the cut door */
const CW = 448, CH = 420, CY = 300, ARCH = 106;
const archTop = x => 66*Math.pow(Math.max(0, 1 - (x/ARCH)*(x/ARCH)), .42) + 4*sm(x/9 + 40, 3);
function cliffArt(snow){ /* (drawlint: made once, kept in CLIFF) */
  const lipY = x => CY - FORCE.lip + .07*(x/32)*(x/32)*16 + 9*sm(x/23 + 30, 1) + 3*sm(x/5 + 90, 2) - 6, footY = x => CY + (FORCE.foot(x/32) - 30)*16 + 5*sm(x/11 + 70, 4) + 3*sm(x/3 + 20, 7) - 5;
  return painted(CW, CH, (px, y) => { const x = px - CW/2, L = lipY(x), wall = footY(x), n = hh(px, y + 7);
    const beck = Math.abs(x - 10*Math.sin((L - y)*.035)) - 10 - 7*sm(y/13, 6);
    if (y < L){      /* the fell above: turf in tussocks, the beck white over its stones */
      if (beck < 0){ const w = sm2(x/4, y/11, 40) + .25*n; return w > .74 ? [228, 239, 241] : w > .52 ? [160, 194, 206] : w > .3 ? [104, 144, 162] : [74, 108, 128]; }
      if (beck < 2.5) return n > .5 ? SLATE[3] : SLATE[2];
      const t = sm2(x/13, y/6, 50)*.55 + sm2(x/3.5, y/2.5, 60)*.35 + n*.15, edge = L - y < 4;
      if (snow) return ramp(SNOWY, t*.7 + .35 - (edge ? .2 : 0)); return sm2(x/19, y/9, 70) > .82 && n > .3 ? SLATE[4] : ramp(FELL, t - (edge ? .25 : 0)); }
    if (y > wall) return null;
    /* the beds dip to the right and are no two the same; a bed breaks where it likes, and here and there a slab has gone and left a shelf */
    const under = Math.abs(x) < ARCH ? y - (CY - 8 - archTop(x)) : -99, slip = 17*Math.floor(x/71 + .6*sm(y/60, 25)), tilt = y - .24*x + 11*sm(x/52 + 20, 8) + 5*sm(x/13, 18) + 15*sm2(x/90, y/38, 90) + slip, bed = Math.floor(tilt/5), in5 = tilt - bed*5, line = hh(bed, 9) > .45, thick = hh(Math.floor(bed/3), 12);
    const sx = x + 600 + 90*hh(Math.floor(bed/2), 11) + 3*sm(y/4, 19), bw = 19 + 34*hh(Math.floor(bed/2), 10), col = Math.floor(sx/bw), inb = sx - col*bw, out = .6*hh(Math.floor(bed/2), col + 13) + .4*thick;
    const big = sm(x/46 + 50 + y/240, 15) - sm(x/46 + 50.25 + y/240, 15), fall = Math.max(0, 1 - Math.abs(Math.abs(x) - 40 - 8*sm(y/21, 22))/46), high = (y - L)/(wall - L);
    let k = .42 + 1.2*big + .3*(out - .5) + .13*(n - .5) + .16*(sm2(x/9, y/9, 95) - .5) - .16*high; if (line && in5 < 1) k -= .2; else if (line && in5 < 2.2 && thick > .55) k += .2; if (inb < 1 && out > .42) k -= .22; else if (inb < 2 && out > .6) k += .1; if (sm(x/5, 17) > .78) k -= .1*Math.min(1, (y - L)/30);
    if (y - L < 5) k -= .24;
    if (under > 0){      /* the hollow: its own roof line catches a little light, then the dark, and the back wall wet */
      const door = Math.abs(x + 1) < 10 + (hh(y, 21) > .7 ? 1 : 0) && y > CY - 38, jamb = Math.abs(x + 1) < 13 && y > CY - 43;
      if (door){ const st = CY - 4 - y; return Math.abs(x + 1) < 8 && st < 13 && st % 4 === 0 ? [46, 48, 54] : [12, 13, 19]; }
      if (jamb) return y < CY - 38 ? (y < CY - 42 ? SLATE[4] : SLATE[2]) : x < 0 ? SLATE[3] : SLATE[1];
      return ramp(n > .93 && under > 14 ? WETMOSS : SLATE, k*.42 - .02 + (under < 2 ? .34 : 0) + (wall - y < 7 ? .06 + .16*hh(px >> 2, y >> 1) : 0)); }
    const green = fall*.62 + .62*sm2(x/8, y/13, 80) + .14*(n - .5) - .12*high; if (snow && line && in5 < 2.4 && thick > .5 && n > .15) return SNOWY[out > .7 ? 4 : 3];
    if (y - L < 7 && sm(x/3, 23)*9 > y - L) return snow ? SNOWY[2] : FELL[sm(x/3, 23) > .6 ? 1 : 0];
    return ramp(green > .8 ? WETMOSS : SLATE, k - fall*.12); }); }
/* the water: strands that hold together and come apart, falling; eight pictures that run round */
const FW = 116, FH = 214, FN = 8, FP = 56;
function curtainArt(){ /* (drawlint: made once, kept in FALL) */
  const out = []; for (let f = 0; f < FN; f++) out.push(painted(FW, FH, (px, y) => { const half = 17 + 34*Math.pow(y/FH, .62) + 3*sm(y/17, 31), x = px - FW/2, e = 1 - Math.abs(x)/half; if (e <= 0) return null;
    const sx = x/half, yy = y - f*FP/FN, strand = sm(sx*13 + 60, 33), fine = hh(Math.round(sx*46), 35), q = ((yy + 40*hh(Math.floor(sx*17), 37)) % FP + FP) % FP, lump = Math.max(0, 1 - q/FP*1.7), thread = ((yy*1 + 56*fine) % FP + FP) % FP < 20 + 14*fine;
    let a = .3 + .5*strand + .34*lump*strand + (thread ? .14 : -.12) - .16*(y/FH); a *= Math.min(1, e*3.2) ; if (y < 7) a = Math.max(a, .85*Math.min(1, e*4))*Math.min(1, (y + 2)/5); if (a < .12) return null;
    const w = strand*.6 + lump*.35 + fine*.25; const c = w > .78 ? [246, 251, 252] : w > .55 ? [216, 232, 238] : w > .36 ? [172, 200, 212] : [128, 164, 182]; return [c[0], c[1], c[2], Math.round(Math.min(.94, a)*255)]; })); return out; }
let CLIFF = null, CLIFFSNOW = null, FALL = null;

export function force(F, sr, d, h, sky, now){ const C = KEPT.get(d) || (KEPT.set(d, {}), KEPT.get(d)), k = dayK(h), S0 = sr.scene, st = [], snow = !!groundSnowKey(d), wet = WETTING.has(sky.k), [ax, ay] = uv(30, 0), [fx, fy] = uv(33.7, 0);
  if (typeof document === 'undefined') return F; if (!CLIFF || CLIFFSNOW !== snow){ CLIFFSNOW = snow; CLIFF = cliffArt(snow); } if (!FALL) FALL = curtainArt();
  /* the beck runs thin while the water goes down through the old workings, and comes back */
  const gone = did(S0, 'thin') ? since(sr, 'thin') : -1, thin = gone < 0 ? 0 : gone < 1.6 ? gone/1.6 : gone < 8 ? 1 : gone < 10 ? 1 - (gone - 8)/2 : 0, full = (wet ? 1 : .9)*(1 - .9*thin), fr = Math.floor(now*17) % FN;
  F.stageLights = k < .75 ? [{x: ax + .5, y: ay + .5, z: 18, r: 74, c: '188,214,232', a: .3*(1 - k), flick: 0}] : [];
  st.push({x: fx, y: fy, dk: -.1, draw: (g, X, Y) => { const a0 = g.globalAlpha; g.globalAlpha = a0*full; g.drawImage(FALL[fr], Math.round(X) - FW/2, Math.round(Y) - FH + 6); if (thin > .1){ g.globalAlpha = a0*thin*.8; g.drawImage(FALL[fr], 46, 0, 9, FH, Math.round(X) - 30, Math.round(Y) - FH + 6, 5, FH); g.drawImage(FALL[fr], 70, 0, 6, FH, Math.round(X) + 22, Math.round(Y) - FH + 6, 3, FH); } g.globalAlpha = a0; }});
  /* the hand-rope: an iron ring either side of the ledge, two ends waiting, then one rope right along the wall */
  const [rx, ry] = uv(31.2, 0), tied = did(S0, 'tied') || S0.branch !== 'rope', ends = did(S0, 'ends');
  st.push({x: rx, y: ry, dk: -.6, draw: (g, X, Y) => { const line = (a, b, sag) => { for (let i = 0; i <= 60; i++){ const t = i/60, x = a[0] + (b[0] - a[0])*t, y = a[1] + (b[1] - a[1])*t + sag*4*t*(1 - t); g.fillStyle = i % 3 ? '#b8986a' : '#7e6440'; g.fillRect(Math.round(X + x), Math.round(Y + y), 3, 2); } };
    const W = [-126, 2], E = [126, 2]; if (tied) line(W, E, 7 + .8*Math.sin(now*2.1)); else if (ends){ line(W, [-30, 8], 6); line(E, [28, 9], 6); } else { line(W, [-108, 22], 2); line(E, [112, 20], 2); }
    for (const q of [W, E]){ g.fillStyle = '#23262c'; g.fillRect(X + q[0] - 2, Y + q[1] - 4, 5, 5); g.fillStyle = '#7c8890'; g.fillRect(X + q[0] - 1, Y + q[1] - 4, 2, 1); } }});
  F.stage = st;
  const water = (g, t, H) => { const [X0, Y0] = H.S(...uv(34.6, 0)), X = Math.round(X0), Y = Math.round(Y0), a0 = g.globalAlpha, [bx, by] = H.S(ax, ay); g.drawImage(CLIFF, Math.round(bx) - CW/2, Math.round(by) - CY);
    /* where it comes down: the pool white and heaving, rings going out from it, and bubbles away down the beck */
    g.fillStyle = '#eaf4f6'; for (let i = 0; i < 90; i++){ const p = (now*(.7 + .5*hh(i, 41)) + hh(i, 42)) % 1, an = hh(i, 43)*TAU, R = 6 + 40*p; g.globalAlpha = a0*(1 - p)*.8*(1 - .75*thin); g.fillRect(Math.round(X + Math.cos(an)*R*1.35), Math.round(Y + Math.sin(an)*R*.42), 2 + i % 4, i % 5 ? 1 : 2); }
    g.fillStyle = '#c4dce4'; for (let n = 0; n < 4; n++){ const p = (now*.24 + n/4) % 1; for (let i = 0; i < 46; i++){ if (hh(i, n + 44) < .4) continue; const an = i/46*TAU, R = 40 + 84*p; g.globalAlpha = a0*.4*(1 - p)*(1 - .8*thin); g.fillRect(Math.round(X + Math.cos(an)*R*1.05), Math.round(Y + 24*p + Math.sin(an)*R*.44), 4, 1); } }
    g.fillStyle = '#e2eef2'; for (let i = 0; i < 30; i++){ const p = (now*.075 + hh(i, 47)) % 1, [x, y] = H.S(...uv(36.5 + 11*p, (hh(i, 48) - .5)*(2.6 - 1.6*Math.min(1, p*3)))); if (d.tiles[Math.floor(uv(36.5 + 11*p, 0)[1])*d.W + Math.floor(uv(36.5 + 11*p, 0)[0])] == null) continue; g.globalAlpha = a0*.5*Math.sin(p*Math.PI); g.fillRect(Math.round(x), Math.round(y), 3, 1); }
    g.globalAlpha = a0; };
  F.stageGround = withSceneLap(d, [water]);
  F.overlay = (g, S) => { const [X0, Y0] = S(fx, fy), X = Math.round(X0), Y = Math.round(Y0), P = puff(), day = .35 + .65*k, a0 = g.globalAlpha;
    if (P) for (let i = 0; i < 16; i++){ const p = (now*(.13 + .05*hh(i, 51)) + hh(i, 52)) % 1, w = 44 + 74*p, s = hh(i, 53) - .5; g.globalAlpha = a0*.3*Math.sin(p*Math.PI)*day*(1 - .7*thin); g.drawImage(P, Math.round(X + s*96 + s*60*p - w/2), Math.round(Y + 8 - 46*p - w*.22), Math.round(w), Math.round(w*.5)); }
    g.fillStyle = '#dcecf2'; for (let i = 0; i < 46; i++){ const p = (now*(.5 + .4*hh(i, 54)) + hh(i, 55)) % 1, s = hh(i, 56) - .5; g.globalAlpha = a0*.6*(1 - p)*day*(1 - .8*thin); speck(g, X + s*150*(.6 + .6*p), Y - 4 - (26*hh(i, 57))*4*p*(1 - p)); }
    /* drips off the roof of the hollow, either side of the water */
    g.fillStyle = '#cfe2ea'; const by = Y - 60; for (let i = 0; i < 12; i++){ const x = (i < 6 ? -1 : 1)*(48 + 9*(i % 6)), p = (now*(.55 + .2*hh(i, 58)) + hh(i, 59)) % 1; if (p > .6) continue; g.globalAlpha = a0*.7*day; g.fillRect(X + x, Math.round(by - archTop(x) + p*p*160), 1, 3); }
    /* the bow the sun makes in it */
    if (k > .45 && !wet){ const B = ['#e87a6a', '#eab06a', '#e8dc82', '#8cc888', '#78b0dc', '#a08ad0']; for (let n = 0; n < 6; n++){ g.strokeStyle = B[n]; g.globalAlpha = a0*(k - .4)*.42*(.8 + .2*Math.sin(now*.7))*(1 - thin); g.lineWidth = 2; g.beginPath(); g.arc(X + 26, Y + 48, 92 - n*2, -2.75, -1.1); g.stroke(); } }
    if (snow){ g.fillStyle = '#dff0fa'; for (let i = 0; i < 24; i++){ const x = -98 + i*8.4 + 3*hh(i, 60), l = 6 + 15*hh(i, 61); if (Math.abs(x) < 40) continue; g.globalAlpha = a0*.85*day; const y = by - archTop(x) + 1; g.fillRect(Math.round(X + x), Math.round(y), 2, Math.round(l*.6)); g.fillRect(Math.round(X + x), Math.round(y), 1, Math.round(l)); } }
    if (C.g0 === undefined) C.g0 = hh(ax, 3)*9; if (k > .5 && !wet) for (let i = 0; i < 2; i++){ const t = now*.05 + i*.5 + C.g0, p = t % 1; g.globalAlpha = a0; gull(g, X - 190 + 380*p, Y - 176 + 22*Math.sin(t*9) - i*20, now + i, true); }
    g.globalAlpha = a0; };
  return F; }

/* THE WHITECROWN POOLS. The mound: basin over basin of white stone the water has laid down a skin at a time, every lip
   scalloped and hung with stone drips, the hottest runs chalk white and the cooler ones yellow, orange and rust; the shelf
   below it ripples out in low rims, and the pools go from orange at the edge through green to a deep blue */
const PW = 560, PH = 520, PX = 280, PY = 250, PU = 34.4;
const CHALK = [[96, 104, 122], [128, 137, 152], [160, 168, 178], [189, 194, 198], [212, 215, 213], [231, 231, 225], [246, 244, 236]], OCHRE = [[84, 56, 44], [118, 78, 50], [152, 102, 56], [184, 130, 66], [208, 160, 86], [226, 190, 122], [238, 212, 160]];
const BASIN = [[196, 128, 66], [214, 166, 84], [206, 196, 116], [142, 190, 142], [88, 178, 172], [54, 152, 176], [38, 118, 160], [30, 92, 142]];
const mixc = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t].map(Math.round);
function tierAt(n, x){      /* the lip of basin row n over x: scallops with their bellies to us, the row bowed over the mound */
  const W = 206 - n*21, c = 8*Math.sin(n*2.1), q = (x - c)/W; if (Math.abs(q) >= 1) return null; const wl = 58 - n*4.2, a = (x - c)/wl + .37*n + .16*sm(x/30, 100 + n) + .85*sm(x/64 + 40, 107 + n), l = (a - Math.floor(a))*2 - 1, cell = Math.floor(a), rise = 11 + n*20.5 + 15*(hh(cell, n + 101) - .3);
  return {lip: PY + 6 - rise*Math.pow(1 - q*q*q*q, .8) + 9*(1 - l*l) - (WHITE.foot(0) - WHITE.foot(x/32))*16*.6, l, cell, pool: 7*(1 - l*l)*(1 - q*q), q}; }
function whiteArt(level){ /* (drawlint: made once, kept in WHITES) */
  return painted(PW, PH, (px, y) => { const x = px - PX, v = x/32, u = PU + (y - PY)/16, n = hh(px, y + 11);
    /* the mound, front rows first */
    if (y < PY + 14) for (let t = 0; t < 7; t++){ const T = tierAt(t, x); if (!T) continue; if (y > PY + 4 + 5*sm(x/7, 104) - (WHITE.foot(0) - WHITE.foot(v))*16) break;
      const hot = sm(x/21 + 30, 105 + t) - .16 + .05*t, run = sm(x/5 + 50, 112 + (t >> 1));
      if (y > T.lip){ const down = (y - T.lip)/24, flute = sm(x/1.7 + 9*T.cell, 120 + t), fall = sm(x/3.4, 128 + t); let k = .93 - .2*(T.l + .25) - .58*Math.min(1, down*(1.05 - .3*fall)) + .2*(flute - .5) + .06*(n - .5); if (y - T.lip < 1.6) k += .16; if (Math.abs(T.l) > .93) k -= .24;
        const stain = Math.max(0, Math.min(1, (.62 - hot)*2.3))*(.45 + .55*run)*(.4 + .6*Math.min(1, down*2.2)); return mixc(ramp(CHALK, k), ramp(OCHRE, k*.96), Math.min(.92, stain)); }
      if (y > T.lip - T.pool && T.pool > 1.5){ const e = (T.lip - y)/T.pool; if (e > .82) return ramp(CHALK, .3); return mixc(BASIN[e < .16 ? 3 : e < .5 ? 5 : 4], [236, 246, 246], sm(x/4, 140 + t) > .74 ? .5 : 0); } }
    if (u < WHITE.foot(v) - .1) return null;
    /* the pools */
    let R = 9, who = 0; WHITE.pools.forEach((q, i) => { const a = WHITE.rad(u, v, q, i); if (a < R){ R = a; who = i; } }); const Q = WHITE.pools[who], lit = (v - Q[1])/Q[3]*.5 + (u - Q[0])/Q[2]*.86;
    if (R < 1){ if (level && who === 0) return null; if (lit < -.35 && R > .9 + .02*Math.sin(x*.7)) return ramp(CHALK, .42 + .1*n); const dp = (1 - R)*(who ? 5.6 : 8.4) + .5*(sm2(x/9, y/5, 150) - .5) + .24*(n - .5); return BASIN[Math.max(0, Math.min(who ? 5 : 7, Math.floor(dp)))]; }
    const far = Math.hypot((u - 39.5)/7.1, v/8.1) + .2*(sm2(x/26, y/13, 160) - .5) + .1*(sm2(x/7, y/4, 170) - .5);
    if (far > 1) return null; if (far > .93 && n > (1 - far)*14) return null;
    if (R < 1.13) return ramp(CHALK, (lit > 0 ? 1 : .8) - (R > 1.09 ? .22 : 0) + .1*(n - .5));
    /* the shelf: low rims one inside the next, wet and stained where a pool runs over */
    const f = sm2(x/34, y/17, 180)*1.5 + sm2(x/11, y/6, 190)*.42 + R*.5, bd = f*6.5, in1 = bd - Math.floor(bd); let k = .7 + .1*(sm2(x/20, y/10, 200) - .5) + .07*(n - .5); if (in1 < .13) k += .24; else if (in1 < .27) k -= .2;
    const spill = Math.max(0, 1 - (R - 1.1)*2.4)*(sm2(x/9, y/9, 210) > .5 ? .55 : .1); return mixc(ramp(CHALK, k), ramp(OCHRE, k), spill); }); }
/* the big pool let down: the stained sides, a stair along one of them, and the arch of the old drain */
function drainArt(){ /* (drawlint: made once, kept in DRAINED) */
  return painted(196, 96, (px, y) => { const x = px - 98, v = x/32, q = WHITE.pools[0], u = q[0] + (y - 48)/16, R = WHITE.rad(u, v, q, 0), n = hh(px, y + 3); if (R >= 1) return null;
    const lit = v/q[3]*.5 + (u - q[0])/q[2]*.86, d = Math.min(1, (1 - R)*2.6), ring = Math.floor((1 - R)*17 + .8*sm(x/8 + y/5, 220));
    const ax = x - 10, up = y < 24 ? Math.hypot(ax, (y - 24)*1.15) : Math.abs(ax); /* the arch, dressed stone round a dark mouth, water still running to it */
    if (y > 4 && y < 40 && up < 19){ if (up < 13) return y > 36 ? [70, 122, 138] : y > 33 ? [34, 52, 66] : [12, 14, 20]; const st = y < 24 ? Math.floor(Math.atan2(y - 24, ax)*4.2 + 20) : Math.floor(y/6), e = y < 24 ? Math.atan2(y - 24, ax)*4.2 + 20 - st : y/6 - st; return e < .13 || up < 14 ? [72, 74, 82] : up > 17.6 ? [206, 206, 200] : st % 2 ? [172, 174, 174] : [148, 152, 156]; }
    const sx = x + 52 - (y - 18)*.35; if (y > 16 && y < 66 && Math.abs(sx) < 17){ const st = Math.floor((y - 16)/8), in8 = (y - 16) - st*8; return in8 < 1.2 ? [232, 230, 220] : in8 < 4.6 ? (n > .85 ? [172, 168, 158] : [192, 188, 178]) : in8 < 6 ? [122, 116, 110] : [92, 84, 80]; }
    if (R < .45 && n > .12) return sm2(x/8, y/4, 230) > .62 ? [96, 148, 158] : [66, 112, 130];
    return mixc(ramp(OCHRE, .52 - .3*lit - .12*d + (ring % 2 ? .06 : -.03) + .08*(n - .5)), ramp(CHALK, .5 - .3*lit), .25 + .3*d); }); }
/* and cold: a skin of grey ice over it, cracked, with snow blown on */
function iceArt(){ /* (drawlint: made once, kept in ICED) */
  return painted(196, 96, (px, y) => { const x = px - 98, q = WHITE.pools[0], R = WHITE.rad(q[0] + (y - 48)/16, x/32, q, 0), n = hh(px, y + 5); if (R >= .985) return null; const c = Math.abs(sm2(x/16, y/9, 240) - .5), c2 = Math.abs(sm2(x/7, y/4, 250) - .5), sn = sm2(x/19, y/8, 260);
    if (sn > .64) return n > .4 ? [232, 240, 246] : [214, 226, 236]; if (c < .02) return [226, 240, 246]; if (c2 < .025) return [150, 178, 194]; return n > .8 ? [142, 170, 186] : R > .85 ? [168, 190, 202] : [118, 150, 170]; }); }
let WHITES = null, DRAINED = null, ICED = null;
/* a reindeer loose on the snow: deep body, the neck low and forward with its pale ruff, a white rump and stockings, antlers that go back and come up */
const HIDE = [['#4a3f38', '#6a5a4e', '#8a7868'], ['#5c5248', '#7e7264', '#a09484'], ['#3c3430', '#564a42', '#74665a']];
export function reindeer(g, x, y, t, o){ x = Math.round(x); y = Math.round(y); const f = o.f || 1, H = HIDE[(o.c || 0) % 3], R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(f > 0 ? x + a : x - a - w + 1, y + b, w, h); }, st = o.mv ? t*7 + o.s : 0, br = Math.sin(t*1.5 + o.s) > .4 ? 1 : 0, hd = o.graze ? 9 + (Math.sin(t*2.2 + o.s) > 0 ? 1 : 0) : (Math.sin(t*.6 + o.s*3) > .86 ? 1 : 0);
  for (const [a, ph, c] of [[-8, 0, 0], [-5, 2.2, 1], [5, 3.1, 0], [8, 5.2, 1]]){ const k = o.mv ? Math.round(2.6*Math.sin(st + ph)) : 0, up = o.mv && Math.cos(st + ph) > .5 ? 1 : 0; R(a, -10, 2, 5, H[c]); R(a + Math.round(k/2), -6, 2, 3, H[c]); R(a + k, -4 - up, 2, 4, c ? '#d8d2c6' : '#b0a89c'); R(a + k, -1 - up, 3, 1, '#231d1a'); }
  R(-11, -18, 21, 8, H[1]); R(-10, -19 + br, 18, 1, H[2]); R(-10, -18, 17, 2, H[2]); R(-9, -10, 17, 2, H[0]); R(-12, -17, 2, 5, H[1]); R(-13, -17, 3, 4, '#e6e0d4'); R(-12, -13, 2, 3, '#d8d0c2'); R(-3, -11, 9, 1, '#a89c8c');
  R(8, -19 + (hd >> 2), 5, 7, '#cfc6b6'); R(9, -17 + (hd >> 2), 5, 7 + (hd >> 2), '#e2dacb'); R(10, -13 + (hd >> 2), 3, 4, '#b8ae9e');
  const hy = -22 + hd, hx = 12 + (hd > 4 ? 2 : 0); R(hx, hy, 5, 5, H[1]); R(hx, hy, 5, 1, H[2]); R(hx + 4, hy + 2, 4, 3, H[1]); R(hx + 7, hy + 2, 2, 3, '#d9d1c4'); R(hx + 3, hy + 2, 1, 1, '#14100e'); R(hx - 2, hy, 2, 1, H[2]);
  const an = '#b9a58a', ad = '#8a7760'; R(hx, hy - 3, 1, 3, ad); R(hx - 2, hy - 5, 2, 3, an); R(hx - 4, hy - 8, 2, 4, an); R(hx - 5, hy - 12, 1, 5, an); R(hx - 3, hy - 13, 1, 3, ad); R(hx - 7, hy - 10, 1, 3, ad); R(hx + 1, hy - 4, 4, 1, an); R(hx + 4, hy - 6, 1, 2, ad); R(hx - 1, hy - 9, 1, 4, ad); R(hx, hy - 11, 1, 3, an); }

export function whitepools(F, sr, d, h, sky, now){ if (typeof document === 'undefined') return F; const k = dayK(h), S0 = sr.scene, st = [], wet = WETTING.has(sky.k), q0 = WHITE.pools[0], b = S0.branch;
  if (!WHITES) WHITES = whiteArt(); if (b === 'bathers' && !DRAINED) DRAINED = drainArt(); if (b === 'soak' && !ICED) ICED = iceArt();
  const down = did(S0, 'drain') ? Math.min(1, since(sr, 'drain')/3.4) : 0, warm = b !== 'soak' ? 1 : did(S0, 'free') ? Math.min(1, since(sr, 'free')/4) : 0, slab = did(S0, 'slab') ? Math.min(1, since(sr, 'slab')/1.1) : 0;
  F.stageLights = k < .8 ? [{x: uv(46.4, 1.9)[0], y: uv(46.4, 1.9)[1], z: 8, r: 92, c: '255,176,96', a: .7*(1 - k*.8), flick: 1}, {x: uv(q0[0], 0)[0], y: uv(q0[0], 0)[1], z: 4, r: 96, c: '120,206,214', a: .26*(1 - k)*warm, flick: 0}, {x: uv(33, 0)[0], y: uv(33, 0)[1], z: 60, r: 130, c: '206,222,238', a: .22*(1 - k), flick: 0}] : [];
  /* the slab over the sluice, then on its back beside it */
  if (b === 'soak'){ const [x, y] = uv(35.9 + .3*slab, 1.1 + 1.1*slab); st.push({x, y, dk: -.1, draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y); const t = 1 - slab, w = 15, hgt = Math.round(5 + 13*t); for (let i = 0; i < hgt; i++){ const s = Math.round((hgt - i)*.28*t); g.fillStyle = i < 2 ? '#e8ece8' : i < hgt - 4 ? '#b6bcc0' : '#7e8890'; g.fillRect(X - w + s, Y - hgt + i, 2*w - (i % 5 ? 2 : 4), 1); } g.fillStyle = '#6a747e'; g.fillRect(X - 6, Y - hgt + 3, 1, hgt - 6); g.fillRect(X + 5, Y - hgt + 5, 1, hgt - 7); }}); }
  /* the herd: on the far side of the snow until it is quiet, then down among the pools */
  const come = did(S0, 'herd') ? since(sr, 'herd') : -1, D = [[44.6, 7.4, 46.5, 13, 1], [41.4, 6.6, 42.6, 13.6, 0], [46, 6.6, 49, 12.2, 2], [38.6, 7.6, 38.4, 13.4, 1], [41.6, -6.8, 43.4, -13, 0], [45.8, -6.6, 48, -12.4, 1]];
  D.forEach(([u1, v1, u0, v0, c], i) => { const t = come < 0 ? 0 : Math.max(0, Math.min(1, (come - i*.5)/8.5)), e = t*t*(3 - 2*t), u = u0 + (u1 - u0)*e, v = v0 + (v1 - v0)*e + .2*Math.sin(now*.13 + i*2), [x, y] = uv(u, v), mv = t > 0 && t < 1; if (come < 0 && b === 'bathers' && i > 3) return;
    st.push({x, y, draw: (g, X, Y) => { g.fillStyle = 'rgba(20,24,40,.26)'; g.beginPath(); g.ellipse(X, Y, 14, 4, 0, 0, TAU); g.fill(); reindeer(g, X, Y, now, {f: v1 > 0 ? -1 : 1, c, mv, s: i*1.7, graze: !mv && Math.sin(now*.21 + i*2.4) > -.1}); }}); });
  F.stage = st;
  F.stageGround = [(g, t, H) => { const [X0, Y0] = H.S(...uv(PU, 0)), X = Math.round(X0), Y = Math.round(Y0), a0 = g.globalAlpha; g.drawImage(WHITES, X - PX, Y - PY);
    const [cx, cy] = H.S(...uv(q0[0], q0[1])).map(Math.round);
    if (down > 0 && DRAINED){ g.globalAlpha = a0*down; g.drawImage(DRAINED, cx - 98, cy - 48); g.globalAlpha = a0; }
    if (warm < 1 && ICED){ g.globalAlpha = a0*(1 - warm); g.drawImage(ICED, cx - 98, cy - 48); g.globalAlpha = a0; }
    /* water never still: a glint, bubbles strung up from the bottom, and the runs shining down the mound */
    g.fillStyle = '#e8f8f6'; for (let i = 0; i < 44; i++){ const Q = WHITE.pools[i % 7 < 3 ? 0 : 1 + i % 4], first = Q === q0; if (first && (down > .6 || warm < .6)) continue; const p = (now*(.2 + .2*hh(i, 270)) + hh(i, 271)) % 1, an = hh(i, 272)*TAU, m = .82*Math.sqrt(hh(i, 273)), [x, y] = H.S(...uv(Q[0] + Q[2]*m*Math.sin(an), Q[1] + Q[3]*m*Math.cos(an))); g.globalAlpha = a0*.6*Math.sin(p*Math.PI); g.fillRect(Math.round(x), Math.round(y), 2 + i % 4, 1); }
    for (let i = 0; i < 60; i++){ const x = -170 + 340*hh(i, 274), n = Math.floor(6*hh(i, 275)), T = tierAt(n, x); if (!T) continue; const p = (now*(.5 + .4*hh(i, 276)) + hh(i, 277)) % 1; g.globalAlpha = a0*.75*(1 - p)*(b === 'soak' ? .3 + .7*warm : 1); g.fillRect(X + Math.round(x), Y - PY + Math.round(T.lip + 1 + p*15), 1, 2 + i % 3); }
    if (down > 0 && down < 1){ for (let i = 0; i < 26; i++){ const an = i*.5 + now*5, R = 40*(1 - down)*(i/26); g.globalAlpha = a0*.8; g.fillRect(Math.round(cx + Math.cos(an)*R*1.5), Math.round(cy + Math.sin(an)*R*.6), 3, 1); } }
    g.globalAlpha = a0; }];
  /* steam: off every pool and every basin, thick before the drain is found, leaning with the wind */
  F.overlay = (g, S) => { const P = puff(), a0 = g.globalAlpha, day = .4 + .6*k, wind = 16 + 8*Math.sin(now*.17); if (!P) return; const veil = b === 'bathers' ? 1.7 - 1.05*down : .75;
    for (let i = 0; i < 40; i++){ const hill = i % 5 === 4, Q = WHITE.pools[i % 5 < 2 ? 0 : 1 + i % 4], p = (now*(.05 + .035*hh(i, 280)) + hh(i, 281)) % 1, heat = Q === q0 || hill ? Q === q0 && down > .5 && !hill ? .3 : .15 + .85*warm : .8, [x, y] = hill ? S(...uv(34 - 7*hh(i, 282), 10*(hh(i, 283) - .5))) : S(...uv(Q[0] + Q[2]*1.3*(hh(i, 284) - .5), Q[1] + Q[3]*1.6*(hh(i, 285) - .5))), w = 40 + 88*p;
      g.globalAlpha = a0*Math.min(.55, .36*veil)*Math.sin(p*Math.PI)*day*heat*(wet ? 1.2 : 1); g.drawImage(P, Math.round(x + wind*p*1.4 + 5*Math.sin(now*.6 + i) - w/2), Math.round(y - 66*p - w*.3), Math.round(w), Math.round(w*.62)); }
    g.globalAlpha = a0; };
  return F; }

/* THE WHALE STRAND. The whale, side on, its head to the left: a long low back with the light along it, the jaw line running
   down and round to the eye, pale pleats under the throat, a flipper laid out on the sand, barnacles where they grow */
const WW = 224, WH = 66, WBASE = 58, HIDEW = [[22, 27, 36], [34, 42, 53], [48, 58, 70], [66, 78, 90], [92, 106, 116], [134, 148, 154]], PLEAT = [[96, 100, 104], [132, 136, 136], [168, 170, 164], [200, 199, 188], [222, 220, 206]];
const TOPS = [[0, 15], [.03, 23], [.09, 31], [.17, 38], [.3, 45], [.44, 46], [.58, 39], [.7, 28], [.8, 18], [.88, 11], [1, 8]], BOTS = [[0, 9], [.04, 4], [.12, 1], [.3, -2], [.6, -1], [.8, 2], [.92, 4], [1, 5]];
const along = (P, s) => { let i = 1; while (i < P.length - 1 && P[i][0] < s) i++; const [a, b] = [P[i - 1], P[i]], q = Math.max(0, Math.min(1, (s - a[0])/(b[0] - a[0]))), e = q*q*(3 - 2*q)*.5 + q*.5; return a[1] + (b[1] - a[1])*e; };
function whaleArt(){ /* (drawlint: made once, kept in WHALE) */
  return painted(WW, WH, (x, y) => { const L = 196, s = x/L, n = hh(x, y + 17), up = WBASE - y;
    /* the flipper lies out in front of the body and back along it */
    const fx = (x - 62)/46, fy = up + 3 - fx*2.5; if (fx > 0 && fx < 1){ const w = 7.5*Math.sqrt(1 - fx)*(.6 + .4*Math.sin(fx*9 + 1)) + 1.6; if (Math.abs(fy) < w) return fy < -w + 1.6 ? [30, 34, 42] : ramp(HIDEW, .34 + .3*(fy/w) + .1*(n - .5) + (sm2(x/6, y/4, 300) > .62 ? .4 : 0)); }
    if (s < 0 || s > 1) return null; const t0 = along(TOPS, s), b0 = along(BOTS, s) + .8*sm(x/9, 301); const fin = s > .635 && s < .7 ? 7*Math.sin((s - .635)/.065*Math.PI*.62)*(1 - (s - .635)/.09) : 0, T = t0 + fin + (Math.abs(s - .175) < .02 ? 2 : 0); if (up > T || up < b0) return null;
    const k = (T - up)/(T - b0), jaw = .40 + .30*Math.min(1, s/.2) + .05*Math.sin(s*16), belly = s < .62 ? .6 + .18*Math.max(0, (s - .3)/.32) + .1*Math.max(0, .12 - s)/.12 : 2;
    if (s < .215 && Math.abs(k - jaw) < .028) return [12, 15, 21];
    if (s < .215 && k > jaw && k - jaw < .07) return ramp(HIDEW, .72 - .3*k);
    let lit = .98 - 1.05*k + (k < .07 ? -.12 : 0); if (k > belly && s > .035){ const g = (k*21 + s*5 + .4*sm(x/11, 302)) % 1; return ramp(PLEAT, 1.02 - .74*(k - belly)/(1 - belly) - (g < .26 ? .34 : 0) + .1*(n - .5)); }
    if (k > belly - .06 && s < .62 && n > .45) return ramp(HIDEW, .7);
    lit += .16*(sm2(x/24, y/7, 303) - .5) + .07*(n - .5); const bar = sm2(x/4.2, y/3.4, 304); if (s < .3 && bar > .84 && n > .25) return n > .6 ? [226, 222, 204] : [168, 162, 146]; if (s < .1 && k < .5 && sm2(x/3, y/3, 305) > .74) return [28, 33, 42];
    const wet = k > .1 && k < .24 && sm(x/7, 306) > .5; return ramp(HIDEW, lit*.78 + (wet ? .3 : 0)); }); }
/* the flukes, for lying on the sand and for going down */
const flukeArt = up => painted(up ? 70 : 52, 40, (x, y) => { /* (drawlint: made once, kept in FLUKES) */
  if (up){ const q = Math.abs(x - 35)/34, top = 4 + 15*q*q - 9*Math.exp(-q*q*30)*-1 + 1.6*sm(x/3, 310), low = 14 + 5*(1 - q) - 9*q*q*0; if (Math.abs(x - 35) < 4.5 + (y - 16)*.22 && y > 14) return ramp(HIDEW, .5 - (x - 35)*.045); if (q > 1 || y < top || y > low + 3*(1 - q)) return null; return y - top < 1.6 ? ramp(HIDEW, .95) : sm2(x/5, y/4, 311) > .56 && q > .3 ? ramp(PLEAT, .8) : ramp(HIDEW, .42 + .2*hh(x, y)); }
  const c = 20 - x*.04, q = x/52, w = q < .3 ? 5 - 4*q : 4 + 17*Math.pow((q - .3)/.7, .8), d = (y - c)/w; if (Math.abs(d) > 1) return null; const nk = 1 - .32*Math.exp(-d*d*26); if (q > nk*(1 - .12*(1 - Math.abs(d)))) return null; return Math.abs(d) > .86 ? ramp(HIDEW, .9) : sm2(x/6, y/4, 312) > .66 && q > .5 ? ramp(PLEAT, .5) : ramp(HIDEW, .55 - .34*d + .12*(hh(x, y) - .5)); });
/* wet sailcloth thrown over its back, sagging between folds */
const clothArt = () => painted(WW, WH, (x, y) => { /* (drawlint: made once, kept in CLOTHS) */ const s = x/196, up = WBASE - y; if (s < .25 || s > .66) return null; const T = along(TOPS, s) + 1.4, i = s < .4 ? 0 : s < .53 ? 1 : 2, e = [.25, .405, .545][i], w = [.14, .125, .115][i], q = (s - e)/w; if (q < 0 || q > 1) return null; const hang = T - 11 - 6*Math.sin(q*Math.PI) - 3*sm(x/4, 320 + i); if (up > T || up < hang) return null; const f = Math.sin(q*17 + (T - up)*.22 + i); return ramp([[92, 88, 80], [134, 128, 114], [172, 164, 146], [204, 197, 178]], .82 - (T - up)*.026 + .16*f - (up - hang < 1.4 ? .3 : 0)); });
/* the town's whaleboat, clinker built, on its keel where the whale would be */
const longboat = () => painted(196, 60, (x, y) => { /* (drawlint: made once, kept in LONGBOAT) */ const q = (x - 98)/97, up = 50 - y; if (Math.abs(q) > 1) return null; const sheer = 17 + 21*Math.pow(Math.abs(q), 3.2), keel = 1 + 17*Math.pow(Math.abs(q), 5), n = hh(x >> 1, y); if (Math.abs(q) > .965 && up < sheer + 5 && up > keel) return ramp([[52, 36, 28], [96, 68, 48], [142, 106, 74]], .7 - .5*(q > 0)); if (up > sheer || up < keel) return up <= keel && up > -2 && Math.abs(q) < .3 && Math.abs(q) > .22 ? [70, 52, 40] : null;
  const k = (sheer - up)/(sheer - keel), st = Math.floor(k*6), in1 = k*6 - st; if (k < .1) return [176, 142, 98]; if (st === 1) return in1 < .2 ? [36, 48, 60] : [70, 98, 118]; if (in1 < .2) return [50, 34, 27]; if ((x % 17) === 3 && in1 > .3 && in1 < .6) return [58, 46, 40]; return ramp([[74, 50, 36], [108, 76, 52], [140, 102, 70], [170, 130, 92]], .92 - .75*k + .12*(sm(x/6 + st*9, 330 + st) - .5) + .1*(n - .5)); });
/* what was under the sand: the old slip's rollers going down the beach from a low stone arch in the dune */
const slipArt = () => painted(120, 100, (x, y) => { /* (drawlint: made once, kept in SLIP) */ const n = hh(x, y), ax = x - 60, up = y < 24 ? Math.hypot(ax, (y - 24)*1.1) : Math.abs(ax); if (y > 2 && y < 42 && up < 27){ if (up < 19){ if (y < 38 && y > 20 && Math.abs(ax) % 6 < 1) return [40, 30, 26]; return y < 38 ? [16, 14, 18] : [64, 54, 44]; } const a = y < 24 ? Math.atan2(y - 24, ax)*5 + 30 : y/6.5, e = a - Math.floor(a); return e < .14 || up < 20.2 ? [66, 66, 72] : ramp([[104, 106, 110], [142, 144, 142], [182, 180, 170]], .5 - ax*.012 + .3*(hh(Math.floor(a), 340) - .5) + .1*n); }
  if (y < 42) return null; const wide = 25 - (y - 42)*.04, edge = Math.abs(ax) + 3*sm(y/5, 341); if (edge > wide + 3) return null; const row = (y - 42) % 9, wood = row > 1 && row < 6; if (Math.abs(Math.abs(ax) - 20) < 2) return ramp([[56, 44, 38], [98, 80, 64], [136, 116, 92]], .7 - row*.04); if (wood && edge < wide && sm2(x/7, y/5, 342) < .8) return ramp([[52, 42, 38], [92, 76, 62], [138, 118, 96]], .95 - (row - 1)*.2 + .1*n); return edge > wide && n > .5 ? null : [128, 110, 84]; });
/* the dune's seaward side, below the grass: steep, shaded under its lip and paling out on to the beach, with the wind's ripples */
const duneArt = () => painted(480, 70, (x, y) => { /* (drawlint: made once, kept in DUNE) */ const v = (x - 240)/32, lip = 22 + 16*(1.1*Math.sin(v*.5 + 2) + .5*Math.sin(v*1.3)) + 3*sm(x/7, 360), q = (y - lip)/(24 + 8*sm(x/22, 361)); if (q < 0 || q > 1) return null; const e = 1 - q, rip = Math.sin(y*1.4 + 3*Math.sin(x/17) + x*.08) > .5; return hh(x, y) < .25 + e ? (q < .12 ? [96, 74, 54, 150] : rip ? [196, 166, 118, Math.round(110*e)] : [112, 86, 60, Math.round(150*e)]) : null; });
let DUNE = null, WHALE = null, FLUKES = null, CLOTHS = null, LONGBOAT = null, SLIP = null;

export function whalestrand(F, sr, d, h, sky, now){ if (typeof document === 'undefined') return F; const k = dayK(h), S0 = sr.scene, b = S0.branch, sp = d.spots, st = [], P = puff();
  WHALE = WHALE || whaleArt(); FLUKES = FLUKES || [flukeArt(false), flukeArt(true)]; CLOTHS = CLOTHS || clothArt(); LONGBOAT = LONGBOAT || longboat(); SLIP = SLIP || slipArt();
  const tide = did(S0, 'tide') ? Math.min(1, since(sr, 'tide')/7) : 0, off = did(S0, 'float') ? since(sr, 'float') : -1, go = off < 0 ? 0 : Math.min(1, off/8), ge = go*go*(3 - 2*go), lamps = did(S0, 'lights'), away = did(S0, 'turn') ? Math.min(1, since(sr, 'turn')/9) : 0, [wx, wy] = uv(STRAND.whale[0] + 1 + 6*ge, -1.1*ge), foot = 1 - k;
  F.stageLights = []; if (b === 'night' || k < .5){ if (b === 'night'){ for (const [i, q] of ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'].entries()) if (lamps || i > 1 && i < 5) F.stageLights.push({x: sp[q][0], y: sp[q][1], z: 20, r: 70, c: '255,196,112', a: .62*foot, flick: 1}); if (!away) F.stageLights.push({x: sp.surf1[0], y: sp.surf1[1], z: 12, r: 84, c: '255,120,60', a: .6*foot, flick: 1}); }
    else F.stageLights.push({x: sp.high[0], y: sp.high[1], z: 16, r: 110, c: '255,196,112', a: .5*foot, flick: 1}); }
  if (b === 'tide'){ if (go < 1) st.push({x: wx, y: wy, dk: -.2, draw: (g, X, Y) => { X = Math.round(X); Y = Math.round(Y) + 6; const a0 = g.globalAlpha, br = Math.sin(now*1.1) > .2 ? 1 : 0, sink = Math.round(36*ge*ge), low = WH - sink, bob = go > .15 ? Math.round(1.6*Math.sin(now*1.7)) : 0, x0 = X - 104, y0 = Y - WBASE + sink + bob; g.globalAlpha = a0*Math.min(1, (1 - go)*6);
      if (!sink){ g.fillStyle = 'rgba(20,22,34,.3)'; g.beginPath(); g.ellipse(X + 2, Y - 1, 108, 11, 0, 0, TAU); g.fill(); }
      /* the tail first: it lifts a little at the end, and slaps when it is moving off */
      const lift = go > 0 ? 7*Math.sin(now*3.2) : 5*Math.max(0, Math.sin(now*.5))*Math.max(0, Math.sin(now*2.1)); for (let i = 0; i < 26; i++){ const hgt = Math.max(0, 40 - Math.max(0, sink - 6)); if (hgt) g.drawImage(FLUKES[0], i*2, 0, 2, hgt, x0 + 184 + i*2, Math.round(y0 + 32 - lift*(i/26)*(i/26)), 2, hgt); }
      const rib = Math.min(low, 34); g.drawImage(WHALE, 0, 0, WW, rib, x0, y0 - br, WW, rib); if (low > 34) g.drawImage(WHALE, 0, 34, WW, low - 34, x0, y0 + 34, WW, low - 34); if (br && low > 34) g.drawImage(WHALE, 0, 33, WW, 1, x0, y0 + 33, WW, 1);
      if (did(S0, 'cloth') && go < .2) g.drawImage(CLOTHS, 0, 0, WW, Math.min(WH, low), x0, y0 - br, WW, Math.min(WH, low));
      /* the eye looks at whoever is nearest, and shuts now and then */
      if (low > 36){ const shut = now % 5.3 < .22, ex = x0 + 45, ey = y0 + 33; g.fillStyle = '#7c8890'; g.fillRect(ex - 2, ey - 2, 6, 1); g.fillRect(ex - 2, ey + 3, 6, 1); g.fillStyle = shut ? '#3a4552' : '#0c0a0c'; g.fillRect(ex - 1, ey - 1, 4, 3); if (!shut){ g.fillStyle = '#e9e4d4'; g.fillRect(ex + (Math.sin(now*.37) > 0 ? 1 : 0), ey - 1, 1, 1); g.fillStyle = '#6a4a30'; g.fillRect(ex, ey + 1, 2, 1); } }
      if (sink > 2){ g.fillStyle = '#e6f1f2'; for (let i = 0; i < 60; i++){ const px = x0 + 6 + i*3.4; g.fillRect(Math.round(px), Y - WBASE + WH + bob*0 - 8 + Math.round(1.6*Math.sin(i*.9 + now*4)), 3, 1 + (i % 3 === 0 ? 1 : 0)); } }
      g.globalAlpha = a0; }}); }
  else st.push({x: wx, y: wy, dk: -.2, draw: (g, X, Y) => { g.fillStyle = 'rgba(20,22,34,.32)'; g.beginPath(); g.ellipse(Math.round(X), Math.round(Y) + 1, 92, 10, 0, 0, TAU); g.fill(); g.drawImage(LONGBOAT, Math.round(X) - 98, Math.round(Y) - 48); }});
  if (k > .3) for (let i = 0; i < 4; i++){ const t = now*.16 + i*1.7, [x, y] = uv(38 + 5*Math.sin(t*1.3 + i), 9*Math.sin(t)); st.push({x, y, dk: 2, draw: (g, X, Y) => gull(g, Math.round(X), Math.round(Y) - 92 - i*9, now + i, true)}); }
  F.stage = st;
  F.stageGround = [(g, t, H) => { const a0 = g.globalAlpha, S = (u, v) => H.S(...uv(u, v)), [dx, dy] = S(31.6, 0).map(Math.round); DUNE = DUNE || duneArt(); g.drawImage(DUNE, dx - 240, dy - 20);
    if (b === 'tide'){ /* what they have dug: a wet channel round it from nose to tail */
      const [X, Y] = S(STRAND.whale[0] + .55, 0).map(Math.round), full = did(S0, 'cloth') ? 1 : .45; for (const [w, hh2, c] of [[128, 27, 'rgba(94,76,56,.55)'], [122, 23, 'rgba(66,56,50,.75)'], [117, 19, `rgba(74,116,130,${(.35 + .5*full).toFixed(2)})`]]){ g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 40; i++){ const a = i/40*TAU, R = 1 + .05*Math.sin(a*7) + .03*Math.sin(a*13 + 1); g.lineTo(X + Math.round(w*R*Math.cos(a)), Y + Math.round(hh2*R*Math.sin(a))); } g.fill(); }
      if (did(S0, 'slip')){ const [sx, sy] = S(37.2, 5).map(Math.round), q = Math.min(1, since(sr, 'slip')/2.4); g.globalAlpha = a0*q; g.drawImage(SLIP, sx - 60, sy - 78); g.globalAlpha = a0; } }
    /* the wash: thin sheets running up the sand and sliding back, each leaving a line of foam; and the tide itself, coming on */
    const run = 1 + .75*Math.sin(now*.62), up = tide*3.7*(1 - .1*Math.sin(now*.62)), [cx] = S(STRAND.whale[0], 0); g.fillStyle = 'rgba(92,140,152,.42)'; const E = []; for (let i = 0; i < 132; i++){ const v = (i - 66)*.125, sea = STRAND.sea(v), top = sea - run*(.55 + .45*sm(v*1.4 + now*.05, 350)) - up*(.86 + .22*sm(v*.8, 351)), [x, y1] = S(top, v), [, y2] = S(sea + .5, v); E.push([Math.round(x), Math.round(y1)]); g.fillRect(Math.round(x), Math.round(y1), 4, Math.max(1, Math.round(y2 - y1))); }
    g.fillStyle = '#eef6f4'; for (let i = 0; i < 132; i++){ g.globalAlpha = a0*(.45 + .5*hh(i, 352)); g.fillRect(E[i][0], E[i][1], 4, i % 4 ? 1 : 2); if (hh(i, 353) > .5) g.fillRect(E[i][0] + 1, E[i][1] + 3 + Math.round(6*hh(i, 354)), 3, 1); }
    for (let i = 0; i < 40; i++){ const v = (hh(i, 355) - .5)*20, u = 44 + 11*hh(i, 356), p = (now*(.12 + .1*hh(i, 357)) + hh(i, 358)) % 1, [x, y] = S(u - p*.8, v); g.globalAlpha = a0*.55*Math.sin(p*Math.PI); g.fillRect(Math.round(x), Math.round(y), 8 + i % 9, 1); }
    g.globalAlpha = a0; }];
  /* what is out there: backs that come up and go under, and breath hanging where they were */
  const pod = b === 'night' ? 5 : b === 'look' ? (did(S0, 'spout') ? 1 : 0) : go >= 1 ? 1 : 0, blow = (g, X, Y, q, big) => { if (!P || q < 0 || q > 1) return; const a = g.globalAlpha; g.globalAlpha = a*.85*Math.sin(Math.min(1, q*3)*Math.PI/2)*(1 - q); const w = big*(.5 + q), t = big*(1.5 + .5*q); g.drawImage(P, Math.round(X - w/2 + 9*q), Math.round(Y - t), Math.round(w), Math.round(t)); g.drawImage(P, Math.round(X - w*.8 + 9*q), Math.round(Y - t*1.05), Math.round(w*1.6), Math.round(w*.9)); g.globalAlpha = a; };
  F.overlay = (g, S) => { const a0 = g.globalAlpha; if (b === 'tide' && go < .8){ const [X, Y] = S(wx, wy).map(Math.round), q = (now % 6.4)/1.9; blow(g, X - 70, Y - 40 + 30*ge, q, 30); }
    for (let i = 0; i < pod; i++){ const T = b === 'night' ? now*.14 + i*1.26 : (now - 1)*.12, u = b === 'night' ? 45.8 + 1.5*Math.sin(T*1.7 + i) + away*7 : 47.5 + 1.2*Math.sin(T), v = b === 'night' ? 7*Math.sin(T) - 2*away : 3*Math.cos(T*.8) - 1, c = (now*.17 + i*.37) % 1, [X, Y] = S(...uv(u, v)).map(Math.round), up = Math.sin(Math.min(1, c*2.2)*Math.PI), f = Math.cos(T) > 0 ? 1 : -1; if (Y > 9999) continue; blow(g, X - 14*f, Y - 4, (c - .06)/.3, 26);
      if (up > .05 && c < .455){ const w = 34, top = Math.round(11*up); g.fillStyle = '#26303c'; for (let j = -w; j <= w; j += 2){ const hg = Math.round(top*Math.sqrt(Math.max(0, 1 - j*j/w/w))); if (hg > 0) g.fillRect(X + j, Y - hg, 2, hg); } g.fillStyle = '#7e929e'; for (let j = -w + 8; j <= w - 14; j += 2){ const hg = Math.round(top*Math.sqrt(1 - j*j/w/w)); if (hg > 2) g.fillRect(X + j, Y - hg, 2, 1); } g.fillStyle = '#e2eeee'; for (let j = -w - 6; j < w + 6; j += 4) if (hh(j + 90, i + Math.floor(now*3)) > .24) g.fillRect(X + j, Y + Math.round(1.3*Math.sin(j*.3 + now*4)), 4, 1); }
      else if (c > .46 && c < .74 && i % 2 === 0){ const q = Math.sin((c - .46)/.28*Math.PI), hg = Math.round(38*q); if (hg > 2){ g.drawImage(FLUKES[1], 0, 0, 70, hg, X + 22*f - 35, Y - hg, 70, hg); g.fillStyle = '#e2eeee'; for (let j = -15; j < 15; j += 3) g.fillRect(X + 22*f + j, Y + Math.round(1.3*Math.sin(j*.5 + now*5)), 3, 1); } } }
    if (b === 'night' && !away){ /* the drum's rings on the water, where the other lot stand */ const [X, Y] = S(...sp.surf1).map(Math.round); g.strokeStyle = '#d8b088'; for (let i = 0; i < 3; i++){ const q = (now*.9 + i/3) % 1; g.globalAlpha = a0*.3*(1 - q); g.beginPath(); g.ellipse(X, Y + 14, 14 + 50*q, 5 + 16*q, 0, 0, Math.PI); g.stroke(); } }
    g.globalAlpha = a0; };
  return F; }
