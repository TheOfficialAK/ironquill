/* The herds' beasts, drawn from how each is made (iq-m5-463, drawn again): haunch, barrel and chest as rounded masses lit
   from the upper left, a neck and a head of their own, jointed legs, and antlers grown from the brow; each kind its coat,
   its markings and its way of standing; bull, cow and young each their own shape, three coats and builds of each. Edged in
   the beast's own dark, and not at all where the light falls. Facing right (the map flips them). */
import { memo, cv, S as SP } from './realmart.js';

const W = 46, H = 38, AX = 21, AY = 34, hyp = Math.hypot;
/* a coat, lit to dark, and its edge */
const P = {
  rein: ['#a18c7a', '#7d6858', '#5b4a43', '#40353a', '#2e272d'], reinpale: ['#b9a898', '#96836f', '#6f5e54', '#4d4145', '#373037'], reingrey: ['#96908e', '#736c6c', '#544d51', '#3b363e', '#2b2730'],
  cream: ['#fbf6ea', '#e2d8c9', '#bdb0a6', '#938890', '#6d6570'], calf: ['#8f6f56', '#6f523f', '#523c32', '#3a2b2a', '#2a2023'],
  red: ['#c98b5a', '#a26842', '#754731', '#4e3029', '#382324'], redneck: ['#a97650', '#80543a', '#5b3b2e', '#402a28', '#2e1f20'], fawn: ['#d39a68', '#ad7650', '#80543c', '#583a30', '#3e2a28'],
  tan: ['#c4a684', '#9c8064', '#73594a', '#50403c', '#38302f'], white: ['#f6f1e4', '#d8d0c2', '#aea69f', '#837d82', '#625d68'], black: ['#5c5458', '#423b42', '#2f2932', '#211d27', '#19161f'],
  bay: ['#a9683e', '#80482c', '#5a3126', '#3e2322', '#2b191b'], dun: ['#d3b27e', '#ac8a5c', '#7f6448', '#59463a', '#3f322d'], grey: ['#c9c8ca', '#a2a0a8', '#7a7884', '#565563', '#3e3d4b'],
  elk: ['#7d6350', '#5a4539', '#40312d', '#2c2326', '#1f191e'], elkleg: ['#b6a798', '#8e8075', '#695e5a', '#4a4247', '#363036'], elkcalf: ['#b57c52', '#8d5b3d', '#66412f', '#472e28', '#322122'],
  boar: ['#83705f', '#5d4e46', '#403639', '#2b252c', '#1f1a21'], boarpale: ['#a58f78', '#7c6a5b', '#574a47', '#3c3337', '#2a242a'], wolf: ['#b4adab', '#857e81', '#5e585f', '#403b44', '#29252d'], wolfleg: ['#a59a90', '#7b7170', '#59525a', '#403b44', '#29252d'], wolfbrown: ['#ad957c', '#806c5c', '#594b47', '#3b3338', '#272127'], wolfgrey: ['#a7a5ad', '#78767f', '#54525c', '#393843', '#25242d'], wolfpale: ['#f0ebe2', '#c9c3bf', '#969099', '#66616e', '#45404c'], saddle: ['#7d7678', '#59525a', '#3f3942', '#2c2731', '#1f1b24'],
  piglet: ['#cfa06c', '#a87a50', '#7b573e', '#553c33', '#3b2b28'],
};
/* how each is made, in pixels, the beast facing right with its feet at nought: haunch, barrel and chest [x, height, half
   length, half depth]; where the neck leaves the body [x, height, half thickness] and how long it is; the head [length, half
   depth at the brow, at the muzzle]; the hind and fore feet; its pose with the head up, level and down: [neck angle, head
   angle] in turns from straight ahead (up is less than nought) */
