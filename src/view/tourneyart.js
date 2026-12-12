/* The Guild Tourney's pictures (iq-m5-403; the user, 12 Dec: "need artwork on the UI how we send our heroes"):
   - tiltyardArt: Highmoor's tiltyard under the hill, painted for THE GUILD TOURNEY's head: the castle on its rise, the
     stands with their crowd, the field's banners on their poles, the tilt rail down the lists. Its state follows the
     season: quiet lists between tourneys, the crowd gathering once the heralds cry it, the guild's four riding down the
     road with lances and pennants in the guild's colours when they set off, and the champion's banner raised over the
     lists (with the crowd's ribbons) when the «G» win.
   - fourCards: the four who would ride (or ride), each a framed bust with name, calling, level and tourney record.
   - bracketArt: the eight guilds' shields in their seeded order, the bouts joined toward the cup, the winners' lines in
     gold and the «G»'s own path picked out.
   Every edge in the land is broken by noise and dithered into the next (the user, 11 Dec: "there should never be any
   environmental asset that is straight cut"); people, horses and banners are drawn whole over several cells, never one.
   Each picture is painted once into a small canvas and kept (a handful at most). View only. */
import { rng, hashSeed } from '../sim/rng.js';
import { heroPortrait, PORTRAIT_W, PORTRAIT_H } from './portrait.js';
import { text, textWidth } from '../gfx/font.js';

const CACHE = new Map(), CAP = 12;
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
const keep = (key, make) => { let c = CACHE.get(key); if (c) return c; c = make(); CACHE.set(key, c); if (CACHE.size > CAP) CACHE.delete(CACHE.keys().next().value); return c; };
const rgb = h => { h = String(h || '#888').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
const shade = (a, k) => k < 0 ? mix(a, [10, 8, 18], -k) : mix(a, [255, 246, 220], k);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5)/16);

/* a little painter over an RGBA buffer: set, blend, dithered blend (so one colour gives way to the next in a soft scatter
   of pixels, never a ruled line) */
function painter(W, H){ const d = new Uint8ClampedArray(W*H*4);
  const P = {W, H, d,
    set(x, y, c, a = 1){ x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y*W + x)*4;
      if (a >= 1){ d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; return; }
      d[i] = d[i] + (c[0] - d[i])*a; d[i + 1] = d[i + 1] + (c[1] - d[i + 1])*a; d[i + 2] = d[i + 2] + (c[2] - d[i + 2])*a; d[i + 3] = Math.max(d[i + 3], 255*a); },
    dith(x, y, c, t){ if (t >= BAYER[(y & 3)*4 + (x & 3)]) P.set(x, y, c); },      /* t of the pixels in a 4 x 4 cell take c */
    get(x, y){ x = Math.max(0, Math.min(W - 1, x | 0)); y = Math.max(0, Math.min(H - 1, y | 0)); const i = (y*W + x)*4; return [d[i], d[i + 1], d[i + 2]]; },
    rect(x, y, w, h, c){ for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.set(x + i, y + j, c); },
    ell(cx, cy, rx, ry, c, soft){ for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++){ const q = ((x + .5 - cx)/rx)**2 + ((y + .5 - cy)/ry)**2; if (q <= 1) P.set(x, y, c); else if (soft && q < 1.35) P.dith(x, y, c, (1.35 - q)/.35*.6); } },
    line(x0, y0, x1, y1, c){ const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let k = 0; k <= n; k++) P.set(Math.round(x0 + (x1 - x0)*k/n), Math.round(y0 + (y1 - y0)*k/n), c); },
    canvas(){ const c = mk(W, H), q = c.getContext('2d'), im = q.createImageData(W, H); im.data.set(d); q.putImageData(im, 0, 0); return c; }};
  return P; }

/* value noise along a line and over the plane, from the picture's seed */
function noise(seed){ const r = rng(seed), T = Array.from({length: 256}, () => r());
  const v1 = x => { const i = Math.floor(x), f = x - i, s = f*f*(3 - 2*f); return T[i & 255]*(1 - s) + T[(i + 1) & 255]*s; };
  const v2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, e = y - j, s = f*f*(3 - 2*f), t = e*e*(3 - 2*e), h = (a, b) => T[(a + T[b & 255]*255 | 0) & 255];
    return (h(i, j)*(1 - s) + h(i + 1, j)*s)*(1 - t) + (h(i, j + 1)*(1 - s) + h(i + 1, j + 1)*s)*t; };
  const f1 = (x, o = 3) => { let a = 0, w = .5, n = 0; for (let k = 0; k < o; k++){ a += v1(x*(1 << k) + k*17)*w; n += w; w /= 2; } return a/n; };
  const f2 = (x, y, o = 3) => { let a = 0, w = .5, n = 0; for (let k = 0; k < o; k++){ a += v2(x*(1 << k) + k*31, y*(1 << k) + k*7)*w; n += w; w /= 2; } return a/n; };
  return {v1, v2, f1, f2, r}; }

const SKY = {day: [[132, 178, 222], [226, 214, 190]], dusk: [[86, 92, 150], [238, 168, 120]], night: [[22, 26, 52], [64, 58, 96]]};
const CROWD = ['#c0533a', '#3d6db3', '#e8c35a', '#6aa35a', '#e8e2d2', '#8a4fa0', '#d9894a', '#4a8a8a', '#b03a5a', '#f0d0a8'].map(rgb);

/* Highmoor's tiltyard. W x H in the sheet's pixels; o = {seed, state: 'quiet'|'heralded'|'riding'|'day'|'won'|'lost',
   ours: [c1, c2] (the guild's colours), field: [[c1, c2], ...] (the other guilds' banners), sky: 'day'|'dusk'} */
export function tiltyardArt(W, H, o = {}){ W = Math.max(60, Math.round(W)); H = Math.max(40, Math.round(H));
  const ours = (o.ours || ['#1e2a5a', '#e8b04a']).map(rgb), field = (o.field || []).slice(0, 7).map(c => [rgb(c[0]), rgb(c[1] || c[0])]), st = o.state || 'quiet';
  const key = ['tilt', W, H, st, o.seed | 0, o.sky || 'day', ours.join(), field.join('|')].join(':');
  return keep(key, () => paintTiltyard(W, H, ours, field, st, o.seed | 0, SKY[o.sky] || SKY.day).canvas()); }
/* the same picture's pixels, without a canvas (for the checks) */
export function tiltyardPixels(W, H, o = {}){ return paintTiltyard(W, H, (o.ours || ['#1e2a5a', '#e8b04a']).map(rgb), (o.field || []).map(c => [rgb(c[0]), rgb(c[1] || c[0])]), o.state || 'quiet', o.seed | 0, SKY.day).d; }

