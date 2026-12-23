/* A natural dungeon's floor (world growth, batch 5; the atlases of 21 Dec). The built dungeons were laid in their own
   stone (view/paving.js); the ones nobody built still had one grey cobble under a tint. Each now has the ground it
   would have:
   - caves: worn rock that swells and dips, cracked here and there, gravel fallen along the walls, shallow basins with a
     pale lime lip under the drips; its colour and what grows on it by the country (mossed, ash-black, frost-pale);
   - dens: trodden earth, straw and bones dragged in, claws' scores;
   - the blue ice caves: clear ice with deep cracks and trapped bubbles, blown snow in the lee of the walls;
   - the rootdeep: black mould over roots as thick as an arm, fallen leaves, amber beads, pale toadstools by the walls;
   - sea caves: wet sand combed by the tide, rock standing through it, shingle and weed along the walls, shells;
   - ship-howes: peat strewn with rushes, a walk of old ship's boards laid from door to door.
   The way worn from door to door is paving.js's own (so a secret room, its door and a hidden way have none); every edge
   wanders or breaks off piece by piece. View only, painted once into the floor's chunks. */
import { h2, vn, vor, V1, V2, VX, VY, VOX, VOY, B4, P, ramp, scale, mix, L, field, F_NEAR, F_CORN, F_MOSS, F_STAIN, F_TONE } from './ground.js';

const R = a => ramp(a), G3 = a => a.map(ramp);
/* r the ground, light to dark; s its loose stones (lit, face, shade); d the worn way, w the wet, f the painter */
const ROCK = {f: rock, lime: '#d8ccb0'};
export const CAVES = {
  cave:  {...ROCK, r: ['#aa9d8c', '#94877a', '#7c7068', '#655b56', '#4e4645'], s: [['#b8ac9a', '#8e8376', '#5a514c'], ['#a89a8c', '#7e736a', '#504845']], d: '#a08a6c', w: '#3c4650', moss: 0},
  glade: {...ROCK, r: ['#a4a088', '#8a8872', '#70705e', '#58594c', '#43453c'], s: [['#b2ae98', '#878470', '#53534a'], ['#9c9c86', '#737464', '#484a42']], d: '#94835c', w: '#364a42', moss: 1},
  slag:  {...ROCK, r: ['#7f7672', '#6a625f', '#56504f', '#434042', '#322f34'], s: [['#8c827c', '#615a58', '#3a3639'], ['#97685a', '#6c463e', '#40292a']], d: '#8a7062', w: '#2e2c36', moss: 0, lime: '#a89a90'},
  hoar:  {...ROCK, r: ['#aeb8c6', '#949eae', '#7a8496', '#626b7e', '#4b5366'], s: [['#c3cad4', '#959daa', '#5e6678'], ['#b2b5ba', '#878a94', '#565a68']], d: '#b0ada6', w: '#46607c', moss: 0, lime: '#e6eef8', frost: 1},
  den:   {f: den, r: ['#a08262', '#896c50', '#715740', '#5a4433', '#443328'], s: [['#a89c8c', '#80756a', '#524a45'], ['#96866f', '#706250', '#483e36']], d: '#a68a68', w: '#4a4038'},
  ice:   {f: ice, r: ['#d4ecf8', '#a9d0e8', '#86b6d8', '#6a9cc6', '#5284b2', '#406e9c'], s: [['#e2f2fc', '#a8cce4', '#5e8cb8'], ['#c4e0f0', '#8cb6d6', '#4c7aa8']], d: '#c6d8e6', w: '#34628e'},
  roots: {f: roots, r: ['#7e6448', '#685139', '#53402d', '#403123', '#2f241b'], s: [['#8a7a60', '#665844', '#40362a'], ['#7a6e58', '#594f3e', '#383026']], d: '#80684a', w: '#33302a'},
  sea:   {f: sea, r: ['#b4a78c', '#9e917a', '#877c6a', '#706759', '#59534b'], s: [['#aab4b6', '#7e888c', '#4f585e'], ['#c0b69c', '#928872', '#5e564c'], ['#9ca6a2', '#727c7a', '#485052']], d: '#b0a284', w: '#4a5a60'},
  howe:  {f: howe, r: ['#85705a', '#6f5c49', '#5a4a3b', '#46392f', '#342b25'], s: [['#a0988e', '#787068', '#4c4642'], ['#8e8274', '#695f54', '#443c36']], d: '#7a6650', w: '#38342f'}};
