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
   And three of the north's under the open sky (batch 7), whose rooms were grey cobble and their ways a tan sand:
   - a starfall's crater: red grit, and over it the glass the star made, broken off plate by plate, star-fire in the
     deepest of its cracks, its splinters and beads thrown about;
   - the eyrie's cliffs: ledges stepping down in worn beds, lichened where the wind scours them, gravel in the lee, and
     what falls from the nests (sticks, feathers, small bones, the white of droppings);
   - the lights ring: ground the frost has worked for ages, its stones sorted into rings round frozen turf; the snow on it
     and its rime hold a little of the lights' green and violet.
   Where snow lies on these the worn way is trodden through it (view/settinglook.js).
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
  starbowl: {f: glass, r: ['#94a468', '#7e8e56', '#687646', '#525e3a', '#404a32', '#2e3528'], s: [['#aeb6d8', '#46508a', '#1c1e3a'], ['#b4d0e0', '#48607e', '#1c2238'], ['#e8e2d0', '#b4ae9c', '#7e7a6c'], ['#c0cad4', '#76808e', '#3c4250']], d: '#8c9a62', w: '#262a48'},      // (a star come down on the green downs: the turf scorched, not red grit)
  crater: {f: glass, r: ['#c68a66', '#ad7050', '#925743', '#754238', '#59322e', '#402526'], s: [['#b7a8d4', '#544d80', '#262344'], ['#92b4cc', '#3f5678', '#20243c'], ['#bc7c5c', '#8c5040', '#4c2c2a'], ['#c0cad4', '#76808e', '#3c4250']], d: '#b98a6a', w: '#33304a'},
  ledge: {f: ledge, r: ['#cbc5b8', '#b1aba0', '#979189', '#7b7672', '#5f5b5c', '#46434a'], s: [['#cfcac0', '#a09a92', '#625e60'], ['#bab6b2', '#8a8686', '#535058'], ['#c4b8a0', '#968a78', '#5a5048']], d: '#b8a888', w: '#46525e'},
  heath: {f: heath, r: ['#8b8169', '#756b57', '#605648', '#4c443b', '#3a3430'], s: [['#d6dadb', '#a2a8ac', '#626872'], ['#c4c6bc', '#90948e', '#565a5e'], ['#b8c0cc', '#848c9c', '#4c5264']], d: '#9a8e78', w: '#46607c', over: lights},
  chalk: {f: chalk, r: ['#e6e0cf', '#d2cbb8', '#bbb4a1', '#9f9988', '#7f7a6d'], s: [['#f2eddf', '#cfc8b6', '#8f897b'], ['#8f8d98', '#4c4a56', '#2c2a34'], ['#ddd6c4', '#b4ad9b', '#7c7669']], d: '#efe9da', w: '#6c7a80'},
  banks: {f: downturf, r: ['#8fa552', '#7b9345', '#69813b', '#576d33', '#46592b'], s: [['#efe9d8', '#c9c2ae', '#8a8472'], ['#7c7a84', '#4a4852', '#2e2c36']], d: '#d6cdb0', w: '#5a7078'},
  howe:  {f: howe, r: ['#85705a', '#6f5c49', '#5a4a3b', '#46392f', '#342b25'], s: [['#a0988e', '#787068', '#4c4642'], ['#8e8274', '#695f54', '#443c36']], d: '#7a6650', w: '#38342f'},
  /* the Hundred Meres' two (sim/meres.js) */
  undermere: {f: parlour, r: ['#b4a888', '#94896e', '#746a58', '#555048', '#3a3c3c'], s: [['#a8b0a0', '#76847a', '#48565a'], ['#8a9a78', '#647458', '#445042']], d: '#5c7466', w: '#1e3236'},
  logworks: {f: logdeck, r: ['#e0bb84', '#c29a64', '#9c784c', '#745638', '#4c3828'], s: [['#d8b888', '#a88458', '#6a4e34'], ['#8a6a48', '#6a4e34', '#463424']], d: '#d0a86c', w: '#3a3a34'},
  /* the Grey Sound's two (sim/sound.js) */
  staithe: {f: boards, r: ['#a39a88', '#8a8272', '#70695c', '#565048', '#3e3a38'], s: [['#9aa4a2', '#6c7674', '#444c4e'], ['#a89c84', '#7a705e', '#4c463e']], d: '#7c7264', w: '#28363a'},
  saltern: {f: salt, r: ['#f0eae6', '#dcd4d2', '#c2b8ba', '#a2989e', '#7e747e'], s: [['#ffffff', '#e2dade', '#a89ea8'], ['#f0dcd6', '#cfb0ac', '#8e7478'], ['#b48c6c', '#84604c', '#523a34']], d: '#e8e0de', w: '#9ab0ae'}};