function paintTiltyard(W, H, ours, field, st, seed, sky){ const P = painter(W, H), N = noise(hashSeed('tiltyard', seed)), r = N.r;
  const horizon = Math.round(H*.46), crowdK = {quiet: .12, heralded: .55, riding: .7, day: 1, bout: 1, won: 1, lost: .9}[st] || .5;
  // the sky: a soft fall from the height to the warm horizon, with drifting cloud
  for (let y = 0; y < horizon + 6; y++){ const t = Math.min(1, y/(horizon + 4)); for (let x = 0; x < W; x++){ let c = mix(sky[0], sky[1], t*t);
      const cl = N.f2(x/22, y/7 + 3, 4) - .55 + (1 - t)*.08; if (cl > 0) c = mix(c, [250, 246, 240], Math.min(.75, cl*3.2));
      P.set(x, y, c); } }
  // far moors: two ridges, their crests wandering, hazed into the sky
  const ridge = (base, amp, sc, col, haze) => { for (let x = 0; x < W; x++){ const top = base - N.f1(x/sc + base, 4)*amp; for (let y = Math.floor(top) - 1; y < H; y++){ const e = top - y; if (e > 0 && e < 1) P.dith(x, y, col, 1 - e); else if (y >= top) P.set(x, y, mix(col, sky[1], haze*Math.max(0, 1 - (y - top)/12))); } } };
  ridge(horizon - 2, 9, 26, [104, 124, 128], .45);
  // Highmoor on its rise to the right: a castle of uneven towers, roofs and a flag, darker as it nears
  { const cx = Math.round(W*.74), base = horizon - 6, stone = [124, 122, 134];
    const T = [[-14, 7, 9], [-7, 5, 14], [-1, 7, 11], [6, 4, 17], [10, 6, 10], [16, 5, 7]];
    for (const [dx, w, h] of T){ const x0 = cx + dx, top = base - h; for (let y = top; y < base + 3; y++) for (let x = x0; x < x0 + w; x++){ const lit = x - x0 < w/2 ? .06 : -.1; P.set(x, y, shade(mix(stone, sky[1], .3), lit + N.v2(x*.7, y*.7)*.06)); }
      for (let x = x0; x < x0 + w; x += 2) P.set(x, top - 1, shade(stone, -.05));      // crenels
      if (h > 12){ for (let k = 0; k < 4; k++) for (let x = x0 - 1 + k; x <= x0 + w - k; x++) P.set(x, top - 2 - k, [96, 70, 82]); P.line(x0 + w/2, top - 6, x0 + w/2, top - 11, [70, 60, 60]); for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) P.set(x0 + w/2 + 1 + k, top - 11 + j, ours[k % 2 ? 1 : 0]); }
      for (let y = top + 3; y < base; y += 4) P.set(x0 + (w >> 1), y, [58, 50, 66]); }      // a window or two
    for (let x = cx - 16; x < cx + 24; x++){ const top = base + 1 - N.f1(x/6, 2)*2; for (let y = Math.floor(top); y < base + 4; y++) P.dith(x, y, [96, 120, 96], .8); } }
  ridge(horizon + 4, 10, 11, [92, 128, 92], .25);
  // the lists' green: grass by noise, darker toward the foot, never one flat colour
  const g0 = [118, 156, 84], g1 = [80, 120, 62];
  for (let y = horizon + 1; y < H; y++){ const t = (y - horizon)/(H - horizon); for (let x = 0; x < W; x++){ const n = N.f2(x/9, y/5, 3); let c = mix(g0, g1, t*.7 + (n - .5)*.5); if (N.v2(x*1.7, y*2.3) > .82) c = shade(c, .12); P.set(x, y, c); } }
  // a straggle of trees along the far side of the lists, in soft clumps, so the land never meets the green in a ruled line
  for (let x = -4; x < W + 4; x += 3){ if (N.v1(x*.19 + 40) < .22) continue; const cy = horizon + 2 + N.v1(x*.3)*2, rr = 2 + N.v1(x*.5 + 9)*2.6, c = shade([62, 96, 58], (N.v1(x*.7) - .5)*.2);
    for (let y = Math.floor(cy - rr*1.2); y <= cy + rr; y++) for (let xx = Math.floor(x - rr - 1); xx <= x + rr + 1; xx++){ const q = ((xx - x)/rr)**2 + ((y - cy)/(rr*1.1))**2 + (N.v2(xx*.8, y*.8) - .5)*.5; if (q < .8) P.set(xx, y, shade(c, (x - xx)/rr*.12 + (cy - y)/rr*.08)); else if (q < 1.1) P.dith(xx, y, c, (1.1 - q)/.3); } }
  // the lane down the lists, packed earth, its sides wandering into the grass
  const laneY = y => horizon + 3 + (y - horizon - 3), lane = (x, y) => { const mid = W*.48 + (y - horizon)*.9 - 3, half = 3 + (y - horizon)*.75; return {mid, half}; };
  for (let y = horizon + 3; y < H; y++){ const {mid, half} = lane(0, laneY(y)); for (let x = Math.floor(mid - half - 4); x < mid + half + 4; x++){ const e = Math.abs(x - mid) - half + (N.f2(x/3, y/3, 2) - .5)*4; const dirt = shade([150, 120, 84], (N.v2(x*.9, y*1.1) - .5)*.25);
      if (e < 0) P.set(x, y, dirt); else if (e < 2.5) P.dith(x, y, dirt, 1 - e/2.5); } }
  // the tilt rail down the middle of the lane: a timber barrier on posts, lit along its top
  { const wood = [128, 92, 58]; for (let y = horizon + 5; y < H - 1; y++){ const {mid} = lane(0, y), k = (y - horizon)/(H - horizon), x = Math.round(mid + 1), h = 1 + Math.round(k*3);
      for (let j = 0; j < h; j++) P.set(x, y - j, shade(wood, j === h - 1 ? .2 : -.08*j)); if ((y - horizon) % Math.max(3, Math.round(4 + k*6)) === 0) for (let j = 0; j < h + 2; j++) P.set(x, y - j + 1, shade(wood, -.25)); } }
  // the stands either side: timber tiers under striped awnings, a crowd as thick as the day
  const stand = (x0, x1, top, bot, awnA, awnB, flip) => { const wood = [112, 82, 56];
    for (let y = top; y <= bot; y++){ const t = (y - top)/(bot - top); for (let x = x0; x <= x1; x++){ P.set(x, y, shade(wood, -.18 + t*.12 + (((y - top) % 3) === 0 ? .1 : 0))); } }
    for (let y = top; y <= bot; y++) for (let x = x0; x <= x1; x++){ if (((y - top) % 3) !== 1) continue; if (r() < crowdK){ const c = CROWD[Math.floor(r()*CROWD.length)]; P.set(x, y, c); if (r() < .7) P.set(x, y - 1, r() < .5 ? [226, 184, 150] : [176, 128, 96]); } }
    for (let x = x0 - 1; x <= x1 + 1; x++){ const band = Math.floor((x - x0)/3) % 2 ? awnB : awnA, sag = Math.round(Math.sin((x - x0)/(x1 - x0)*Math.PI*3)*.6); for (let j = 0; j < 3; j++) P.set(x, top - 4 + j + sag, shade(band, j === 0 ? .15 : j === 2 ? -.15 : 0)); P.dith(x, top - 1 + sag, [40, 30, 40], .35); }
    for (const px of [x0, x1]) for (let y = top - 4; y <= bot + 2; y++) P.set(px, y, shade(wood, -.3));
    for (let x = x0; x <= x1; x++) P.dith(x, bot + 1, [30, 40, 26], .6), P.dith(x, bot + 2, [30, 40, 26], .3); };      // its shadow on the grass
  const sTop = horizon + 3, sBot = horizon + Math.round((H - horizon)*.32);
  stand(2, Math.round(W*.3), sTop, sBot, [200, 64, 56], [236, 222, 196]);
  stand(Math.round(W*.62), W - 3, sTop + 1, sBot + 1, ours[0], ours[1]);
  // the herald's box in the middle, with the King's colours
  { const x0 = Math.round(W*.4), y0 = sTop - 2; for (let y = y0; y < y0 + 7; y++) for (let x = x0; x < x0 + 9; x++) P.set(x, y, shade([150, 40, 52], y === y0 ? .2 : -.05*(y - y0))); for (let x = x0 - 1; x < x0 + 10; x++) P.set(x, y0 - 1, [232, 196, 90]);
    if (st !== 'quiet'){ P.set(x0 + 4, y0 - 3, [230, 200, 170]); P.set(x0 + 4, y0 - 2, [70, 60, 120]); P.set(x0 + 5, y0 - 3, [232, 196, 90]); P.line(x0 + 6, y0 - 4, x0 + 8, y0 - 6, [232, 196, 90]); } }
  // the field's banners on tall poles along the back of the lists, each hanging and folding in the wind
  const banner = (x, top, h, c1, c2, big) => { const w = big ? 7 : 5; P.line(x, top - 2, x, top + h + (big ? 10 : 7), [86, 64, 46]); P.set(x, top - 3, [232, 196, 90]);
    for (let j = 0; j < h; j++){ const wave = Math.round(Math.sin(j*.7 + x)*.8), tip = j > h - 3 ? (j - (h - 3)) : 0; for (let i = 1 + tip; i <= w - tip; i++){ const c = (big ? i > w/2 : j > h/2) ? c2 : c1, fold = ((i + wave) % 3 === 0) ? -.18 : .04; P.set(x + i + wave*.5, top + j, shade(c, fold)); } }
    P.set(x + (w >> 1) + 1, top + (h >> 1), shade(c2, .3)); };
  const fl = field.length ? field : [[rgb('#7a3a3a'), rgb('#d8c070')], [rgb('#2e5a3a'), rgb('#e0e0e0')], [rgb('#4a3a7a'), rgb('#c0a060')]];
  for (let i = 0; i < fl.length; i++){ const x = Math.round(W*.06 + i*(W*.88)/Math.max(1, fl.length)) + (i % 2 ? 3 : 0); banner(x, horizon - 14 - (i % 2)*2, 8, fl[i][0], fl[i][1], false); }
  // the guild's own banner: raised over the lists when the «G» win, else on the near pole by the road
  if (st === 'won') banner(Math.round(W*.47) - 4, horizon - 24, 14, ours[0], ours[1], true);
  else if (st !== 'quiet') banner(W - 14, horizon + 8, 10, ours[0], ours[1], true);
  // the road in: in from the left foot, worn and soft-sided, toward the lists' gate
  for (let y = Math.round(H*.7); y < H; y++){ const t = (y - H*.7)/(H*.3), mid = W*.12 + t*W*.06, half = 2 + t*5; for (let x = Math.floor(mid - half - 3); x < mid + half + 3; x++){ const e = Math.abs(x - mid) - half + (N.f2(x/2.5, y/2.5, 2) - .5)*3, c = shade([166, 140, 100], (N.v2(x, y) - .5)*.2); if (e < 0) P.set(x, y, c); else if (e < 2) P.dith(x, y, c, 1 - e/2); } }
  // the guild's four riding in (the send-off): mounted, lances up with the guild's pennants
  if (st === 'riding'){ const n = 4; for (let i = 0; i < n; i++) rider(P, Math.round(W*.08 + 9 + i*17), Math.round(H - 4 - (i % 2)*5), ours, i, N); }
  // a bout before the crowd: the guild's four to the left of the rail, the other guild's to the right, squared up
  if (st === 'day' || st === 'lost'){ const foe = fl[0]; for (let i = 0; i < 4; i++){ const y = Math.round(horizon + (H - horizon)*.5 + (i % 2)*9), mx = lane(0, y).mid, back = (i >> 1)*9 + (i % 2)*3;
      standing(P, Math.round(mx - 7 - back), y, ours, i, st === 'lost' && i % 2 ? 'kneel' : 'guard', 1);
      standing(P, Math.round(mx + 9 + back), y, foe, i + 1, st === 'day' ? 'guard' : 'arms', -1); } }
  // the champions: the guild's four together in the lists, one holding the cup up to the stands
  if (st === 'won'){ for (let i = 0; i < 4; i++){ const y = Math.round(H - 10 - (i % 2)*3), x = Math.round(W*.36 + i*9); standing(P, x, y, ours, i, i === 1 ? 'cup' : 'arms', 1); } }
  // ribbons in the air when the «G» are champions
  if (st === 'won') for (let k = 0; k < Math.round(W*H/90); k++){ const x = r()*W, y = r()*(horizon + 10), c = k % 3 ? ours[k % 2] : [240, 220, 120]; P.set(x, y, c); if (r() < .5) P.set(x + 1, y + 1, shade(c, -.2)); }
  // a soft vignette, so the picture sits in its frame
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const e = Math.min(x, y, W - 1 - x, H - 1 - y); if (e < 3) P.set(x, y, [16, 12, 26], (3 - e)/3*.45); }
  return P; }