const M = {
  reindeer: {hq: [-5, 8.2, 3.3, 3.2], br: [-.5, 7.6, 5, 2.9], ch: [4, 8.7, 3.3, 3.8], nk: [5.6, 9.2, 2.3], nl: 4.6, hd: [5, 1.5, 1.1], hind: -5.6, fore: 4.4, up: [-.95, .1], mid: [-.32, .2], low: [.72, .5], hoof: 2,
    coats: ['rein', 'reingrey', 'reinpale'], neck: 'cream', leg: 'rein', rump: 'cream', young: 'calf', tail: 1},
  deer: {hq: [-4.6, 9.2, 2.9, 2.7], br: [-.4, 9, 4.6, 2.4], ch: [3.8, 9.1, 2.8, 2.9], nk: [5.2, 10.4, 1.6], nl: 5.6, hd: [4.4, 1.3, .8], hind: -5.2, fore: 4, up: [-1.12, .12], mid: [-.62, .16], low: [.8, .55], hoof: 1,
    coats: ['red', 'redneck', 'red'], neck: 'redneck', leg: 'redneck', rump: 'cream', young: 'fawn', tail: 1},
  goat: {hq: [-3.7, 6.7, 2.7, 2.7], br: [-.2, 6.4, 4, 2.9], ch: [3, 6.9, 2.6, 3], nk: [4.2, 8.2, 1.7], nl: 3.2, hd: [3.6, 1.3, .9], hind: -4, fore: 3, up: [-1, .3], mid: [-.55, .3], low: [.75, .5], hoof: 1,
    coats: ['tan', 'white', 'grey'], neck: 'white', leg: 'black', rump: null, half: ['black', 'white', null], young: 'white', tail: 1, shag: .2},
  pony: {hq: [-5, 9.4, 3.5, 3.3], br: [-.3, 9, 5, 3], ch: [4.2, 9.3, 3.1, 3.4], nk: [5.8, 10.8, 2.2], nl: 5, hd: [5.2, 1.6, 1.2], hind: -5.8, fore: 4.6, up: [-.98, .42], mid: [-.5, .5], low: [.78, .6], hoof: 1,
    coats: ['bay', 'dun', 'grey'], neck: null, leg: null, rump: null, young: 'dun', tail: 5, mane: ['black', 'cream', 'black']},
  elk: {hq: [-5.6, 11.6, 3.4, 3.3], br: [-.4, 11.7, 5.6, 3.5], ch: [4.6, 12.4, 3.9, 4.3], nk: [7, 13, 2.4], nl: 3.6, hd: [7, 1.7, 1.7], hind: -6.2, fore: 5.2, up: [-.5, .28], mid: [-.18, .34], low: [.95, .75], hoof: 1,
    coats: ['elk', 'boar', 'elk'], neck: null, leg: 'elkleg', rump: null, young: 'elkcalf', tail: 1, hump: 1},
  boar: {hq: [-3.9, 5.5, 2.7, 2.7], br: [0, 5.9, 4.4, 3.1], ch: [3.5, 6.2, 3.1, 3.6], nk: [5.4, 5.9, 2.7], nl: 1.8, hd: [5.4, 2.1, .9], hind: -4.2, fore: 3.4, up: [-.1, .16], mid: [.1, .22], low: [.55, .5], hoof: 1,
    coats: ['boar', 'boarpale', 'black'], neck: null, leg: 'black', rump: null, young: 'piglet', tail: 3, shag: .26},
  wolf: {hq: [-2.9, 7.9, 2.1, 2], br: [-.2, 8, 3.1, 1.7], ch: [2.3, 8.1, 2.4, 2.7], nk: [3.3, 9.3, 2.3], nl: 2.7, hd: [4.3, 1.8, .7], hind: -3.3, fore: 2.3, up: [-.95, .1], mid: [-.4, .14], low: [.7, .45], hoof: 1,
    coats: ['wolf', 'wolfbrown', 'wolfgrey'], neck: null, leg: 'wolfleg', rump: null, young: 'wolf', tail: 9, shag: .2},
};
/* antlers and horns, from the brow back and up, in strokes: grown full; in velvet they stand at half */
const HORN = {
  reindeer: {m: [[[0, 0], [-1, -2], [-3, -4], [-4, -7], [-3, -10], [-1, -12], [1, -13]], [[-3, -10], [-5, -12]], [[-1, -12], [-2, -14]], [[-4, -6], [-6, -7]], [[-2, -4], [0, -6], [1, -8]], [[1, -1], [3, -2], [4, -4]]], f: [[[0, 0], [-2, -3], [-2, -5], [0, -7]], [[-2, -5], [-4, -6]], [[0, -2], [2, -4]]], c: ['#7a5f48', '#54402f', '#c4a884']},
  deer: {m: [[[0, 0], [-2, -3], [-3, -6], [-3, -9], [-2, -11]], [[0, -1], [2, -2], [3, -4]], [[-2, -4], [0, -6], [1, -7]], [[-3, -7], [-1, -9]], [[-3, -9], [-5, -11]]], c: ['#8a6a4c', '#5e4636', '#d8c29c']},
  elk: {m: [[[0, 0], [-2, -2], [-5, -3], [-8, -5]], [[-3, -3], [-6, -4], [-8, -6]], [[-3, -3], [-3, -7]], [[-5, -4], [-5, -8]], [[-7, -5], [-8, -9]], [[-8, -5], [-11, -7]]], c: ['#a08a6c', '#6e5c48', '#dccaa4']},
  goat: {m: [[[0, 0], [0, -3], [-2, -5], [-5, -6], [-7, -5]]], f: [[[0, 0], [-1, -2], [-3, -4]]], c: ['#6e6058', '#4a4040', '#9a8a7c']},
};
/* what is on the brow in month mo (0 the first of spring): 0 cast, 1 in velvet, 2 full. Reindeer bulls and elk go bare
   through the winter, the cows carry theirs till the calves come; stags cast in spring */
