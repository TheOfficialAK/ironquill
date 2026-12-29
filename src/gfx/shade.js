/* Depth everywhere (30 Oct, the user: "the guild quarter looks very painted on and no sense of depth to the assets ...
   this should be done for all assets across all surfaces"). One sun and one way of laying shadow for every surface:
   - SUN: the sun stands high to the upper left (as the 3D props' and the buildings' own light): a point h pixels up casts
     its shadow SUN.x tiles further along x and SUN.y along y, so a thing's shadow falls to the lower right on screen;
   - a soft shadow: the sun's shadow (umbra) and the contact shadow (ambient occlusion, darkest where a thing meets the
     ground, fading a few pixels out) worked out as alpha fields, blurred, and laid in one cool dark colour;
   - SHADE.on: the switch (false brings back the old hard and dithered shadows; set it before the first paint, or reload).
   Pure helpers: nothing here touches the page until it is called, so the node tools can import the modules that use it.
   Cosmetic only. */
export const SHADE = {on: true, sun: .5, ao: .55, foot: 1.7, rgb: [20, 16, 34]};      // (458, the user: "some shadows on all the assets as they look shadowless": the sun's shade a step deeper, and foot: the contact shade drawn that much fuller, so its soft edge shows round the feet)
export const SUN = {x: 1/24, y: .3/24};
/* the screen offset (px) of the shadow of a point z pixels up: SUN in tiles, turned to the iso screen */
export const sunPx = z => [(SUN.x - SUN.y)*16*z, (SUN.x + SUN.y)*8*z];
/* blur an alpha field (Float32Array, w x h) in place: n passes of a box blur of radius r along x and then y */
export function blurA(a, w, h, r, n){ if (r <= 0) return a; const t = new Float32Array(Math.max(w, h)), k = 1/(2*r + 1);
  for (let p = 0; p < (n || 2); p++){
    for (let y = 0; y < h; y++){ const o = y*w; let s = 0; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))];
      for (let x = 0; x < w; x++){ t[x] = s*k; s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } for (let x = 0; x < w; x++) a[o + x] = t[x]; }
    for (let x = 0; x < w; x++){ let s = 0; for (let y = -r; y <= r; y++) s += a[Math.min(h - 1, Math.max(0, y))*w + x];
      for (let y = 0; y < h; y++){ t[y] = s*k; s += a[Math.min(h - 1, y + r + 1)*w + x] - a[Math.max(0, y - r)*w + x]; } for (let y = 0; y < h; y++) a[y*w + x] = t[y]; } }
  return a; }
/* sun (umbra) and ao (contact) fields, w x h, into one canvas of the shadow colour; null when nothing shows */
export function shadeImage(sun, ao, w, h, ks, ka){ ks = ks == null ? SHADE.sun : ks; ka = ka == null ? SHADE.ao : ka;
  if (typeof ImageData === 'undefined') return null;
  const im = new ImageData(w, h), u = im.data, [R, G, B] = SHADE.rgb; let any = false;
  for (let i = 0; i < w*h; i++){ const s = sun ? Math.min(1, sun[i]) : 0, o = ao ? Math.min(1, ao[i]*SHADE.foot) : 0, A = 1 - (1 - s*ks)*(1 - o*ka); if (A < .01) continue;
    const j = i*4; u[j] = R; u[j + 1] = G; u[j + 2] = B; u[j + 3] = Math.round(A*255); any = true; }
  return any ? im : null; }
/* the same as a canvas (for its callers that draw on it later) */
export function shadeCanvas(sun, ao, w, h, ks, ka){
  if (typeof document === 'undefined') return null; const im = shadeImage(sun, ao, w, h, ks, ka); if (!im) return null;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').putImageData(im, 0, 0); return cv; }
/* fill a convex polygon (pts in field pixels) into an alpha field with value v (max with what is there) */
export function fillPoly(a, w, h, pts, v){ let y0 = 1e9, y1 = -1e9; for (const p of pts){ if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const n = pts.length;
  for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(h - 1, Math.ceil(y1)); y++){ const ys = y + .5; let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++){ const p = pts[i], q = pts[(i + 1) % n]; if ((p[1] <= ys && q[1] > ys) || (q[1] <= ys && p[1] > ys)){ const x = p[0] + (ys - p[1])*(q[0] - p[0])/(q[1] - p[1]); if (x < lo) lo = x; if (x > hi) hi = x; } }
    if (lo > hi) continue; const o = y*w;
    for (let x = Math.max(0, Math.round(lo)); x < Math.min(w, Math.round(hi)); x++) if (a[o + x] < v) a[o + x] = v; } }