/* a bout live in the lists (iq-m5-404): the full stands with no one in the lane (state 'bout'), and over it, frame by frame,
   one of ours and one of theirs charging down either side of the tilt rail, nearer and bigger as they come, meeting with a
   burst of splinters, the next pair setting off again; t in seconds. Draws onto the sheet's context at x, y */
const SPRITE = new Map();
function riderSprite(cols, i){ const key = cols.join() + ':' + i; let c = SPRITE.get(key); if (c) return c;
  const P = painter(26, 28); rider(P, 12, 26, cols.map(rgb), i, noise(7)); c = P.canvas(); SPRITE.set(key, c); if (SPRITE.size > 24) SPRITE.delete(SPRITE.keys().next().value); return c; }
export function boutArt(g, x, y, W, H, o = {}){ W = Math.max(60, Math.round(W)); H = Math.max(40, Math.round(H));
  g.drawImage(tiltyardArt(W, H, {seed: o.seed, state: 'bout', ours: o.ours, field: o.field}), x, y);
  const ours = (o.ours || ['#1e2a5a', '#e8b04a']), foe = (o.foe || ['#7a3a3a', '#d8c070']), horizon = Math.round(H*.46), t = o.t || 0, cyc = 3.6, p = (t % cyc)/cyc, k = Math.floor(t/cyc);
  const at = s => { const yy = horizon + 5 + s*(H - horizon - 9), mid = W*.48 + (yy - horizon)*.9 - 3; return {x: mid, y: yy}; };
  const old = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  const draw = (spr, s, side, flip) => { const q = at(s), sc = Math.max(.5, Math.min(1.15, .5 + .7*s)), w = Math.round(26*sc), h = Math.round(28*sc), bob = Math.round(Math.sin(t*14 + side)*sc);
    const dx = Math.round(x + q.x + side*(4 + 4*sc) - w/2), dy = Math.round(y + q.y - h + 2 + bob);
    if (flip){ g.save(); g.translate(dx + w, dy); g.scale(-1, 1); g.drawImage(spr, 0, 0, w, h); g.restore(); } else g.drawImage(spr, dx, dy, w, h); };
  const sA = .1 + p*.85, sB = .95 - p*.85, near = sA > sB;      /* ours from the far end, theirs from the near end; the nearer drawn last */
  const A = () => draw(riderSprite(ours, k % 4), sA, -1, false), B = () => draw(riderSprite(foe, (k + 1) % 4), sB, 1, true);
  if (near){ B(); A(); } else { A(); B(); }
  const meet = Math.abs(sA - sB); if (meet < .12){ const q = at((sA + sB)/2), n = 10, burst = 1 - meet/.12;      /* the lances meet: splinters and dust */
    for (let i = 0; i < n; i++){ const a = i/n*Math.PI*2 + k, r = 2 + burst*7*((i*37 % 10)/10 + .4); g.fillStyle = i % 3 ? '#e8d8a8' : '#fff4d0'; g.fillRect(Math.round(x + q.x + Math.cos(a)*r), Math.round(y + q.y - 14 + Math.sin(a)*r*.7), 1, 1); } }
  g.imageSmoothingEnabled = old; }

