/* The start page's hand-drawn pixel kit (iq-m5-123; the user, 3 Nov, on the lair: "i thought we said to use back the
   previous hero art for this, and the background doesn't look very nice. looks cheaply 3D"). The backdrops B and C are
   drawn the way a pixel artist paints, not ray-cast: every surface is a set of facets (rock plates, dressed blocks,
   flagstones, boards), and each facet takes ONE colour from a named ramp by the light at its middle, so the light falls
   in planes and steps, never in smooth gradients or blur; seams and cracks are one dark pixel on the side away from the
   light, worn edges one lit pixel on the side towards it; texture only nudges a pixel one step along its ramp; the
   lights' colours (firelight, the runes' cold) pick the ramp, with an ordered dither only where one gives way to the
   other. Glows are small emissive pixels outside the ramps. Never pure black.
   The people are the start page's first hero art, the one the user liked (iq-m5-088, commit 3523b84, from the options
   page): the Company as dark figures caught by the light at their edges, the four by their calling's kin (the front in
   plate with pauldrons and a sword, the hunter hooded with a bow, the caster in a brimmed hat with a staff, the wild with
   a great axe), seated at the table in B and seen from behind on the steps in C. View only. */
import { Mask, Buf, hex, mix, bayer, hash, vnoise, fbm, canvasOf } from './startkit.js';

/* ---- facets: a jittered grid of points, each pixel belonging to the nearest (stretched by sx, sy, its edges warped) */
export function facetField(x0, y0, W, H, sx, sy, seed, warp = 0){
  const gw = Math.ceil(W/sx) + 3, gh = Math.ceil(H/sy) + 3, pts = [];
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) pts.push([x0 + (gx - 1 + .12 + .76*hash(gx, gy, seed))*sx, y0 + (gy - 1 + .12 + .76*hash(gx, gy, seed + 1))*sy]);
  const id = new Int32Array(W*H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
    const px = x0 + x + .5 + (warp ? (vnoise((x0 + x)*.21, (y0 + y)*.21, seed + 5) - .5)*warp : 0), py = y0 + y + .5 + (warp ? (vnoise((x0 + x)*.21 + 9, (y0 + y)*.21, seed + 6) - .5)*warp : 0);
    const gx = Math.floor((px - x0)/sx) + 1, gy = Math.floor((py - y0)/sy) + 1; let best = 1e9, bi = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++){ const cx = gx + dx, cy = gy + dy; if (cx < 0 || cy < 0 || cx >= gw || cy >= gh) continue;
      const k = cy*gw + cx, p = pts[k], d = ((px - p[0])/sx)**2 + ((py - p[1])/sy)**2; if (d < best){ best = d; bi = k; } }
    id[y*W + x] = bi; }
  return {x0, y0, W, H, pts, at: (x, y) => { x -= x0; y -= y0; return x < 0 || y < 0 || x >= W || y >= H ? -1 : id[y*W + x]; }};
}

/* ---- light: a list of sources {x, y, r, k, cold, sq}; at a point, how much warm and how much cold light falls */
export function lightAt(list, x, y, F = 1){ let w = 0, c = 0;
  for (const L of list){ const d2 = ((x - L.x)/L.r)**2 + ((y - L.y)/(L.r*(L.sq || 1)))**2, f = L.k/Math.pow(1 + d2, 1.35)*(L.cold ? 1 : (L.flick === false ? 1 : F)); if (L.cold) c += f; else w += f; }
  return [w, c]; }
/* the strongest source's direction from a point (for a facet's tilt) */
export function keyDir(list, x, y){ let best = 0, d = [0, -1];
  for (const L of list){ const dx = L.x - x, dy = L.y - y, m = Math.hypot(dx, dy) || 1, f = L.k/(1 + (m/L.r)**2); if (f > best){ best = f; d = [dx/m, dy/m]; } } return d; }
/* light to a ramp step: lightest 0, darkest 6 (never black: the last step is the deep of the ramp) */
const CUT = [1.0, .72, .5, .34, .21, .11];
export const stepOf = s => { for (let k = 0; k < CUT.length; k++) if (s >= CUT[k]) return k; return 6; };
/* the ramp by the light's colour; between them an ordered dither, so the change from fire to rune light is a crisp blend */
export function rampFor(R, w, c, x, y){ const s = w + c || 1e-6, sh = c/s;
  if (sh > .64) return R.cold; if (sh < .3) return R.warm;
  if (sh > .6) return bayer(x, y) < (sh - .6)/.04 ? R.cold : R.mid; if (sh < .34) return bayer(x, y) < (.34 - sh)/.04 ? R.warm : R.mid; return R.mid; }
export const pick = (ramp, i) => hex(ramp[Math.max(0, Math.min(ramp.length - 1, i))]);