/* the convex hull of points [[x, y], ...] (monotone chain) */
export function hull(P){ const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0])*(b[1] - o[1]) - (a[1] - o[1])*(b[0] - o[0]), lo = [], up = [];
  for (const q of p){ while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--){ const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  up.pop(); lo.pop(); return lo.concat(up); }
/* a soft contact shadow under a person or an animal: an ellipse rx x ry (px), darkest at its middle; cached by size */
const BLOBS = new Map();
export function contactBlob(rx, ry, k){ const key = rx + ',' + ry + ',' + k; let c = BLOBS.get(key); if (c !== undefined) return c;
  if (typeof document === 'undefined') return null;
  const P = 2, w = Math.ceil(rx*2 + P*2), h = Math.ceil(ry*2 + P*2), a = new Float32Array(w*h), cx = w/2, cy = h/2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ const dx = (x + .5 - cx)/rx, dy = (y + .5 - cy)/ry, d = dx*dx + dy*dy; if (d < 1) a[y*w + x] = Math.pow(1 - d, .8); }
  c = shadeCanvas(null, a, w, h, 0, k); BLOBS.set(key, c); return c; }
/* what kind of thing a sprite is to the deeper look (src/gfx/depth.js lit): weapons and effects drawn as they are,
   figures, props, walls and stone floors; and what shadow its lit copy carries (iq-m5-216, no flat sprite on any
   surface): a sprite of the props' names stands on its own contact shadow (darkest where it meets the ground) from
   6 px tall, and casts the sun's shadow too from 14 px. Pure, so the policing reads the very rule the renderer keeps
   (tools/police/flat216.mjs) */
export const DEPTH_KINDS = {
  WEAPON: /^(hw_(knight|ranger|mage|cleric)_|mw_|slash|arrow|fireball|heal|mote|spark|burst)/,
  FIGURE: /^(hb_|hh_|ha_|ho_|hgl_|hbt_|mb_|mh_|mx_|mq_|mc_|ms_|a_|npc_|np_|knight|ranger|mage|cleric|skel|gravecaller|sentinel|warden)/,
  CASTS: /^(hb_|mb_|mq_|mc_|ms_|a_|npc_|np_|knight|ranger|mage|cleric|skel|gravecaller|sentinel|warden|pillar|ipillar|statue|barrel|crate|chest|boulder|pedestal|brazier|f_|ichest|icrate|itomb|irack|istand|iforge|ianvil|itable|ishelf)/,
  PROP: /^(f_|ichest|icrate|itomb|irack|itable|istand|idoor|ishelf|iforge|ianvil|ipillar|pillar|statue|barrel|crate|chest|boulder|pedestal|bones|brazier|campfire|rack|portcullis|candles)/,      // (candles: a cluster on the floor stands on its contact shadow, iq-m5-216)
  WALL: /^(iw_|iws_|hw_\d|hws_|hwr_|hwsr_|face)/,
  STONE: /^(floor\d|if_|hf_|cf_)/};
export const depthKind = n => { const K = DEPTH_KINDS; return K.WEAPON.test(n) ? null : K.FIGURE.test(n) ? 'fig' : K.PROP.test(n) ? 'prop' : K.WALL.test(n) ? 'wall' : K.STONE.test(n) ? 'stone' : null; };
/* the shadows a sprite's lit copy carries, by its name and height (as depth.js builds them): {contact, sun} */
export const spriteShadows = (n, h) => ({contact: SHADE.on && depthKind(n) === 'prop' && h >= 6, sun: SHADE.on && DEPTH_KINDS.CASTS.test(n) && h >= 14});