/* one of the four on horseback, side on and riding right: a bay or a grey under a caparison in the guild's colours, a
   rider in mail with a lance and its pennant. Drawn whole over some sixteen by eighteen pixels */
function rider(P, x, y, cols, i, N){ const coat = [[120, 78, 50], [168, 160, 150], [80, 58, 44], [146, 102, 62]][i % 4], cap = cols[i % 2], cap2 = cols[(i + 1) % 2], mail = [150, 154, 166], dark = shade(coat, -.4);
  // shadow on the ground, soft
  for (let k = -7; k <= 7; k++) P.dith(x + k, y + 1, [30, 40, 26], .55 - Math.abs(k)*.05);
  // legs (mid-stride)
  const legs = [[-5, 1], [-3, -1], [3, 1], [5, -1]]; for (const [dx, s] of legs){ for (let j = 0; j < 4; j++) P.set(x + dx + (j > 1 ? s : 0), y - j, j === 0 ? [40, 34, 30] : dark); }
  // body and caparison
  P.ell(x, y - 6, 7, 3, coat, true); for (let k = -6; k <= 6; k++) for (let j = -1; j <= 2; j++){ const c = (k + 6 >> 1) % 2 ? cap : cap2; P.set(x + k, y - 6 + j, shade(c, j === 2 ? -.2 : 0)); }
  for (let k = -6; k <= 6; k += 2) P.set(x + k, y - 3, shade(cap, -.35));      // its fringe
  // neck and head, ears
  for (let j = 0; j < 5; j++){ P.set(x + 6 + (j >> 1), y - 8 - j, coat); P.set(x + 7 + (j >> 1), y - 8 - j, shade(coat, -.1)); } P.set(x + 9, y - 13, coat); P.set(x + 10, y - 12, coat); P.set(x + 10, y - 11, dark); P.set(x + 8, y - 14, dark);
  // tail
  for (let j = 0; j < 4; j++) P.set(x - 8 - (j >> 1), y - 7 + j, dark);
  // the rider: legs in stirrups, body in mail and a surcoat, helm with a crest
  P.set(x - 1, y - 5, mail); P.set(x - 1, y - 4, [60, 50, 44]);
  for (let j = 0; j < 4; j++) for (let k = -1; k <= 1; k++) P.set(x + k, y - 9 - j, k === 1 ? shade(cap2, -.15) : cap2);
  P.ell(x, y - 14.5, 1.6, 1.8, mail, false); P.set(x + 1, y - 14, [40, 40, 50]); P.set(x, y - 17, cap); P.set(x - 1, y - 17, cap);
  // the lance, up and forward, and its pennant streaming back
  for (let k = 0; k < 13; k++) P.set(x + 2 + Math.round(k*.45), y - 11 - k, [196, 170, 120]);
  const tx = x + 2 + Math.round(12*.45), ty = y - 23; P.set(tx, ty - 1, [220, 220, 230]);
  for (let k = 1; k <= 4; k++){ const wv = Math.round(Math.sin(k + i)*.6); P.set(tx - k, ty + 1 + wv, k < 3 ? cap : cap2); P.set(tx - k, ty + 2 + wv, shade(k < 3 ? cap : cap2, -.2)); } }

/* one of a four on foot, some five by twelve pixels: boots, legs, a surcoat in the guild's colours over mail, arms, a helm
   or a bare head; pose 'guard' (weapon out toward the foe, dir 1 = facing right), 'arms' (both arms up), 'cup' (the cup
   held high), 'kneel' (down on a knee, yielded) */