/* ---- the Company, as the start page first drew them (3523b84): masks by kin */
const KIN = {knight: 'paladin', paladin: 'paladin', cleric: 'mage', berserker: 'berserker', ranger: 'ranger', rogue: 'ranger', mage: 'mage', warlock: 'mage', bard: 'ranger'};
export const kinOf = c => KIN[c] || 'paladin';
export const companyKinds = info => ((info.company && info.company.length) ? info.company : [{cls: 'paladin'}, {cls: 'ranger'}, {cls: 'mage'}, {cls: 'berserker'}]).slice(0, 4).map(m => kinOf(m.cls));
/* seated at the table, facing us with the fire behind (30 x 52) */
export function founder(kind){ const w = 30, h = 52, M = new Mask(w, h), cx = 15;
  M.ell(cx, 34, 9.5, 8); M.rect(cx - 9.5, 34, 19, 18);
  if (kind === 'paladin'){ M.ell(cx, 22, 6, 7); M.rect(cx - 6, 22, 12, 8); M.ell(cx - 10, 31, 6, 4); M.ell(cx + 10, 31, 6, 4); M.seg(cx, 15, cx + 3, 6, 1.2); M.seg(cx + 3, 6, cx + 8, 4, 1.3); M.ell(cx - 13, 40, 5, 9); }
  if (kind === 'ranger'){ M.poly([[cx - 7, 28], [cx - 6, 18], [cx + 1, 11], [cx + 7, 20], [cx + 7, 28]]); M.seg(cx + 9, 2, cx + 12, 44, .8); M.seg(cx + 9, 2, cx + 13, 8, .7); M.rect(cx - 12, 36, 3, 10); }
  if (kind === 'mage'){ M.ell(cx, 23, 5.5, 6); M.poly([[cx - 12, 19], [cx + 12, 19], [cx + 11, 16], [cx + 3, 15], [cx + 1, 1], [cx - 4, 14], [cx - 11, 16]]); M.poly([[cx - 4, 26], [cx + 4, 26], [cx, 36]]); M.seg(cx - 12, 0, cx - 12, 52, .8); }
  if (kind === 'berserker'){ M.ell(cx, 22, 6, 6.5); M.ell(cx, 18, 8, 5); M.seg(cx - 6, 20, cx - 8, 33, 1.4); M.seg(cx + 6, 20, cx + 8, 33, 1.4); M.ell(cx, 31, 13, 6);
    M.seg(cx + 13, 6, cx + 12, 48, 1); M.poly([[cx + 13, 5], [cx + 20, 3], [cx + 21, 14], [cx + 13, 12]]); M.poly([[cx + 12, 6], [cx + 7, 7], [cx + 7, 12], [cx + 12, 11]]); }
  return M; }
/* on the steps, seen from behind (14 x 26) */
export function companyBack(kind){ const w = 14, h = 26, M = new Mask(w, h), cx = 7;
  M.ell(cx, 6, 3.2, 3.6); M.poly([[cx - 4, 9], [cx + 4, 9], [cx + 6, 24], [cx - 6, 24]]); M.rect(cx - 3, 24, 2, 2); M.rect(cx + 1, 24, 2, 2);
  if (kind === 'paladin'){ M.ell(cx, 4, 3.6, 3.4); M.ell(cx - 4.5, 10, 2.5, 2); M.ell(cx + 4.5, 10, 2.5, 2); M.ell(cx, 15, 4.5, 5); }
  if (kind === 'ranger'){ M.poly([[cx - 3, 8], [cx, 1], [cx + 3, 8]]); M.seg(cx + 3, 9, cx + 5, 2, .7); M.seg(cx + 4, 9, cx + 6, 3, .6); }
  if (kind === 'mage'){ M.poly([[cx - 6, 4], [cx + 6, 4], [cx + 1, 0], [cx - 1, 0]]); M.poly([[cx - 2, 4], [cx + 2, 4], [cx + 1, 0], [cx, 0]]); M.seg(cx - 6, 0, cx - 6, 26, .6); }
  if (kind === 'berserker'){ M.ell(cx, 5, 4, 3.5); M.seg(cx - 4, 22, cx + 5, 3, .7); M.poly([[cx + 3, 1], [cx + 8, 0], [cx + 8, 6], [cx + 4, 5]]); }
  return M; }
/* a figure painted as a dark shape lit at its edges: rims {side: 1 (right) | -1 (left), col, below (rows the rim reaches)}, a top rim, the body's two darks */
export function silhouette(M, o){ const B = new Buf(M.w, M.h);
  M.each((x, y) => { let c = hex(y > (o.split || M.h*.6) ? o.foot : o.body);
    if (o.chest && o.chest(x, y)) c = hex(o.chest(x, y));
    for (const r of o.rims || []){ if (y > r.below) continue; if (!M.at(x + r.side, y)) { c = hex(r.col); break; } if (r.col2 && !M.at(x + 2*r.side, y)) c = mix(c, hex(r.col2), .6); }
    if (o.top && !M.at(x, y - 1) && y < (o.topBelow || M.h)) c = hex(o.top);
    B.set(x, y, c); });
  return B.canvas(); }

/* ---- a small halo of stepped light round a flame (emissive, added; three crisp steps, a few pixels wide) */
const HALO = new Map();
export function halo(g, x, y, r, rgb, a){ if (a <= 0) return; const key = r + '|' + rgb; let c = HALO.get(key);
  if (!c){ const w = r*2 + 1, B = new Buf(w, w), col = rgb.split(',').map(Number);
    for (let yy = 0; yy < w; yy++) for (let xx = 0; xx < w; xx++){ const d = Math.hypot(xx - r, yy - r)/r; if (d >= 1) continue; const v = d < .34 ? 1 : d < .67 ? .55 : .25; if (d > .67 && bayer(xx, yy) > .5) continue;
      const i = (yy*w + xx)*4; B.d[i] = col[0]*v; B.d[i + 1] = col[1]*v; B.d[i + 2] = col[2]*v; B.d[i + 3] = 255; }
    c = B.canvas(); HALO.set(key, c); }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(c, Math.round(x - r), Math.round(y - r)); g.restore(); }
export { canvasOf, fbm };
