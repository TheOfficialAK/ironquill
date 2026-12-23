/* MIST THAT LIES IN BANKS (iq-m5-424; the user, 23 Dec: "btw the mist looks bad"). It was one small blurred picture, 160 by 64,
   laid edge to edge over the whole view, so a phone showed the same smudge in some thirty rows. Now it is many separate banks: a
   few hand-shaped forms (domed tops catching the light, a ragged foot, their thickness in plain steps as the game's other
   art), each bank with its own place, form, height and slow swell from its own spot on the land, so nothing ever comes round
   again; thick in some places and missing in others; long banks and thin wisps drifting at two paces. A bank thins as a whole
   (by where it lies and who stands near), so it never has a cut edge. Laid straight from kept pictures: no canvas is painted a
   frame. View only: its own numbers, never the sim's. */
export const MIST = {forms: 6, ease: .7, wide: 330, tall: 106,
  layers: [{w: 150, h: 58, big: 1, fill: .8, v: 2.6, a: 1}, {w: 150, h: 70, big: 0, fill: .5, v: 6.2, a: .8}]};      // (a bank to a plot of the land w by h at most; v: its pace in the wind, px a second)
const hash = (a, b, c) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); h = Math.imul(h ^ (h >>> 16), 668265263); return ((h ^ (h >>> 15)) >>> 0)/4294967296; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, p = u*u*(3 - 2*u), q = v*v*(3 - 2*v); return (hash(i, j, s)*(1 - p) + hash(i + 1, j, s)*p)*(1 - q) + (hash(i, j + 1, s)*(1 - p) + hash(i + 1, j + 1, s)*p)*q; };
/* one form: a broad low sheet, thickest along a wandering line, billowing on top and frayed at its ends and foot, its
   thickness in six quiet steps, its crests a little lighter than its foot */
const STEP = [[.07, .09], [.16, .18], [.27, .28], [.39, .38], [.52, .47], [.66, .55]];
export function mistForm(n, big){ const w = big ? 230 + Math.floor(hash(n, 1, 3)*90) : 120 + Math.floor(hash(n, 1, 5)*60), h = big ? 78 + Math.floor(hash(n, 2, 3)*26) : 30 + Math.floor(hash(n, 2, 5)*12), z = n*17 + (big ? 5 : 0), q = big ? 1 : .55, A = new Float32Array(w*h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const t = (x + .5)/w, u = (y + .5)/h, line = .56 + (noise(t*3.2, 0, z) - .5)*.34, end = Math.pow(Math.sin(Math.PI*t), .8), thick = (.13 + .3*noise(t*4.6 + 9, 0, z + 1))*(.25 + .75*end), d = Math.abs(u - line)/thick;
    const wx = x + (noise(x/(30*q), y/(13*q), z + 2) - .5)*34*q, wy = y + (noise(x/(34*q), y/(14*q), z + 3) - .5)*17*q, f = noise(wx/(38*q), wy/(11*q), z + 4)*.6 + noise(wx/(15*q), wy/(5*q), z + 5)*.28 + noise(wx/(6*q), wy/(2.6*q), z + 6)*.12;
    const rim = Math.min(1, Math.min(t, 1 - t)*6)*Math.min(1, Math.min(u, 1 - u)*7); A[y*w + x] = Math.max(0, Math.exp(-d*d*.7)*(.12 + 1.45*f)*end - .1)*rim; }
  const at = (x, y) => y < 0 || y >= h ? 0 : A[y*w + x], D = new Uint8ClampedArray(w*h*4);
  return {w, h, paint(c){ for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const v = at(x, y); let a = 0; for (const [t, k] of STEP) if (v > t) a = k; const i = (y*w + x)*4; if (!a) continue;
      const s = v - at(x, y - 4), T = c[s > .1 ? 0 : s < -.12 ? 2 : 1]; D[i] = T[0]; D[i + 1] = T[1]; D[i + 2] = T[2]; D[i + 3] = Math.round(a*255); } return D; }}; }
/* the forms in one mist's three tones [lit, body, foot], painted once and kept */
const KEPT = new Map();
function forms(tones){ const key = String(tones); let L = KEPT.get(key); if (L) return L; L = [[], []];
  for (const big of [0, 1]) for (let n = 0; n < MIST.forms; n++){ const f = mistForm(n + 1, big), c = document.createElement('canvas'); c.width = f.w; c.height = f.h; const g = c.getContext('2d'), im = g.createImageData(f.w, f.h); im.data.set(f.paint(tones)); g.putImageData(im, 0, 0); L[big].push(c); }      /* (drawlint: painted once a mist and kept in KEPT) */
  KEPT.set(key, L); return L; }
/* the kept pictures let go, painted again when next asked for (tools/police/mist424.mjs starts from none) */
export const clearMist = () => KEPT.clear();
/* the mist over a view of W by H whose land's own corner lies at (ox, oy). K: what is kept from frame to frame; seed: the
   place's own; far(x, y, rx, ry): how much of a bank there shows, 0 to 1; wind: how far it has carried them, [x, y] a pace of 1 */
export function drawMist(g, K, W, H, ox, oy, now, {tones, a, seed, far, wind}){
  if (!(a > .004)) return 0; const S = forms(tones), was = K.k || new Map(), next = K.k = new Map(), dt = K.t == null ? 9 : Math.max(0, now - K.t), s = 1 - Math.exp(-Math.min(.25, dt)/MIST.ease); K.t = now; let n = 0;
  const a0 = g.globalAlpha, sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true;      // (its slow drift by fractions of a pixel: nothing steps or pops)
  MIST.layers.forEach((L, li) => { const X = ox + wind[0]*L.v, Y = oy + wind[1]*L.v, i0 = Math.floor((-MIST.wide - X)/L.w) - 1, i1 = Math.ceil((W - X)/L.w), j0 = Math.floor((-MIST.tall - Y)/L.h) - 2, j1 = Math.ceil((H - Y)/L.h), z = seed*2 + li;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){
      const p = noise(i*L.w/330 + 7, j*L.h/170, z + 11), h0 = hash(i, j, z); if (h0 > L.fill*(.12 + 1.5*p*p)) continue;      // (thick here, thin there, none in between)
      const T = S[L.big][Math.floor(hash(i, j, z + 501)*MIST.forms)], x = X + (i + hash(i, j, z + 502)*.95)*L.w, y = Y + (j + hash(i, j, z + 503)*1.1)*L.h; if (x > W || y > H || x + T.width < 0 || y + T.height < 0) continue;
      const key = li + ',' + i + ',' + j, to = far(x + T.width/2, y + T.height*.6, T.width*.42, T.height*.4), old = was.get(key), edge = K.sx !== ox || K.sy !== oy || dt > 1 || x < 2 || y < 2 || x + T.width > W - 2 || y + T.height > H - 2, v = old == null ? edge ? to : 0 : old + (to - old)*s; next.set(key, v);
      const q = a*L.a*v*(.62 + .38*hash(i, j, z + 504))*(.84 + .16*Math.sin(now*(.22 + .2*h0) + h0*40)); if (q < .012) continue;
      g.globalAlpha = a0*Math.min(1, q); g.drawImage(T, x, y); n++; } });
  K.sx = ox; K.sy = oy; g.globalAlpha = a0; g.imageSmoothingEnabled = sm; return n; }