export function hornStage(kind, who, mo){ if (who === 'y' || !HORN[kind] || (who === 'f' && !HORN[kind].f)) return 0; if (kind === 'goat') return 2;
  if (kind === 'reindeer') return who === 'f' ? (mo === 2 || mo === 3 ? 0 : mo === 4 || mo === 5 ? 1 : 2) : mo >= 10 || mo < 1 ? 0 : mo < 4 ? 1 : 2;
  if (kind === 'deer') return mo === 1 ? 0 : mo === 2 || mo === 3 ? 1 : 2; return mo >= 10 || mo < 2 ? 0 : mo < 4 ? 1 : 2; }
/* the poses: neck and head, how high it stands, its feet [hind near, hind far, fore near, fore far] as [ahead, lifted] */
const N0 = [0, 0], POSE = {
  look: {n: 'up', f: [[-.6, 0], [1.2, 0], [-.3, 0], [.9, 0]]}, graze: {n: 'low', f: [[-.9, 0], [1, 0], [1.6, 0], [-.6, 0]]}, scrape: {n: 'low', f: [[-.6, 0], [1.4, 0], [2.6, 1.6], [-.4, 0]], dip: 1},
  walk1: {n: 'mid', f: [[2, 0], [-1.8, .4], [-1.8, 0], [2, .6]]}, walk2: {n: 'mid', f: [[-1.6, .3], [1.6, 0], [1.8, .5], [-1.4, 0]]}, turn: {n: 'up', sq: .6, f: [[-.8, 0], [1.4, 0], [-.6, 0], [1.4, 0]]}, turnlow: {n: 'low', sq: .66, f: [[-.8, 0], [1.4, 0], [1.2, 0], [-.4, 0]]}, creep: {n: 'mid', h: -1.7, f: [[1.4, 0], [-1.4, 0], [1.8, 0], [-1.2, 0]]}, back: {n: 'back', f: [[-.6, 0], [1, 0], [0, 0], [1.2, 0]]},
  run1: {n: 'run', h: 1, f: [[-4.6, .6], [-3.6, 1.6], [4.6, 1.2], [5.6, 2]]}, run2: {n: 'run', h: .4, f: [[3.4, 0], [2.2, .4], [-2.6, .4], [-3.6, 1]]}, lie: {n: 'mid', lie: 1, f: [N0, N0, N0, N0]}, down: {n: 'flat', lie: 1, f: [N0, N0, N0, N0]},
};
export const POSES = Object.keys(POSE);
const noise = (x, y, s) => { let h = Math.imul(x*7 + s, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const rgb = h => parseInt(h.slice(1), 16);

/* one turned partly to us: the same beast with its length drawn in */
const turned = (K, q) => ({...K, hq: [K.hq[0]*q, K.hq[1] + .3, K.hq[2], K.hq[3]*1.04], br: [K.br[0]*q, K.br[1], K.br[2]*(q + .1), K.br[3]], ch: [K.ch[0]*q, K.ch[1] - .3, K.ch[2], K.ch[3]*1.04], nk: [K.nk[0]*q + .5, K.nk[1] - .3, K.nk[2]], hd: [K.hd[0]*(q + .16), K.hd[1]*1.08, K.hd[2]*1.15], hind: K.hind*q, fore: K.fore*q});

/* kind, who ('m', 'f', 'y'), coat 0 to 2, a pose's name, what is on the brow */
/* beside the map's trees and people: a stag is no taller than a small tree */
const SIZE = {reindeer: .9, elk: .9, deer: .7, pony: .84, goat: .86, boar: .84, wolf: 1.06};
export function beastArt(kind, who, coat, pose, horn){ return memo(`~h${kind}${who}${coat}${pose}${horn}`, () => {
  const Q = POSE[pose], K = Q.sq ? turned(M[kind], Q.sq) : M[kind], y = who === 'y', S0 = (SIZE[kind] || 1)*(y ? .64 : who === 'm' ? 1.08 : .98) + (coat - 1)*.035, legK = y ? .8 : 1, px = new Int32Array(W*H).fill(-1), thin = new Uint8Array(W*H), edge = new Int32Array(W*H).fill(-1), top = new Int32Array(W*H).fill(-1), zz = new Float32Array(W*H);
  const at = (x, h) => (AY - Math.round(h))*W + AX + Math.round(x), put = (x, h, c, t = 1) => { const i = at(x, h); if (i >= 0 && i < W*H){ px[i] = c; thin[i] = t; zz[i] = 99; } };
  const main = P[y ? K.young : K.coats[coat]], neckP = y || !K.neck ? main : kind === 'reindeer' && who === 'f' && coat === 1 ? P.white : kind === 'goat' ? P[K.half[coat] === 'white' ? 'white' : K.half[coat] === 'black' ? 'black' : 'grey'] : P[K.neck], legP = y || !K.leg ? main : P[K.leg === 'black' && kind === 'goat' && coat === 1 ? 'white' : K.leg], shag = K.shag || .1;
  const lift = (Q.h || 0), drop = Q.lie ? null : (1 - legK)*0, hh = (h, ry) => Q.lie ? ry*S0*.9 + .2 : h*S0*legK + (y ? .9 : 0) + lift;
  /* a rounded mass: each pixel takes the light by how it turns; the masses of one part run into one another */
  const mass = (cx, ch, rx, ry, ramp, base) => { for (let j = Math.floor(ch - ry - 1); j <= ch + ry + 1; j++) for (let i = Math.floor(cx - rx - 1); i <= cx + rx + 1; i++){ const u = (i - cx)/rx, v = (j - ch)/ry, q = u*u + v*v; if (q > 1.06) continue; const k = at(i, j), z = base + Math.sqrt(Math.max(0, 1.06 - q))*Math.min(rx, ry); if (k < 0 || k >= W*H || z <= zz[k] && !thin[k]) continue;
      const l0 = v*.74 - u*.26 + Math.sqrt(Math.max(0, 1.06 - q))*.3, l = l0 + (noise(i, j, coat*9 + 3) - .5)*shag*2, C = typeof ramp === 'function' ? ramp(i, j, u, v) : ramp, t = l > .62 ? 0 : l > .1 ? 1 : l > -.46 ? 2 : 3; px[k] = rgb(C[t]); thin[k] = 0; edge[k] = rgb(C[l0 > .5 ? 3 : 4]); top[k] = (rgb(C[0]) & 255) > 190 ? rgb(C[2]) : -1; zz[k] = z; } };
  const line = (pts, c, w = 1, tip) => { for (let n = 1; n < pts.length; n++){ const [x0, h0] = pts[n - 1], [x1, h1] = pts[n], L = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(h1 - h0)))); for (let k = 0; k <= L; k++){ const x = x0 + (x1 - x0)*k/L, h = h0 + (h1 - h0)*k/L; put(x, h, tip && n === pts.length - 1 && k === L ? tip : c); if (w > 1) put(x + 1, h, c); } } };
  /* legs: thigh, hock or knee, cannon and hoof; the far pair darker and set back */
  const leg = (n, far) => { const hind = n < 2, [dx, up] = Q.f[n], hip = (hind ? K.hind : K.fore)*S0 + (far ? 1.2 : 0), b = hind ? K.hq : K.ch, top = hh(b[1], b[3]*S0) - b[3]*S0*.45, fx = hip + dx*S0, foot = up + (lift > .5 ? lift : 0), mid = foot + (top - foot)*.48, bend = hind ? -1.1 : up > .8 ? 1.5 : .35, C = far ? [legP[3], legP[3]] : [legP[2], legP[hind ? 2 : 1]];
    const mx = (hip + fx)/2 + bend*S0; line([[hip, top], [mx, mid]], rgb(C[1]), far || y ? 1 : 2); line([[mx, mid], [fx, foot + 1]], rgb(C[0])); if (kind === 'reindeer' && !y && !far) put(fx, foot + 1, rgb(P.cream[2])); put(fx, foot, rgb(kind === 'wolf' ? legP[3] : '#241d22')); if (kind === 'wolf' && !far) put(fx + 1, foot, rgb(legP[2])); if (K.hoof > 1 && !y || kind === 'pony') put(fx + 1, foot, rgb('#352b2e')); };
  if (!Q.lie){ leg(1, true); leg(3, true); }
  /* the tail behind */
  const hq = [K.hq[0]*S0, hh(K.hq[1], K.hq[3]), K.hq[2]*S0, K.hq[3]*S0];
  if (kind === 'pony'){ const T = P[K.mane[coat]], fly = pose === 'run1' || pose === 'run2'; for (let k = 0; k < (y ? 3 : 7); k++){ const x = hq[0] - hq[2] - (fly ? k*.9 : .4 + Math.sin(k*.6)*.7), h = hq[1] + hq[3]*.5 - (fly ? k*.35 : k); put(x, h, rgb(T[k < 2 ? 1 : 2])); put(x - 1, h - (fly ? 1 : 0), rgb(T[k < 3 ? 2 : 3])); } }
  else if (kind === 'wolf'){ const fly = pose === 'run1' || pose === 'run2', tx = hq[0] - 1.6, th = hh(K.hq[1], K.hq[3]) + .6; for (let k = 0; k < 4; k++) mass(tx - (fly ? k*1.5 : .5 + k*.55), th - (fly ? k*.35 : k*1.25), k === 1 || k === 2 ? 1.35 : 1.05, k === 1 || k === 2 ? 1.35 : 1.1, k > 2 ? P.saddle : main, .2); }
  else if (kind === 'boar' && !y){ line([[hq[0] - hq[2], hq[1] + 1], [hq[0] - hq[2] - 1, hq[1] - 1]], rgb(main[3])); }
  /* the body: darker along the spine and pale beneath, as beasts are */
  const back = (i, j, u, v) => { if (kind === 'wolf') return v > .12 + noise(i, 1, coat)*.35 && coat < 3 ? P.saddle : v < -.62 ? P.wolfpale : main; if (y && kind === 'boar') return ((j + 20) % 2) ? P.piglet : P.bay; if (kind === 'goat' && K.half[coat]) return P[i > -1 + ((j & 1) ? 1 : 0) - coat ? (coat === 0 ? 'black' : 'white') : (coat === 0 ? 'white' : 'black')]; return main; };
  const br = [K.br[0]*S0, hh(K.br[1], K.br[3]), K.br[2]*S0, K.br[3]*S0], ch = [K.ch[0]*S0, hh(K.ch[1], K.ch[3]), K.ch[2]*S0, K.ch[3]*S0];
  mass(...br, back, 0); mass(...hq, K.rump ? (i, j, u, v) => u < -.45 && v < .55 && v > -.7 ? P[K.rump] : main : back, .4); mass(...ch, kind === 'reindeer' && !y ? (i, j, u, v) => u + v*-.5 > .35 ? neckP : main : back, .3);
  if (kind === 'reindeer' && !y) for (let i = -3; i <= 2; i++){ const k = at(i*S0, br[1] - br[3]*.55); if (px[k] >= 0 && !thin[k]) px[k] = rgb(main[1]); }      // the pale stripe low along the flank
  if (y && kind === 'deer') for (let n = 0; n < 6; n++){ const k = at(-4 + n*1.4, br[1] + (n % 2 ? 1 : 0)); if (px[k] >= 0 && !thin[k]) px[k] = rgb('#f2dcb4'); }
  if (coat === 2 && kind === 'pony' && !y) for (let i = -5; i < 5; i += 2) for (let j = 0; j < 2; j++){ const k = at(i + j, br[1] + j*2 - 1); if (px[k] >= 0 && !thin[k]) px[k] = rgb(P.grey[0]); }
  if (kind === 'elk' && !y) mass(ch[0] - .6, ch[1] + ch[3]*.62, 3*S0, 2.2, main, 1);
  /* near legs, let into the masses */
  if (!Q.lie){ leg(0, false); leg(2, false); for (const [m, n] of [[hq, 0], [ch, 2]]) for (let k = 0; k < 2; k++){ const i = at((n ? K.fore : K.hind)*S0 + k, m[1] - m[3]*.3); if (i > 0 && thin[i]){ px[i] = rgb(main[n ? 1 : 2]); thin[i] = 0; } } }
  else if (pose === 'down') for (const [x, dx, dy, C] of [[hq[0] - 1, -2, 2, 3], [ch[0], 1, 2, 3], [hq[0] + 1.4, -1, 3, 2], [ch[0] + 2, 3, 3, 2]]){ line([[x, 1], [x + dx, 1 - dy]], rgb(legP[C])); put(x + dx + 1, 1 - dy, rgb('#241d22')); }      // on its side, its legs out stiff
  else { line([[ch[0] - 1, 0], [ch[0] + ch[2] + 2, 0]], rgb(legP[2])); put(ch[0] + ch[2] + 3, 0, rgb('#241d22')); line([[hq[0] + 1, 0], [hq[0] + hq[2] + 2, 0]], rgb(legP[2])); put(hq[0] + hq[2] + 3, 0, rgb('#241d22')); }
  if (K.tail === 1 && kind !== 'pony'){ const tx = hq[0] - hq[2], th = hq[1] + hq[3]*.35; put(tx - .3, th + 1, rgb(kind === 'goat' ? main[1] : P[y ? 'tan' : 'cream'][0]), 0); if (!y) put(tx - .3, th, rgb(P.cream[kind === 'goat' ? 2 : 1]), 0); }
  /* neck and head */
  const [nA, hA] = Q.n === 'back' ? [K.up[0] - .55, Math.PI - .25] : Q.n === 'flat' ? [.16, .02] : Q.n === 'run' ? [K.mid[0] - .06, K.mid[1] - .04] : K[Q.n] , nx = K.nk[0]*S0, nh = hh(K.nk[1], K.ch[3]*1.5) + (Q.n === 'flat' ? -hh(K.nk[1], K.ch[3]*1.5) + 3.4*S0 : Q.lie ? 1 : 0) - (Q.dip || 0), nr = K.nk[2]*S0, nl = K.nl*S0*(y ? .82 : 1)*(Q.n === 'low' ? 1.12 : 1);
  let bx = nx + Math.cos(nA)*nl, bh = nh - Math.sin(nA)*nl; const hl = K.hd[0]*S0*(y ? 1.12 : 1); if (Q.n === 'low'){ const m = bh - Math.sin(hA)*hl - .9; bh -= m; const e = (nh - bh)/(Math.sin(nA)*nl); bx = nx + Math.cos(nA)*nl*Math.min(1.3, Math.max(.7, e)); }
  const steps = Math.ceil(hyp(bx - nx, bh - nh)) + 1; for (let k = 0; k <= steps; k++){ const q = k/steps, r = nr*(1 - q*.36); mass(nx + (bx - nx)*q, nh + (bh - nh)*q, r, r, neckP, .8 + q*.6); }
  if (kind === 'reindeer' && !y && Q.n !== 'low') for (let k = 0; k < 3; k++) mass(nx + .6 - k*.2 + (bx - nx)*.3, nh - 1.6 - k*.8, 1.6, 1.4, neckP, 1);      // the ruff hanging under the throat
  if (kind === 'elk' && who === 'm') mass(nx + (bx - nx)*.7, nh + (bh - nh)*.7 - 3, 1, 1.5, main, 1);
  const cA = Math.cos(hA), sA = Math.sin(hA), headP = kind === 'reindeer' && !y ? P.rein : kind === 'goat' ? neckP : main, hs = Math.ceil(hl)*2; for (let k = 0; k <= hs; k++){ const q = k/hs, r = Math.max(.62, (K.hd[1] + (K.hd[2] - K.hd[1])*q)*S0*(y ? 1.1 : 1)); mass(bx + cA*hl*q, bh - sA*hl*q - (kind === 'elk' && q > .7 ? .5 : 0), r, r, kind === 'wolf' && q > .45 ? P.wolfpale : q > .78 && (kind === 'reindeer' || kind === 'elk' || kind === 'boar') ? P[kind === 'boar' ? 'tan' : kind === 'elk' ? 'elkleg' : 'cream'] : headP, 3); }
  const mz = [bx + cA*(hl + .5), bh - sA*(hl + .5)], on = (a, b) => [bx + cA*a + sA*b*-1*0 + (hA > 2 ? 0 : sA*b), bh - sA*a + b*Math.abs(cA)];
  /* the edge: its own dark, lighter above, none where the light falls full */
  const E = []; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++){ const k = j*W + i; if (px[k] >= 0 && !thin[k]) continue; const up = px[k + W] >= 0 && !thin[k + W], dn = px[k - W] >= 0 && !thin[k - W], lf = px[k + 1] >= 0 && !thin[k + 1], rt = px[k - 1] >= 0 && !thin[k - 1]; if (!(up || dn || lf || rt) || px[k] >= 0 && !dn) continue; const s = dn ? k - W : rt ? k - 1 : lf ? k + 1 : k + W, c = up && !dn ? top[s === k + W ? s : k + W] : edge[s]; if (c < 0) continue; E.push([k, c]); }
  for (const [k, c] of E) if (px[k] < 0 || !thin[k]) px[k] = c; else px[k] = c;
  put(...mz, rgb('#1d171c')); { const e = on(hl*.32, .5); put(e[0], e[1], rgb('#140f14')); }
  /* mane, ears, bristles, beard */
  const bk = hA > 2 ? 1 : -1; if (kind === 'pony'){ const T = P[K.mane[coat]]; for (let k = 0; k <= steps + 1; k++){ const q = k/(steps + 1), r = nr*(1 - q*.36), ox = -Math.sin(-nA)*r, oh = Math.cos(nA)*r, x = nx + (bx - nx)*q + ox*(Q.n === 'low' ? -1 : 1), h = nh + (bh - nh)*q + oh; put(x, h, rgb(T[1]), 0); put(x + (Q.n === 'low' ? 0 : .8), h - 1, rgb(T[2]), 0); if (k & 1) put(x + 1, h - 2, rgb(T[2]), 0); } put(bx + cA*1.5, bh - sA*1.5 + 1.4, rgb(T[1])); }
  if (kind === 'boar' && !y) for (let i = -4; i < 8; i++){ for (let j = 20; j > 2; j--){ const k = at(i, j); if (px[k] >= 0){ if (i & 1) put(i - .4, j + 1, rgb(main[2])); break; } } }
  { const [ex, eh] = [bx + bk*.8, bh + K.hd[1]*S0]; if (kind === 'wolf'){ put(ex, eh, rgb(main[2])); put(ex, eh + 1, rgb(main[3])); put(ex - bk*1.6, eh, rgb(main[1])); put(ex - bk*1.6, eh + 1, rgb(main[3])); } else put(ex, eh, rgb(headP[2])); if (kind !== 'wolf') put(ex + bk, eh + (kind === 'deer' || kind === 'pony' || kind === 'elk' ? 1 : 0), rgb(headP[1])); if (kind === 'elk') put(ex + bk*2, eh + 1, rgb(headP[2])); if (kind === 'pony') put(ex, eh + 1, rgb(headP[1])); }
  if (kind === 'goat' && !y) line([[mz[0] - 1, mz[1] - 1], [mz[0] - 1.6, mz[1] - (who === 'm' ? 3 : 2)]], rgb(P.white[1])); if (kind === 'boar' && who === 'm'){ put(mz[0] - 1, mz[1] + 1, rgb('#fbf4e0')); put(mz[0] - 1, mz[1] + 2, rgb('#fbf4e0')); }
  /* antlers and horns, turning with the head: the far one darker, a little ahead */
  if (horn && !y && (HORN[kind] || {})[who]){ const D = HORN[kind], L = D[who === 'm' ? 'm' : 'f'], g = horn === 1 ? .5 : who === 'm' ? [.72, .84, .92][coat] : .9, t = Q.n === 'flat' ? -.9 : Q.n === 'low' ? -.22 : hA > 2 ? 0 : (hA - .15)*.75, c = Math.cos(t), s = Math.sin(t), rx = bx + cA*.6, rh = bh + K.hd[1]*S0*.7, map = (o, l) => l.map(([a, b]) => { a = a*g*(hA > 2 ? -1 : 1) + o; b *= g; return [rx + a*c - b*s, rh - (a*s + b*c)]; });
    const big = kind === 'reindeer' || kind === 'deer' || kind === 'elk', soft = horn === 1; for (const far of hA > 2 || Q.n === 'flat' ? [false] : [true, false]) for (const l of (soft ? L.slice(0, 2) : far ? L.slice(0, kind === 'elk' ? 4 : 1) : Q.n === 'low' || hA > 2 || Q.n === 'flat' ? L.filter((q, i) => !i || q[0][1] < -3) : L)) line(map(far ? (kind === 'elk' ? 3 : 2.6) : 0, far && kind === 'elk' ? l.map(([a, b]) => [-a*.8, b]) : l), rgb(D.c[soft ? 1 : far ? 1 : 0]), 1, big && !far && !soft ? rgb(D.c[2]) : 0); }
  const cn = cv(W, H), g = cn.getContext('2d'), im = g.createImageData(W, H), d = im.data; for (let i = 0; i < W*H; i++) if (px[i] >= 0){ d[i*4] = px[i] >> 16; d[i*4 + 1] = px[i] >> 8 & 255; d[i*4 + 2] = px[i] & 255; d[i*4 + 3] = 255; } g.putImageData(im, 0, 0);
  const sp = SP(cn, AX, AY); sp.nose = [mz[0], mz[1]]; return sp; }); }