function standing(P, x, y, cols, i, pose, dir){ const c1 = cols[i % 2], c2 = cols[(i + 1) % 2], mail = [150, 154, 166], skin = [[226, 184, 150], [176, 128, 96], [204, 156, 120], [140, 96, 70]][i % 4], gold = [232, 196, 90];
  for (let k = -3; k <= 3; k++) P.set(x + k, y + 1, [30, 40, 26], .45 - Math.abs(k)*.08);
  const kneel = pose === 'kneel', top = y - (kneel ? 9 : 12);
  if (kneel){ P.set(x - 1, y, [50, 40, 36]); P.set(x + 2*dir, y, [50, 40, 36]); P.set(x + dir, y - 1, mail); P.set(x + 2*dir, y - 1, mail); }
  else { P.set(x - 1, y, [50, 40, 36]); P.set(x + 1, y, [50, 40, 36]); for (let j = 1; j <= 3; j++){ P.set(x - 1, y - j, shade(mail, -.15)); P.set(x + 1, y - j, mail); } }
  const by = kneel ? y - 2 : y - 4; for (let j = 0; j < 5; j++) for (let k = -2; k <= 2; k++) P.set(x + k, by - j, (k === 0 || j === 4) ? shade(c2, j === 4 ? 0 : .1) : shade(c1, k*dir > 0 ? -.12 : .05));
  P.ell(x, top + 1.5, 1.7, 1.7, i % 2 ? mail : skin, false); P.set(x + dir, top + 1, [40, 34, 40]); if (i % 2) P.set(x, top - 1, c1);
  const ay = by - 3;
  if (pose === 'guard'){ P.set(x + 3*dir, ay + 1, mail); for (let k = 1; k <= 4; k++) P.set(x + (3 + k)*dir, ay + 1 - (k >> 1), [210, 214, 224]); P.set(x - 3*dir, ay + 1, shade(c1, -.3)); P.set(x - 3*dir, ay + 2, shade(c1, -.3)); }
  else if (pose === 'arms' || pose === 'cup'){ for (let j = 0; j < 3; j++){ P.set(x - 3, ay - j, mail); P.set(x + 3, ay - j, mail); }
    if (pose === 'cup'){ for (let k = -2; k <= 2; k++) P.set(x + k, top - 4, gold); P.set(x - 1, top - 3, shade(gold, -.15)); P.set(x, top - 3, shade(gold, -.15)); P.set(x + 1, top - 3, shade(gold, -.25)); P.set(x, top - 2, gold);
      for (let yy = -4; yy <= 4; yy++) for (let xx = -4; xx <= 4; xx++){ const q = (xx*xx + yy*yy)/16; if (q < 1) P.dith(x + xx, top - 3 + yy, [255, 236, 150], (1 - q)*.3); } } }
  else { P.set(x - 3, ay + 1, mail); P.set(x + 3, ay + 1, mail); } }

/* the four, each a framed bust with their name, calling and level and their record in the lists */
/* the queue's words on a card (iq-m5-404): where each of yours stands, short enough for the card, with its colour */
export const STATE_TAG = {'AT HIGHMOOR': ['THERE', '#f2c55e'], 'RIDING': ['RIDING', '#f2c55e'], 'HOME BOUND': ['HOME', '#a39cba'], 'FOLLOWS': ['LATER', '#ffb070'], 'AT THE HALL': ['HALL', '#8fd46a'],
  'ON THE JOURNEY': ['AWAY', '#ffb070'], 'MENDING': ['HURT', '#ffb070'], 'ON GUARD': ['GUARD', '#ffb070'], 'AWAY': ['AWAY', '#ffb070'], 'OUT OF THE LISTS': ['OUT', '#e06a6a'], 'GONE': ['GONE', '#6f6888']};
export const ROLE_TAG = {four: null, stand: 'IN FOR', follow: 'PICK', reserve: 'RES'};
export function fourCards(g, G, names, x, y, w, o = {}){ const n = Math.max(o.slots || 0, names.length), gap = 4, cw = Math.floor((w - gap*(n - 1))/Math.max(1, n)), tags = o.tags || null, ch = PORTRAIT_H + 38 + (tags ? 10 : 0), ours = (o.ours || ['#1e2a5a', '#e8b04a']);
  names.forEach((nm, i) => { const h = G.heroes[nm] || {name: nm, cls: 'knight', lv: 1}, cx = x + i*(cw + gap);
    g.fillStyle = '#1b1726'; g.fillRect(cx, y, cw, ch); g.fillStyle = ours[0]; g.fillRect(cx, y, cw, 2); g.fillStyle = ours[1]; g.fillRect(cx, y + 2, cw, 1);
    const tg = tags && tags[nm]; if (tg){ const [word, col] = STATE_TAG[tg.st] || [tg.st, '#a39cba'], role = ROLE_TAG[tg.role];      /* a ribbon in its state's colour under the guild's, and its words at the card's foot */
      g.fillStyle = col; g.fillRect(cx, y + 3, cw, 1); text(g, textWidth(word) <= cw - 4 ? word : word.slice(0, 4), cx + cw/2, y + PORTRAIT_H + 37, col, 'center'); }
    g.fillStyle = '#2a2438'; g.fillRect(cx + 1, y + ch - 1, cw - 2, 1);
    heroPortrait(g, h, null, cx + Math.floor((cw - PORTRAIT_W)/2), y + 4, 1, {t: o.t});
    const fitTo = (a, b) => textWidth(a) <= cw - 4 ? a : b, first = String(nm).split(' ')[0].toUpperCase(), R = h.tourney;
    text(g, fitTo(first, first.slice(0, Math.max(3, Math.floor((cw - 4)/6)))), cx + cw/2, y + PORTRAIT_H + 7, '#e8e2f2', 'center');
    text(g, fitTo(`${(h.cls || '').toUpperCase()} ${h.lv || 1}`, `LV ${h.lv || 1}`), cx + cw/2, y + PORTRAIT_H + 17, '#a39cba', 'center');
    if (R && R.bouts) text(g, fitTo(`${R.won} OF ${R.bouts}`, `${R.won}/${R.bouts}`), cx + cw/2, y + PORTRAIT_H + 27, R.cups ? '#f2c55e' : '#8fd46a', 'center');
    const role = tg && ROLE_TAG[tg.role]; if (role){ const rw = textWidth(role) + 4; if (rw <= cw){ g.fillStyle = 'rgba(16,12,26,.8)'; g.fillRect(cx + 1, y + 5, rw, 9); text(g, role, cx + 3, y + 6, '#e8e2f2'); } } });
  return ch; }

/* the bracket: eight shields down the two sides in their seeded order, the bouts joined toward the cup in the middle;
   order = [{name, cols, us} | null] x 8, rounds = [{round, a, b, winner}] as the sim keeps them */
