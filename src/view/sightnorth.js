/* The north's roadside places drawn (sim/sightmap.js lays them): the painters view/sightview.js hands a place to by its
   d.sight.k. Everything solid here is painted once and kept; only water, steam and living things move. View only. */
import { hh, TAU, speck, since, did, puff, KEPT, WETTING, gull, art, faced, dayK, groundSnowKey } from './sightview.js';
import { FORCE } from '../sim/sightmap.js';
import { withSceneLap } from './waterlap.js';

const uv = (u, v) => [u + v, u - v];
const sm = (a, i) => { const f = Math.floor(a), t = a - f, s = t*t*(3 - 2*t); return hh(f, i)*(1 - s) + hh(f + 1, i)*s; };      // (a soft wander along a line)
const sm2 = (x, y, i) => { const f = Math.floor(y), t = y - f, s = t*t*(3 - 2*t); return sm(x, i + f*7)*(1 - s) + sm(x, i + (f + 1)*7)*s; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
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