for (const F of Object.values(CAVES)){ F.r = R(F.r); F.s = G3(F.s); for (const k of ['d', 'w', 'lime']) if (F[k]) F[k] = P(F[k]); F.raw = true; }
const MOSSY = R(['#8a9c44', '#6a8236', '#4e6a2e', '#384f28']), STRAW = R(['#dcc27a', '#b8984e', '#8a6c38']), BONE = R(['#efe6cc', '#cbbd9c', '#8e8068']), SNOWY = R(['#f6fafe', '#dde8f4', '#bccfe2']);
const ROOT = R(['#b08a5c', '#8a6843', '#634a31', '#3c2c20']), LEAF = R(['#a8743c', '#82552e', '#8a7a38', '#5e3e26']), AMBER = R(['#ffe08a', '#e89a34']), CAP = R(['#efe2c4', '#c8a47c']);
const WEED = R(['#7c9048', '#566e36', '#3a4e2c']), SHELL = R(['#f4ead8', '#d8b8a0']), BOARD = [['#a88a64', '#866a4a', '#5a4430'], ['#9a7e60', '#785e46', '#503c2c'], ['#b0946e', '#8e7252', '#604a34']].map(ramp), PITCH = P('#2a211c');

/* which ground an unbuilt place has (null: built, under the sky, or its own already) */
export function caveFamily(w){ if (!w || w.rift) return null; const k = w.kind, t = w.terrain; if (w.set && w.set !== 'crypt') return {rimeice: 'ice', rootdeep: 'roots', seacave: 'sea', shiphowe: 'howe'}[w.set] || null;
  return k === 'den' ? 'den' : k !== 'cave' ? null : t === 'ash' ? 'slag' : t === 'peaks' ? 'hoar' : t === 'wood' || t === 'marsh' || t === 'fen' ? 'glade' : 'cave'; }

const di = (X, Y) => B4[(Y & 3)*4 + (X & 3)], tone = (F, v) => F.r[Math.max(0, Math.min(F.r.length - 1, Math.floor(v)))];
/* ground that swells and dips: which of the ramp's tones, by how its slope takes the light from the upper left */
function swell(I, wc, wr, X, Y, f, k){ const s = I.seed, H = (a, b) => vn(a*f, b*f, s + 701)*.62 + vn(a*f*2.7, b*f*2.7, s + 702)*.38; return 2 - (H(wc, wr) - H(wc - .22, wr - .06))*k - (L(F_TONE) - .5)*1.8 + L(F_NEAR)*.55 + di(X, Y)*.5; }
/* stones fallen thicker or thinner (k 0 to 1), each lit on its upper left, its shade under it */
function stones(F, col, wc, wr, sc, k, s){ if (k <= .02) return col; vor(wc*sc, wr*sc, s); const h = h2(VX, VY, s + 1); if (h > k) return col; const r = .26 + h2(VX, VY, s + 2)*.22, e = Math.min(r - V1, (V2 - V1)*.6);
  if (e < 0) return VOX > .08 && e > -.13 ? scale(col, .7) : col; const S = F.s[Math.floor(h2(VX, VY, s + 3)*F.s.length)], q = VOX + VOY*.4; return S[q < -.12 ? 0 : q > .16 ? 2 : 1]; }
const fallen = (I, F, col, wc, wr) => { const k = Math.max(0, L(F_NEAR)*.8 + L(F_CORN)*.5 + (vn(wc*.7, wr*.7, I.seed + 711) - .5)*1.3 - .35); return stones(F, stones(F, col, wc, wr, 1.5, k*.25, I.seed + 712), wc, wr, 3.3, k*.8 + .02, I.seed + 716); };
/* a small long thing lying at the last point vor() found: how far along it and off it */
const lying = s => { const a = h2(VX, VY, s)*Math.PI, c = Math.cos(a), n = Math.sin(a); return [Math.abs(VOX*c + VOY*n), VOX*n - VOY*c]; };
/* stalks lying every way (straw, rushes, weed), k how thick (0 to 1): two crossing layers; -1 between them */
function strewn(wc, wr, k, C, s){ if (k > .02) for (let n = 0; n < 3; n++){ vor(wc*2.7 + n*.37, wr*2.7 + n*.61, s + n*7); const h = h2(VX, VY, s + n*7 + 1); if (h > k) continue; const [a, o] = lying(s + n*7 + 2), b = Math.abs(o);
    if (a < .34 + h2(VX, VY, s + n*7 + 3)*.2 && b < .075) return C[o < -.02 ? 0 : n ? 1 : h < k*.5 ? 0 : 1]; if (a < .4 && o > 0 && o < .13) return C[2]; } return -1; }