export function bracketArt(W, H, order, rounds, o = {}){ W = Math.round(W); H = Math.round(H);
  const key = ['brk', W, H, JSON.stringify(order || []), JSON.stringify((rounds || []).map(q => [q.round, q.winner]))].join(':');
  return keep(key, () => { const P = painter(W, H), N = noise(hashSeed('bracket', W, H)), gold = [232, 196, 90], dim = [72, 64, 92], us = [150, 210, 255];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P.set(x, y, mix([26, 22, 38], [36, 30, 52], N.f2(x/14, y/10, 3)));
    const E = (order || []).slice(0, 8); while (E.length < 8) E.push(null);
    const won = new Set(); const winOf = (ri, a, b) => { const q = (rounds || []).find(z => z.round === ri && ((z.a === a && z.b === b) || (z.a === b && z.b === a))); return q ? q.winner : null; };
    // the shields: four a side, each split in its guild's two colours with a gold rim
    const sh = 9, rowH = (H - 6)/4, slots = []; for (let i = 0; i < 8; i++){ const left = i < 4, row = i % 4, cx = left ? 7 : W - 8, cy = Math.round(3 + rowH*row + rowH/2);
      const e = E[i]; slots.push({x: cx, y: cy, name: e ? e.name : null, us: e && e.us});
      if (!e){ P.ell(cx, cy, 3, 3, dim, false); continue; }
      const c1 = rgb(e.cols[0]), c2 = rgb(e.cols[1] || e.cols[0]);
      for (let j = 0; j < sh; j++){ const half = j < sh - 3 ? 4 : 4 - (j - (sh - 4)); for (let k = -half; k <= half; k++){ const edge = Math.abs(k) === half || j === 0; P.set(cx + k, cy - 4 + j, edge ? (e.us ? us : gold) : shade(k < 0 ? c1 : c2, j < 2 ? .15 : -.05*j/sh)); } } }
    // the bouts: each pair joined, the winner's half in gold (the «G»'s in pale blue), toward the cup
    let cur = slots.map(s => ({x: s.x, y: s.y, name: s.name, us: s.us}));
    for (let ri = 0; ri < 3 && cur.length > 1; ri++){ const next = [];
      for (let i = 0; i < cur.length; i += 2){ const a = cur[i], b = cur[i + 1], left = a.x < W/2, step = (W/2 - 14)/3, nx = left ? Math.round(14 + step*(ri + 1)) : Math.round(W - 15 - step*(ri + 1)), ny = Math.round((a.y + b.y)/2);
        const w = a.name && b.name ? winOf(ri, a.name, b.name) : (a.name || b.name), lineTo = (p, c) => { const sx = p.x + (left ? 5 : -5); P.line(sx, p.y, nx, p.y, c); P.line(nx, p.y, nx, ny, c); };
        for (const p of [a, b]){ const isW = w && p.name === w; lineTo(p, isW ? (p.us ? us : gold) : dim); }
        next.push({x: nx, y: ny, name: w, us: (a.name === w && a.us) || (b.name === w && b.us)}); }
      cur = next; }
    // the final: the two halves meet at the cup
    { const cx = Math.round(W/2), cy = Math.round(H/2), champ = (rounds || []).find(q => q.round === 2);
      if (cur.length === 2){ for (const p of cur){ const isW = champ && p.name === champ.winner; P.line(p.x, p.y, cx + (p.x < cx ? -6 : 6), cy, isW ? (p.us ? us : gold) : dim); } }
      // the cup: a gold bowl on a stem, lit from the left, a soft glow when it is won
      if (champ) for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++){ const q = (x*x + y*y)/144; if (q < 1) P.dith(cx + x, cy + y, gold, (1 - q)*.35); }
      for (let j = 0; j < 6; j++){ const half = 4 - Math.floor(j/2); for (let k = -half; k <= half; k++) P.set(cx + k, cy - 6 + j, shade(gold, k < 0 ? .25 : -.15 - j*.03)); }
      P.set(cx - 5, cy - 5, gold); P.set(cx + 5, cy - 5, gold); P.set(cx - 5, cy - 4, shade(gold, -.2)); P.set(cx + 5, cy - 4, shade(gold, -.2));
      for (let j = 0; j < 3; j++) P.set(cx, cy + j, shade(gold, -.1)); for (let k = -3; k <= 3; k++) P.set(cx + k, cy + 3, shade(gold, k < 0 ? .1 : -.25)); }
    return P.canvas(); }); }

/* Highmoor's oval arena (iq-m5-404; the user, 12 Dec: "the oval arena should be large enough so we feel the depth. and
   perhaps have crowds and stuff overlooking"), painted for THE GUILD TOURNEY's head in place of the tiltyard: seen from a
   high seat at the near rail, the sand floor in the middle, the far side's stone tiers rising away in curved rows (each
   higher row farther, its people smaller and hazier), balconies and a colonnade along the rim with the field's banners,
   the royal box at the far middle, gate arches with towers at either end, and the near rail's crowd dark against the light.
   Every edge broken and dithered, nothing ruled straight. Two frames of the crowd (arms down, arms up as a wave runs round)
   so the live view can cheer. o = {seed, state: 'quiet'|'heralded'|'riding'|'day'|'won'|'lost'|'beast', ours, field, frame} */
export function arenaArt(W, H, o = {}){ W = Math.max(60, Math.round(W)); H = Math.max(40, Math.round(H));
  const ours = (o.ours || ['#1e2a5a', '#e8b04a']).map(rgb), field = (o.field || []).slice(0, 7).map(c => [rgb(c[0]), rgb(c[1] || c[0])]), st = o.state || 'quiet', fr = (o.frame | 0) & 1;
  const key = ['oval', W, H, st, o.seed | 0, fr, ours.join(), field.join('|')].join(':');
  return keep(key, () => paintArena(W, H, ours, field, st, o.seed | 0, fr).canvas()); }