for (const F of Object.values(CAVES)){ F.r = R(F.r); F.s = G3(F.s); for (const k of ['d', 'w', 'lime']) if (F[k]) F[k] = P(F[k]); F.raw = true; }
const MOSSY = R(['#8a9c44', '#6a8236', '#4e6a2e', '#384f28']), STRAW = R(['#dcc27a', '#b8984e', '#8a6c38']), BONE = R(['#efe6cc', '#cbbd9c', '#8e8068']), SNOWY = R(['#f6fafe', '#dde8f4', '#bccfe2']);
const ROOT = R(['#b08a5c', '#8a6843', '#634a31', '#3c2c20']), LEAF = R(['#a8743c', '#82552e', '#8a7a38', '#5e3e26']), AMBER = R(['#ffe08a', '#e89a34']), CAP = R(['#efe2c4', '#c8a47c']);
const PLATE = G3([['#a79edc', '#4a4578', '#2c2850', '#1c1936'], ['#8ab6d4', '#3d5078', '#262c50', '#181a34'], ['#be98cc', '#5b3e74', '#352649', '#201830']]), FIRE = R(['#ffe0a0', '#ff9a48', '#b8482c']), LICHEN = G3([['#d6bc54', '#a68c38'], ['#cf8a48', '#9c6234'], ['#aebf9c', '#7f9276']]), PLUME = R(['#f2ead8', '#8a6a4a', '#5a4434']), TURF = R(['#b3ab74', '#8c8753', '#68693f', '#4a4c31']), GREENL = P('#9ff0c4'), VIOL = P('#b9a4f2');
const WEED = R(['#7c9048', '#566e36', '#3a4e2c']), SHELL = R(['#f4ead8', '#d8b8a0']), BOARD = [['#a88a64', '#866a4a', '#5a4430'], ['#9a7e60', '#785e46', '#503c2c'], ['#b0946e', '#8e7252', '#604a34']].map(ramp), PITCH = P('#2a211c');