function rock(I, F, wc, wr, X, Y){ const s = I.seed; let v = swell(I, wc, wr, X, Y, .8, 7);
  vor(wc*.5 + vn(wc*1.3, wr*1.3, s + 721)*.35, wr*.5 + vn(wc*1.3, wr*1.3, s + 722)*.35, s + 723); const e = V2 - V1, on = h2(Math.min(VX, 9999), VY, s + 724);      // the rock's own plates, a tone each; only some of their cracks open
  if (e < .03 && on < .6) return F.r[4]; if (e < .055 && on < .6 && VOX < 0) v -= 1; let col = tone(F, v + (on - .5)*.9);
  // a basin under the drips: its pale lime lip, the wet rock in it, a glint
  const b = L(F_STAIN) + (vn(wc*2.1, wr*2.1, s + 725) - .5)*.05; if (b > .735 && b < .757) col = mix(col, F.lime, .75); else if (b >= .757){ col = mix(scale(col, .8), F.w, .5); if (b > .775 && h2(X >> 1, Y, s + 726) < .004) col = F.lime; }
  if (F.moss){ const m = L(F_MOSS)*.7 + L(F_NEAR)*.45 + (vn(wc*2.6, wr*2.6, s + 727) - .5)*.5; if (m > .68){ const h = vn(wc*4.4, wr*4.4, s + 728) - vn(wc*4.4 - .6, wr*4.4 - .2, s + 728); col = m < .72 ? MOSSY[3] : MOSSY[h > .06 ? 0 : h > -.08 ? 1 : 2]; } }
  if (F.frost){ const g = L(F_NEAR)*.6 + L(F_CORN)*.5 + (vn(wc*1.3, wr*1.3, s + 729) - .5)*.9 + di(X, Y)*.25; if (g > .68) col = g > .86 ? SNOWY[1] : mix(col, SNOWY[2], .6); }
  return col; }
function den(I, F, wc, wr, X, Y){ const s = I.seed; let col = tone(F, swell(I, wc, wr, X, Y, .9, 5)); const b = vn(wc*.55, wr*.55, s + 731) + (vn(wc*2.4, wr*2.4, s + 732) - .5)*.3;
  if (b > .54){ const q = strewn(wc, wr, Math.min(1, (b - .54)*6), STRAW, s + 733); if (q >= 0) col = q; else if (b > .68) col = F.r[3]; }      // a bed of straw, scattered at its rim
  vor(wc*.95, wr*.95, s + 734); const h = h2(VX, VY, s + 735); if (h < .2){ const [a, o] = lying(s + 736), l = .16 + h*.5, k = Math.abs(o);      // a bone, or the scores of three claws
    if (h < .13){ const w = a > l - .05 ? .062 : .034; if (a < l && k < w) return BONE[o < -.012 ? 0 : 1]; if (a < l && o > 0 && o < w + .035) return BONE[2]; }
    else for (const g of [-.09, 0, .09]) if (a < .3 - Math.abs(g) && Math.abs(o - g) < .02) return F.r[4]; }
  return col; }
function ice(I, F, wc, wr, X, Y){ const s = I.seed, n2 = vn(wc*1.3, wr*1.3, s + 741), n = vn(wc*.4, wr*.4, s + 742); const sn = L(F_NEAR)*.3 + L(F_CORN)*.3 + (vn(wc*.5 + wr*.15, wr*1.6 - wc*.5, s + 743) - .4)*.9 + di(X, Y)*.08;
  if (sn > .62) return SNOWY[sn > .76 ? 0 : 1]; if (sn > .55) return SNOWY[2];
  vor(wc*.36 + n2*.25, wr*.36 + vn(wc*1.1, wr*1.1, s + 744)*.25, s + 745); const c = V2 - V1; if (c < .018) return F.r[0]; if (c < .04) return VOX < 0 ? F.r[1] : F.r[5];
  vor(wc + n*.5, wr + n2*.4, s + 746); if (V2 - V1 < .022 && c < .34) return F.r[1]; const h = h2(X >> 1, Y, s + 747); if (h < .007) return F.r[0];
  return tone(F, 1.2 + (1 - n)*3 + (n2 - .5)*1.5 + di(X, Y)*.6); }
function roots(I, F, wc, wr, X, Y){ const s = I.seed; let col = tone(F, swell(I, wc, wr, X, Y, 1.1, 5) + .3);
  vor(wc*4.4, wr*4.4, s + 751); const h = h2(VX, VY, s + 752), lf = vn(wc*.5, wr*.5, s + 753); if (h < Math.max(.05, (lf - .45)*1.6) && V1 < .34 && V2 - V1 > .08) col = LEAF[Math.floor(h2(VX, VY, s + 754)*4)];
  if (h > .985 && V1 < .3) return AMBER[VOX < 0 ? 0 : 1]; const near = L(F_NEAR); if (h > .9 && near > .62){ if (V1 < .24) return CAP[VOY < .02 ? 0 : 1]; if (V1 < .32) return F.r[4]; }
  // the roots: two weaves of long wandering lines, the second thinner and under the first
  for (const [f, w, k] of [[.42, .036, 761], [.8, .03, 764]]){ const a = vn(wc*f + vn(wc*1.6, wr*1.6, s + k)*.16, wr*f, s + k + 1) - .5, g = Math.abs(a), W0 = w*(.55 + vn(wc*.3, wr*.3, s + k + 2)*.9 + near*.5);
    if (g < W0){ const up = vn((wc - .12)*f + vn(wc*1.6, wr*1.6, s + k)*.16, (wr - .04)*f, s + k + 1) - .5, lit = Math.abs(up) > g; return ROOT[g > W0*.72 ? 3 : lit ? (h2(X >> 1, Y >> 1, s + k) < .16 ? 1 : 0) : (h2(X, Y >> 1, s + k) < .2 ? 2 : 1)]; } if (g < W0*1.7) col = scale(col, .74); }
  return col; }