export function arenaPixels(W, H, o = {}){ return paintArena(W, H, (o.ours || ['#1e2a5a', '#e8b04a']).map(rgb), (o.field || []).map(c => [rgb(c[0]), rgb(c[1] || c[0])]), o.state || 'quiet', o.seed | 0, (o.frame | 0) & 1).d; }
export const ARENA_ART = {tiers: 7, sky: .1, floor: [.4, .2], rim: [.66, .62], cy: .7};
function paintArena(W, H, ours, field, st, seed, fr){ const P = painter(W, H), N = noise(hashSeed('arena', seed)), A = ARENA_ART, sky = SKY.day;
  const cx = W/2, cy = H*A.cy, fx = W*A.floor[0], fy = H*A.floor[1], ox = W*A.rim[0], oy = H*A.rim[1], TI = A.tiers;
  const crowdK = {quiet: .1, heralded: .5, riding: .65, day: 1, beast: 1, won: 1, lost: .9}[st] || .5;
  /* s: where a pixel lies between the floor's edge (0) and the rim (1), on the ellipses between them (found by halving) */
  const sAt = (x, y) => { const u = x + .5 - cx, v = y + .5 - cy; let lo = 0, hi = 1.6; for (let k = 0; k < 14; k++){ const m = (lo + hi)/2, rx = fx + (ox - fx)*m, ry = fy + (oy - fy)*m; if ((u/rx)**2 + (v/ry)**2 > 1) lo = m; else hi = m; } return (lo + hi)/2; };
  const inFloor = (x, y) => ((x + .5 - cx)/fx)**2 + ((y + .5 - cy)/fy)**2;
  const stone = [150, 138, 120], stoneD = [96, 86, 80], sand = [214, 186, 132];
  // the sky behind the rim, and a far haze of moor
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const t = y/H; let c = mix(sky[0], sky[1], Math.min(1, t*2.2)); const cl = N.f2(x/24, y/6 + 2, 4) - .55; if (cl > 0) c = mix(c, [250, 246, 240], Math.min(.7, cl*3)); P.set(x, y, c); }
  for (let x = 0; x < W; x++){ const top = H*.2 - N.f1(x/20, 4)*H*.1; for (let y = Math.floor(top) - 1; y < H*.5; y++){ const e = top - y; if (e > 0 && e < 1) P.dith(x, y, [112, 130, 132], 1 - e); else if (y >= top) P.set(x, y, mix([112, 130, 132], sky[1], .35)); } }
  const seats = [];      /* the crowd's places: [x, y, scale, tier] */
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const q = inFloor(x, y); if (q <= 1) continue;
    const s = sAt(x, y), wob = (N.f2(x/5, y/3, 2) - .5)*.05; if (s + wob > 1.02) continue;      /* the rim's edge, broken by noise */
    const far = y < cy, depth = far ? s : s*.35;      /* the far side rises away; the near side's few rows are close */
    if (s < .1){ /* the podium wall round the sand: dressed stone, darker low, with a wandering band of shadow */ const lit = (s - .05)*3 + (N.v2(x*.6, y*.9) - .5)*.12; P.set(x, y, shade(mix(stoneD, stone, .5), lit - (far ? 0 : .25))); continue; }
    const ts = (s - .1)/.82, tier = Math.min(TI - 1, Math.floor(ts*TI)), f = ts*TI - tier;      /* within a tier: its riser below, its seat row above */
    const haze = far ? Math.min(.5, depth*.45) : 0, base = f < .32 ? shade(stone, -.18 + f*.4) : shade(stone, .08 - (f - .32)*.2);
    let c = mix(base, sky[1], haze); c = shade(c, (N.v2(x*.5, y*.8 + tier*9) - .5)*.1);
    if (s > .92){ /* the colonnade and balconies along the rim: columns every few pixels, arches between, a lit cornice */ const k = Math.floor((Math.atan2(y - cy, (x - cx)*fy/fx) + 4)*W/9) % 5, arch = s > .935 && s < .975 && k > 0; c = arch ? shade(mix([46, 40, 46], sky[1], haze*.6), -.05) : shade(mix(stone, sky[1], haze), k === 0 ? .2 : .02); if (s > .975) c = shade(mix(stone, sky[1], haze), .28); }
    P.set(x, y, c);
    if (s <= .92 && f >= .32 && f < .7 && ((x*7 + y*13 + tier*5) % 2 === 0)) seats.push([x, y, far ? Math.max(.45, 1.3 - depth*1.05) : 1.6, tier, far]); }
  // the royal box at the far middle: a canopy in the King's red and gold over the fourth tier
  { const y0 = Math.round(cy - fy - (oy - fy)*.5), w = Math.round(W*.09), x0 = Math.round(cx - w/2);
    for (let j = 0; j < 8; j++) for (let i = -1; i <= w; i++){ const e = j < 3 ? Math.abs(i - w/2) - (w/2 - 1 + j) : -1; if (e > 0) continue; P.set(x0 + i, y0 + j, j < 3 ? shade([176, 40, 52], ((i + j) % 3 === 0) ? .15 : -.05) : shade([88, 30, 40], -.1)); }
    for (let i = -1; i <= w; i += 2) P.set(x0 + i, y0 + 3, [232, 196, 90]); P.set(x0 + (w >> 1), y0 - 1, [232, 196, 90]); P.set(x0 + (w >> 1), y0 - 2, [232, 196, 90]); }
  // the crowd: heads and shoulders in their colours, smaller and hazier as the rows rise away; a wave of raised arms in frame 1
  const r = rng(hashSeed('arenacrowd', seed));
  for (const [x, y, sc, tier, far] of seats){ if (r() > crowdK*(far ? .9 : .7)) continue; const c0 = CROWD[(r()*CROWD.length) | 0], haze = far ? Math.min(.45, (1.3 - sc)*.4) : 0, c = mix(c0, sky[1], haze), skin = mix([[226, 184, 150], [176, 128, 96], [204, 156, 120]][(r()*3) | 0], sky[1], haze);
    const up = fr && Math.sin(x*.09 - tier*.6) > .25, sz = sc >= 1.4 ? 2 : 1;
    if (sz === 2){ P.set(x, y, c); P.set(x + 1, y, shade(c, -.15)); P.set(x, y - 1, skin); P.set(x + 1, y - 1, shade(skin, -.1)); P.set(x, y - 2, skin); if (up){ P.set(x - 1, y - 2, skin); P.set(x + 2, y - 3, skin); } }
    else { P.set(x, y, c); if (sc > .7) P.set(x, y - 1, skin); else P.dith(x, y - 1, skin, .5); if (up) P.set(x + (x & 1 ? 1 : -1), y - (sc > .7 ? 2 : 1), skin); } }
  // the field's banners along the rim, hanging from the colonnade, each folding in the wind; the guild's over the royal box when it wins
  const fl = field.length ? field : [[rgb('#7a3a3a'), rgb('#d8c070')], [rgb('#2e5a3a'), rgb('#e0e0e0')], [rgb('#4a3a7a'), rgb('#c0a060')]];
  const flag = (x, top, h, c1, c2, w) => { for (let j = 0; j < h; j++){ const wave = Math.round(Math.sin(j*.7 + x)*.7), tip = j > h - 3 ? j - (h - 3) : 0; for (let i = tip; i < w - tip; i++) P.set(x + i + wave*.5, top + j, shade(i < w/2 ? c1 : c2, ((i + wave) % 3 === 0) ? -.18 : .04)); } P.set(x + (w >> 1), top - 1, [232, 196, 90]); };
  for (let i = 0; i < fl.length; i++){ const a = Math.PI*(1.12 + .76*(i + .5)/fl.length), x = Math.round(cx + Math.cos(a)*ox*.9) - 3, y = Math.round(cy + Math.sin(a)*oy*.9); P.line(x + 3, y - 4, x + 3, y, [86, 64, 46]); flag(x, y - 3, 9, fl[i][0], fl[i][1], 6); }
  if (st === 'won') flag(Math.round(cx) - 4, Math.round(cy - fy - (oy - fy)*.5) - 13, 11, ours[0], ours[1], 8);
  // the gates at either end of the sand: a dark arch in the podium wall under a squat tower, its stones uneven
  for (const side of [-1, 1]){ const gx = Math.round(cx + side*fx), gy = Math.round(cy), w = Math.max(5, Math.round(W*.022)), h = Math.max(6, Math.round(H*.09));
    for (let j = -h - 6; j < 2; j++) for (let i = -w - 2; i <= w + 2; i++){ const e = Math.abs(i) - (w + 2) + (N.v2(i*.9 + side*9, j*.9) - .5)*1.5; if (e > 0) continue; const x = gx + i, y = gy + j;
      if (j > -h && Math.abs(i) < w - Math.max(0, (j + h - 3)*-.6) && j > -h + Math.abs(i)*.6 - 2) P.set(x, y, shade([30, 24, 26], (j + h)/h*.1)); else P.set(x, y, shade(stone, (i*side > 0 ? -.15 : .08) + (N.v2(x*.7, y*.7) - .5)*.12)); }
    for (let i = -w - 2; i <= w + 2; i += 2) P.set(gx + i, gy - h - 7, shade(stone, .15)); }
  // the sand: warm, raked in curves round the middle, scuffed and stained, a soft shadow under the far wall
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){ const q = inFloor(x, y); if (q > 1.02) continue; const edge = q - 1 + (N.f2(x/3, y/2, 2) - .5)*.06; if (edge > 0) continue;
    let c = shade(sand, (N.f2(x/9, y/4, 3) - .5)*.18); const rake = Math.sin(Math.sqrt(q)*38 + N.v2(x*.2, y*.2)*2); if (rake > .7) c = shade(c, -.06);
    if (y < cy){ const sh = 1 - Math.sqrt(q); if (sh < .12) c = shade(c, -(.12 - sh)*2.2); }
    if (N.f2(x/6 + 40, y/3, 2) > .72) c = mix(c, [150, 110, 80], .35);
    P.set(x, y, c); }
  // the beast round: the beast hunched in the middle of the sand, its shadow long
  if (st === 'beast'){ const bx = Math.round(cx), by = Math.round(cy + fy*.2), hide = [92, 104, 84];
    for (let k = -12; k <= 12; k++) P.dith(bx + k, by + 1, [60, 46, 30], .6 - Math.abs(k)*.04);
    for (let j = -3; j <= 3; j++) for (let k = -19; k <= 19; k++){ const q = (k/19)**2 + (j/3.2)**2; if (q < 1) P.dith(bx + k, by + 1 + j, [150, 118, 80], (1 - q)*.85); }      // its shadow, a soft pool on the sand
    P.ell(bx - 5, by - 3, 3, 4, shade(hide, -.2), false); P.ell(bx + 5, by - 3, 3, 4, shade(hide, -.2), false);      // legs
    P.ell(bx, by - 12, 10, 9, hide, true); P.ell(bx - 2, by - 15, 6, 4, shade(hide, .12), false);      // the hunched back, lit from the left
    P.ell(bx + 9, by - 19, 4.5, 4, shade(hide, .06), false); P.set(bx + 7, by - 23, [220, 210, 180]); P.set(bx + 12, by - 23, [220, 210, 180]); P.set(bx + 7, by - 22, [200, 190, 160]);      // the head and its horns
    P.set(bx + 8, by - 19, [250, 210, 90]); P.set(bx + 11, by - 19, [250, 210, 90]); for (let k = 0; k < 4; k++) P.set(bx + 8 + k, by - 17, [40, 30, 30]);
    for (let j = 0; j < 10; j++){ P.set(bx - 11 - (j > 6 ? j - 6 : 0), by - 14 + j, shade(hide, -.15)); P.set(bx - 10 - (j > 6 ? j - 6 : 0), by - 14 + j, shade(hide, -.05)); P.set(bx + 12, by - 13 + j, shade(hide, -.2)); P.set(bx + 13, by - 13 + j, shade(hide, -.1)); }      // long arms to the knuckles
    for (let k = 0; k < 9; k++) P.dith(bx - 6 + k*1.5, by - 9 + (k % 2), shade(hide, -.3), .6); }
  // the near rail: a dark parapet across the foot, broken, and the backs of the near crowd's heads against the light
  for (let x = 0; x < W; x++){ const top = H - 4 - N.f1(x/8 + 7, 3)*3 + Math.pow((x - cx)/(W/2), 2)*2; for (let y = Math.floor(top); y < H; y++){ const e = top - y; if (e > 0 && e < 1) P.dith(x, y, [54, 46, 50], 1 - e); else if (y >= top) P.set(x, y, shade([54, 46, 50], (N.v2(x*.6, y) - .5)*.15)); } }
  const rr = rng(hashSeed('arenanear', seed)), nn = Math.round(W/9*Math.max(.2, crowdK));
  for (let i = 0; i < nn; i++){ const x = Math.round((i + rr()*.8)*W/nn), y = H - 2 - ((rr()*2) | 0), c = mix(CROWD[(rr()*CROWD.length) | 0], [20, 16, 24], .55), up = fr && Math.sin(x*.09) > .25;
    P.ell(x, y, 2.6, 2.2, c, false); P.ell(x, y - 3.5, 1.6, 1.6, [40, 30, 30], false); if (up){ P.line(x + 2, y - 3, x + 3, y - 7, [60, 44, 40]); } }
  return P; }