/* which ground an unbuilt place has (null: built, under the sky, or its own already) */
export function caveFamily(w){ if (!w || w.rift) return null; const k = w.kind, t = w.terrain; if (w.set === 'crater' && w.land === 'downs') return 'starbowl'; if (w.set && w.set !== 'crypt') return {rimeice: 'ice', rootdeep: 'roots', seacave: 'sea', shiphowe: 'howe', crater: 'crater', eyrie: 'ledge', lightsring: 'heath', chalk: 'chalk', banks: 'banks', staithe: 'staithe', saltern: 'saltern', undermere: 'undermere', logworks: 'logworks'}[w.set] || null;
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

/* the star's glass over its red grit: a plate is there or it is not, so the sheet ends plate by plate */
function glass(I, F, wc, wr, X, Y, i){ const s = I.seed, n2 = vn(wc*1.4, wr*1.4, s + 801); let col = tone(F, swell(I, wc, wr, X, Y, 1, 6));
  const z = wr*2.1 - wc + vn(wc*.8, wr*.8, s + 802)*2.4, q = z - Math.floor(z); if (vn(wc*.4, wr*.4, s + 803) > .56) col = scale(col, q < .22 ? 1.16 : q < .5 ? .86 : 1);      // grit combed by the wind
  const x = wc*.85 + (n2 - .5)*.3, y = wr*.85 + (vn(wc*1.4, wr*1.4, s + 804) - .5)*.3; vor(x, y, s + 805); const px = (x - VOX)/.85, py = (y - VOY)/.85, on = p => vn(px*.3, py*.3, s + 806)*.75 + vn(px*.9, py*.9, s + 807)*.25 > p, e = V2 - V1;
  if (!on(.47)){ const h = h2(X, Y, s + 808); return h < .006 ? PLATE[1][0] : h < .02 ? F.r[0] : col; }      // (a bead of glass)
  const deep = on(.6), id = h2(VX, VY, s + 809); if (e < .05) return deep && id < .7 ? FIRE[e < .018 ? 0 : 1] : F.r[5]; if (deep && id < .7 && e < .1) return mix(PLATE[0][3], FIRE[2], .6);      // star-fire in the deepest cracks
  const S = PLATE[Math.floor(h2(VX, VY, s + 810)*3)]; if (e < .1) return VOX + VOY*.4 < 0 ? S[0] : S[3];
  const g = (wc - wr)*.5 + id*9 + n2*.6, b = g - Math.floor(g), d = di(X, Y); return b < .04 || h2(X, Y, s + 811) < .003 ? S[0] : S[b < .3 + d*.12 ? 1 : V1 + (n2 - .5)*.3 + d*.14 < .4 ? 2 : 3]; }
/* a cliff's ledges: beds of stone stepping down, each with its lit lip and its own shade under it */
function ledge(I, F, wc, wr, X, Y){ const s = I.seed, n2 = vn(wc*1.6, wr*1.6, s + 821), h0 = vn(wc*.26, wr*.26, s + 822)*5.5 + (wc*.32 + wr*.14) + (n2 - .5)*.5 + (vn(wc*4, wr*4, s + 823) - .5)*.16, b = Math.floor(h0), t = h0 - b, k = h2(b, 7, s + 824);
  let col = tone(F, 1.1 + k*1.5 + (n2 - .5)*1.7 + t*.5 - (L(F_TONE) - .5) + L(F_NEAR)*.5 + di(X, Y)*.5);
  if (t < .05) col = F.r[4]; else if (t < .13) col = mix(col, F.r[4], .45); else if (t > .93) col = F.r[0]; else { const u = h0*4 + k*3, v = u - Math.floor(u); if (v < .12 && h2(Math.floor(wc*2 - wr*2), b, s + 825) < .5) col = scale(col, .88); }      // (its thin beds)
  vor(wc*1.35, wr*1.35, s + 826); const h = 1 - h2(VX, VY, s + 827), bare = vn(wc*.35, wr*.35, s + 829); if (h < bare*.75 - .2){ const r = V1 + (vn(wc*7, wr*7, s + 828) - .5)*.3, S = LICHEN[Math.floor(h2(VX, VY, s + 830)*3)], R0 = .16 + h*.5; if (r < R0 && r > R0*.4) return S[r > R0*.72 ? 1 : 0]; if (r <= R0*.4 && h2(X, Y, s + 831) < .5) return S[1]; }
  // under the nests: sticks, a feather, a small bone, the white of droppings
  const nest = vn(wc*.42, wr*.42, s + 832) + L(F_NEAR)*.25 - .52; if (nest > 0){ const q = strewn(wc, wr, Math.min(.7, nest*2.6), [ROOT[0], ROOT[1], ROOT[3]], s + 833); if (q >= 0) return q; }
  const j = 1 - h; if (j < .1 + nest*.4){ const [a, o] = lying(s + 843), w = Math.abs(o);
    if (j < .045){ if (a < .22 && w < .075*(1 - a*2.4)) return w < .014 ? PLUME[2] : Math.floor(a*14) & 1 ? PLUME[1] : PLUME[0]; }
    else if (j < .08){ if (a < .15 && w < (a > .1 ? .05 : .026)) return BONE[o < 0 ? 0 : 1]; }
    else if (V1 + (n2 - .5)*.25 < .12) return mix(col, PLUME[0], h2(X, Y, s + 844) < .25 ? .35 : .8); }
  return col; }
/* frost-sorted ground: rings of small stones round frozen turf */
function heath(I, F, wc, wr, X, Y){ const s = I.seed; let col = tone(F, swell(I, wc, wr, X, Y, 1.2, 5)); vor(wc*.62 + (vn(wc*1.2, wr*1.2, s + 851) - .5)*.3, wr*.62 + (vn(wc*1.2, wr*1.2, s + 852) - .5)*.3, s + 853); const e = V2 - V1, id = h2(VX, VY, s + 854);
  const hum = (a, b) => vn(a*2.3, b*2.3, s + 855)*.6 + vn(a*5.2, b*5.2, s + 856)*.4, m = hum(wc, wr) + Math.min(.3, e*.55) + id*.16; if (m > .72){ const lit = hum(wc, wr) - hum(wc - .13, wr - .04), f = lit + di(X, Y)*.05; col = m < .76 ? TURF[3] : TURF[f > .08 ? 0 : f > .01 ? 1 : f > -.07 ? 2 : 3]; if (f > .09 && h2(X, Y, s + 857) < .35) col = SNOWY[2]; }      // (its tips white with rime)
  if (e < .26 && id < .93) col = stones(F, stones(F, col, wc, wr, 6.4, .5, s + 858), wc, wr, 4.2, Math.min(1, (.27 - e)*6), s + 862);
  return col; }
/* the lights' own colour in the snow and the rime of the ring: long slow curtains of green, violet at their hems */
function lights(I, col, wc, wr, X, Y){ if (((col >>> 8) & 255) < 176) return col; const s = I.seed, z = (wc*.24 - wr*.17) + vn(wc*.3, wr*.3, s + 871)*1.7, q = z - Math.floor(z), k = vn(wc*.16, wr*.16, s + 872) + di(X, Y)*.16; if (k < .42) return col; return q < .2 ? mix(col, GREENL, q > .06 && q < .14 ? .34 : .2) : q < .32 ? mix(col, VIOL, .2) : col; }

/* chalk trodden to a paste and dried again: scuffed white, grey where it is wet, flint lying as it fell, black or broken
   open, and the chips where somebody sat and worked it */
/* the staithes: boards laid across the way over black water, silvered in the middle where feet go, green and gapped toward the
   edge; a board new, a board gone, the nails in pairs, a rope's end or a scatter of scales */
const TARN = R(['#3a4c50', '#26363c', '#1a262e']), SLIME = R(['#7e9058', '#5c6e46', '#43523a']);
function boards(I, F, wc, wr, X, Y, i){ const s = I.seed, Q = I.pave, run = Q.run[i], a = run ? wr : wc, o = run ? wc : wr, near = L(F_NEAR), g = a*3.1, n = Math.floor(g), f = g - n, lap = Math.floor(o*.31 + h2(n, 2, s + 911)*3), h = h2(n, lap + run*7, s + 912);
  if (h < .035 + near*.12 || f < .09){ const w = vn(wc*2.2, wr*3.4, s + 913); return w > .66 ? TARN[0] : w > .36 ? TARN[1] : TARN[2]; }      // the water, through a gap or where one is gone
  const end = Math.abs((o*.31 + h2(n, 2, s + 911)*3) % 1 - .02) < .02; if (end) return F.r[4];
  let col = tone(F, 1.3 + (h - .5)*2.2 + near*1.1 + (f < .22 ? -.9 : f > .88 ? 1.3 : 0) + (h2(Math.floor(o*2.2), Math.floor(g*5), s + 914) < .2 ? .8 : 0) + (L(F_STAIN) - .5)*1.4 + di(X, Y)*.4);
  if (h > .95) col = mix(col, P('#c69a64'), .45);      // (mended with what was to hand)
  const ne = Math.abs((o % 1 + 1) % 1 - .5); if (ne < .03 && (Math.abs(f - .35) < .06 || Math.abs(f - .7) < .06)) return F.r[4];
  const gr = near*.7 + vn(wc*1.3, wr*1.3, s + 915)*.6; if (gr > .82) col = mix(col, SLIME[gr > .98 ? 2 : h2(X, Y, s + 916) < .3 ? 0 : 1], .62);
  return col; }
/* the halls under the meres: a house's own floorboards, swept in the middle; a carpet down the way through, its border still
   red, mud and weed drifted along the walls and the light coming down through water over all of it */
const RUG = R(['#8e3c44', '#6c2c3a', '#4a2230']), RUGE = R(['#d0a85c', '#a47c40']);
function parlour(I, F, wc, wr, X, Y, i){ const s = I.seed, Q = I.pave, run = Q.run[i], a = run ? wr : wc, o = run ? wc : wr, near = L(F_NEAR), g = o*3.6, n = Math.floor(g), f = g - n, lap = Math.floor(a*.4 + h2(n, 3, s + 931)*5), h = h2(n, lap, s + 932);
  let col = tone(F, 1.5 + (h - .5)*1.5 + near*.9 + (f < .1 ? 2 : f > .86 ? -.5 : 0) + (L(F_STAIN) - .5)*1.2 + di(X, Y)*.35); if (Math.abs((a*.4 + h2(n, 3, s + 931)*5) % 1) < .025) col = F.r[4];
  const rg = vn(wc*.13, wr*.13, s + 933); if (near < .34 && rg > .44){ const e = .34 - near, fr = vn(wc*3, wr*3, s + 934); if (e < .05) col = fr > .42 ? RUGE[fr > .6 ? 0 : 1] : col; else { const u = Math.floor(wc*7), v = Math.floor(wr*7), m = (u + v) % 6 === 0 && (u - v) % 6 === 0; col = m ? RUGE[1] : RUG[h2(X, Y, s + 935) < .16 ? 0 : (u + v) & 1 ? 1 : vn(wc*2, wr*2, s + 936) > .6 ? 2 : 1]; } }
  const mud = near*.8 + vn(wc*1.2, wr*1.2, s + 937)*.62; if (mud > .92) col = mix(col, SLIME[mud > 1.08 ? 2 : h2(X, Y, s + 938) < .25 ? 0 : 1], .55);
  vor(wc*1.3 + vn(wc*.8, wr*.8, s + 939)*.8, wr*1.3, s + 940); if (V2 - V1 < .045) col = mix(col, P('#bfe6cc'), .2);      // (the light through the water, in nets)
  return col; }
/* the timber halls: logs laid side by side and trodden flat, sawdust drifted in every joint and deep along the walls, chips */
function logdeck(I, F, wc, wr, X, Y, i){ const s = I.seed, Q = I.pave, run = Q.run[i], a = run ? wr : wc, o = run ? wc : wr, near = L(F_NEAR), g = a*1.9 + (vn(o*.7, a*.3, s + 951) - .5)*.16, n = Math.floor(g), f = g - n, h = h2(n, 5, s + 952), lap = Math.abs((o*.22 + h2(n, 6, s + 953)*4) % 1);
  const rd = Math.abs(f - .5)*2; let col = tone(F, .9 + (h - .5)*1.2 + rd*rd*2.1 + (f > .5 ? .5 : -.2) + near*.4 + (h2(Math.floor(o*2.6), Math.floor(g*7), s + 954) < .16 ? .7 : 0) + di(X, Y)*.4);
  if (lap < .02) col = F.r[4]; else if (lap < .05) col = F.r[0];
  const dust = near*.62 + vn(wc*1.1, wr*1.1, s + 955)*.7 + rd*.2; if (dust > .86) col = mix(col, h2(X, Y, s + 956) < .2 ? P('#f4dca8') : h2(X, Y, s + 957) < .14 ? P('#b88c50') : P('#e2be80'), dust > .98 ? .85 : .55);
  if (h2(Math.floor(X/3), Math.floor(Y/2), s + 958) < .012) col = X % 3 ? P('#f0cc90') : F.r[3];      // (chips)
  return col; }
/* the salt halls: a crust in plates that lift at the edge, crystals where nobody walks, brown brine dried in rings */
function salt(I, F, wc, wr, X, Y){ const s = I.seed, n2 = vn(wc*1.8, wr*1.8, s + 921), near = L(F_NEAR); let col = tone(F, swell(I, wc, wr, X, Y, .8, 5) - .1 + near*.4);
  vor(wc*1.15 + (n2 - .5)*.3, wr*1.15, s + 922); const e = V2 - V1; if (e < .05 && n2 > .34) return VOX > 0 ? F.r[3] : F.r[2]; if (e < .1 && VOX < 0 && n2 > .34) col = F.r[0];      // a plate's lifted edge, lit on its near side
  const br = vn(wc*.42, wr*.42, s + 923); if (br > .66) col = mix(col, F.s[2][br > .7 && br < .715 ? 1 : 0], br > .7 && br < .715 ? .55 : .24);      // a ring of brine
  if (near > .6){ vor(wc*4.4, wr*4.4, s + 924); const h = h2(VX, VY, s + 925); if (h < (near - .5)*.9 && V1 < .26) return F.s[h < .06 ? 1 : 0][VOX + VOY*.5 < -.05 ? 0 : VOX > .08 ? 2 : 1]; }      // crystals grown along the walls
  return h2(X, Y, s + 926) < .006 ? P('#ffffff') : col; }
function chalk(I, F, wc, wr, X, Y){ const s = I.seed; let col = tone(F, swell(I, wc, wr, X, Y, .7, 5) + .1); const n = vn(wc*1.5, wr*1.5, s + 881);
  { const z = (wc + wr)*.9 + n*1.3, q = z - Math.floor(z); if (vn(wc*.6, wr*.6, s + 882) > .6 && q < .14) col = scale(col, .92); }      // (a sledge's drag marks)
  const knap = vn(wc*.5, wr*.5, s + 883) + L(F_NEAR)*.22; if (knap > .66){ vor(wc*5.2, wr*5.2, s + 884); const h = h2(VX, VY, s + 885); if (h < (knap - .6)*2.4 && V1 < .3) return F.s[1][VOX + VOY*.4 < -.06 ? 0 : VOX > .1 ? 2 : 1]; }      // a knapper's litter
  vor(wc*1.5, wr*1.5, s + 886); const h = h2(VX, VY, s + 887), r = V1 + (vn(wc*8, wr*8, s + 888) - .5)*.22, R0 = .1 + h*1.4; if (h < .09){ if (r < R0) return r > R0*.74 ? F.s[0][0] : F.s[1][VOX + VOY*.5 < -.04 ? 0 : VOX > .07 ? 2 : 1]; if (r < R0 + .07 && VOX > 0) col = scale(col, .8); }      // a flint nodule in its white rind
  return col; }
/* the short turf of the Downs over chalk: sheep walks, molehills white as salt, the bare chalk showing by the banks */
function downturf(I, F, wc, wr, X, Y){ const s = I.seed, n2 = vn(wc*2.6, wr*2.6, s + 891), t0 = vn(wc*.8, wr*.8, s + 892); let col = tone(F, 1.9 - (t0 - .5)*4 - (n2 - .5)*1.6 - (L(F_TONE) - .5)*1.2 + di(X, Y)*.6);
  const tr = vn(wc*.5 + n2*.12, wr*.5, s + 893) - .5, a = Math.abs(tr), bare = L(F_NEAR)*.5 + (vn(wc*.9, wr*.9, s + 894) - .5)*.9 + (n2 - .5)*.3;
  if (a < .012) col = mix(col, P('#cfc6a6'), .55); else if (a < .024 && tr > 0) col = scale(col, .86);      // a sheep walk, its lower edge in shade
  if (bare > .55){ const f = vn(wc*5, wr*5, s + 895); col = bare > .62 || f > .5 ? CHALKY[f > .62 ? 0 : f > .4 ? 1 : 2] : mix(col, CHALKY[1], .4); }
  vor(wc*.9, wr*.9, s + 896); const h = h2(VX, VY, s + 897), r = V1 + (n2 - .5)*.12; if (h < .05 && r < .2) return r > .16 ? F.r[4] : CHALKY[VOX + VOY*.5 < -.05 ? 0 : VOX > .06 ? 2 : 1];      // a molehill of chalk
  const g = h2(X, Y, s + 898), m = vn(wc*.6, wr*.6, s + 899); if (g < .012) return F.r[0]; if (m > .56 && g > .994) return FLOW[Math.floor(h2(X, Y, s + 900)*4)];      // thyme, daisies, cowslips
  return col; }
const CHALKY = R(['#f0ebdc', '#d8d1be', '#aea793']), FLOW = R(['#f6f4ec', '#f0d860', '#b48acc', '#f6f4ec']);

export function cavePaint(I, i, wc, wr, X, Y){ const Q = I.pave, F = Q.F, s = I.seed; let col = F.f(I, F, wc, wr, X, Y, i); const d = di(X, Y);
  if (F.f !== howe){ const w = field(I, Q.wear, wc, wr) + (vn(wc*1.7, wr*1.7, s + 791) - .5)*.8; if (w > .4) col = mix(col, F.d, w + d*.3 > .72 ? .42 : .2); }      // the way worn from door to door
  if (F.f !== ice) col = fallen(I, F, col, wc, wr);
  const e = I.wdist ? field(I, I.wdist, wc, wr) + (vn(wc*2.3, wr*2.3, s + 792) - .5)*.6 : 9; if (e < 1.15){ const k = Math.min(1, Math.round((1.15 - e + d*.25)*5)/5); if (k > 0) col = mix(scale(col, 1 - k*.18), F.w, k*.4); }
  return col; }
/* a pool's bank in the living rock: lit along its worn top, dark and uneven at the water */
export function caveLip(I, t, wc, wr, X, Y){ const F = I.pave.F, q = t + (vn((wc - wr)*2.6, 3, I.seed + 795) - .5)*.5, N = F.r.length - 1; return q < .2 ? F.r[1] : q < .5 ? F.r[N - 2] : q < .8 ? F.r[N - 1] : mix(F.r[N], F.w, .5); }