function sea(I, F, wc, wr, X, Y){ const s = I.seed, st = vn(wc*.36, wr*.36, s + 771) + (vn(wc*1.9, wr*1.9, s + 772) - .5)*.22; let col;
  if (st > .62){ const v = swell(I, wc, wr, X, Y, 1, 7), Q = F.s[0]; col = st < .635 ? Q[2] : v < 1.4 ? Q[0] : v < 2.7 ? Q[1] : mix(Q[1], Q[2], .5); }      // rock standing through the sand
  else { const q = wr*2.1 + wc*1.1 + vn(wc*.7, wr*.7, s + 773)*2.2, z = q - Math.floor(q), wet = L(F_STAIN); col = tone(F, 1.6 + (z < .2 ? -1 : z > .72 ? .9 : 0) + (wet - .5)*3 + di(X, Y)*.5); }
  const near = L(F_NEAR) + (vn(wc*.8, wr*.8, s + 774) - .5)*.9; if (near > .72){ const q = strewn(wc, wr, Math.min(.8, (near - .68)*3), WEED, s + 775); if (q >= 0) col = q; }
  vor(wc*1.7, wr*1.7, s + 776); const h = h2(VX, VY, s + 777); if (h < .07 && V1 < .09) return SHELL[(VOX < 0) !== (V1 > .05) ? 0 : 1]; return col; }
function howe(I, F, wc, wr, X, Y, i){ const s = I.seed, Q = I.pave, w = field(I, Q.wear, wc, wr); let col = tone(F, swell(I, wc, wr, X, Y, 1, 4.5));
  { const q = strewn(wc, wr, Math.max(0, vn(wc*.5, wr*.5, s + 781) - .35)*1.3, STRAW, s + 782); if (q >= 0) col = mix(q, F.r[2], .35); }
  // the walk: boards from broken ships laid across the way, each its own length, some gone
  const run = Q.run[i], a = run ? wr : wc, o = run ? wc : wr, g = a*2.6 + (vn(o*.7, a*.3, s + 783) - .5)*.35, n = Math.floor(g), f = g - n, h = h2(n, run + 5, s + 784);
  if (h > .07 && w > .4 + h2(n, 3 + Math.floor(o*.5), s + 785)*.35){ if (f < .1) return PITCH; const B = BOARD[Math.floor(h*2.99)]; if (h2(n, Math.floor(o*7), s + 786) < .05 && f > .4 && f < .7) return PITCH;      // a trenail
    return B[f < .24 ? 0 : f > .86 ? 2 : h2(Math.floor(o*3), Math.floor(g*5), s + 787) < .24 ? 2 : 1]; }
  return w > .3 ? scale(col, .84) : col; }

export function cavePaint(I, i, wc, wr, X, Y){ const Q = I.pave, F = Q.F, s = I.seed; let col = F.f(I, F, wc, wr, X, Y, i); const d = di(X, Y);
  if (F.f !== howe){ const w = field(I, Q.wear, wc, wr) + (vn(wc*1.7, wr*1.7, s + 791) - .5)*.8; if (w > .4) col = mix(col, F.d, w + d*.3 > .72 ? .42 : .2); }      // the way worn from door to door
  if (F.f !== ice) col = fallen(I, F, col, wc, wr);
  const e = I.wdist ? field(I, I.wdist, wc, wr) + (vn(wc*2.3, wr*2.3, s + 792) - .5)*.6 : 9; if (e < 1.15){ const k = Math.min(1, Math.round((1.15 - e + d*.25)*5)/5); if (k > 0) col = mix(scale(col, 1 - k*.18), F.w, k*.4); }
  return col; }
/* a pool's bank in the living rock: lit along its worn top, dark and uneven at the water */
export function caveLip(I, t, wc, wr, X, Y){ const F = I.pave.F, q = t + (vn((wc - wr)*2.6, 3, I.seed + 795) - .5)*.5, N = F.r.length - 1; return q < .2 ? F.r[1] : q < .5 ? F.r[N - 2] : q < .8 ? F.r[N - 1] : mix(F.r[N], F.w, .5); }