/* a fight on the sand, drawn live over the arena for THE GUILD TOURNEY (iq-m5-404): our four from the left gate, theirs from
   the right, closing and clashing in turns; in the beast round, our four round the beast; the crowd's wave running. The
   joust is drawn in the tiltyard as before (boutArt) */
const FOOT = new Map();
function footSprite(cols, i, pose, dir){ const key = cols.join() + ':' + i + pose + dir; let c = FOOT.get(key); if (c) return c;
  const P = painter(14, 18); standing(P, 7, 16, cols.map(rgb), i, pose, dir); c = P.canvas(); FOOT.set(key, c); if (FOOT.size > 48) FOOT.delete(FOOT.keys().next().value); return c; }
export function arenaLive(g, x, y, W, H, o = {}){ W = Math.max(60, Math.round(W)); H = Math.max(40, Math.round(H)); const t = o.t || 0, beast = o.kind === 'beast';
  g.drawImage(arenaArt(W, H, {seed: o.seed, state: beast ? 'beast' : 'day', ours: o.ours, field: o.field, frame: Math.floor(t*2.5) & 1}), x, y);
  const A = ARENA_ART, cx = W/2, cy = H*A.cy, fx = W*A.floor[0], fy = H*A.floor[1], ours = o.ours || ['#1e2a5a', '#e8b04a'], foe = o.foe || ['#7a3a3a', '#d8c070'];
  const old = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  const put = (spr, px, py) => g.drawImage(spr, Math.round(x + px - 7), Math.round(y + py - 16));
  const cyc = 4, p = (t % cyc)/cyc, close = Math.min(1, p*2.2), clash = p > .45, F = [];
  for (let i = 0; i < 4; i++){ const row = (i - 1.5)*fy*.32, sw = Math.sin(t*9 + i)*(clash ? 1 : 0);
    if (beast){ const a = Math.PI*(.7 + i*.2) + Math.sin(t*.8)*.15, rr = fx*(.42 - .14*close); F.push([footSprite(ours, i, clash && (i + Math.floor(t*3)) % 2 ? 'guard' : 'stand', Math.cos(a) > 0 ? -1 : 1), cx + Math.cos(a)*rr, cy + fy*.2 + Math.sin(a)*rr*.45]); }
    else { F.push([footSprite(ours, i, clash ? 'guard' : 'stand', 1), cx - fx*(.8 - .66*close) + sw, cy + row]); F.push([footSprite(foe, i, clash ? 'guard' : 'stand', -1), cx + fx*(.8 - .66*close) - sw, cy + row + 1]); } }
  F.sort((a, b) => a[2] - b[2]); for (const [s, px, py] of F) put(s, px, py);
  if (clash && !beast) for (let i = 0; i < 6; i++){ const a = i + t*7, rr = 2 + (i % 3); g.fillStyle = i % 2 ? '#fff4d0' : '#e8d8a8'; g.fillRect(Math.round(x + cx + Math.cos(a)*rr), Math.round(y + cy - 8 + Math.sin(a)*rr*.6), 1, 1); }
  g.imageSmoothingEnabled = old; }
