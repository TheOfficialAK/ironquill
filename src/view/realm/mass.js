/* The realm map's standing country painted as whole masses (the user, 15 Dec: "less like a bunch of stickers stuck on a
   wall ... 3D looking or just be drawn entirely ... instead of drawing 500 trees it's just a static 3D layers bunch of
   trees depending if there's a path through it or not").

   Once per chunk, when the chunk is baked (view/realmmap.js bakeSteps), and never a frame:
   - a forest's thick is one canopy: crowns on a jittered grid of world points, each a lit dome (a cone for the pines),
     the tallest crown at a point its surface, so the wood reads as one lumpy roof of leaves lit from the upper left, the
     crowns deeper in the wood older and taller (the back rows higher), its heart darker than its rim, its rim ragged
     crown by crown (never a ruled line), a wall of leaves and trunks where it drops to the ground in front, opening
     wherever a road, a trail, a river, a place or a site runs through (the same room the single trees kept);
   - a mountain range is one ridged mass: a ridged noise for the crests, lit and shaded faces, strata, scree, snow on the
     high ground where it is cold (lower in winter), foothills stepping down to the moor, passes opened where a road runs;
   - both throw one soft shadow down and to the right onto the ground.
   The heightfield is rendered front to back like a voxel landscape (each world point a column two screen pixels wide),
   and the pixels are cut into thin depth bands (MASS.band) that sort with the chunk's other pieces (a tree at the
   wood's edge, a crag, a house), so nothing stands wrongly in front or behind. Every band is a box on one sheet a chunk
   (412: a canvas each before): the 2D renderer draws them in the chunk's scenery layer; a WebGL renderer uploads the one
   sheet, or the heightfield itself (out.Z) for parallax.
   Everything is seeded by world position, so a crown or a ridge that crosses a chunk's border is the same crown on both
   sides. The single trees, rocks and bracken stay where the mass is not (the wood's rim, clearings, open country). */

export const MASS = {on: true, wood: true, peaks: true, band: 8, tile: 48, wind: true, G: 8, MG: 48, sheet: 512};      // (sheet: the width of the one canvas a chunk's bands are packed into, 412)

const PAL_LEAF = [['#2c4a22', '#3d6a2c', '#55893a', '#79ad4e'], ['#284020', '#355a28', '#4a7a32', '#6a9a42'], ['#3a4a22', '#566a2c', '#76883a', '#9aa652'],
  ['#5a3a1a', '#8a5222', '#b8722c', '#dca050'], ['#2a3a28', '#3a5236', '#4e6a46', '#6a8658'], ['#365a24', '#4f7e2e', '#70a042', '#9cc65e'],
  ['#4a1a14', '#7a2a1c', '#a8422a', '#d26c3a'], ['#5a4414', '#8a6c1e', '#b8962c', '#e2c452'], ['#30421e', '#486226', '#648432', '#88a648'],
  ['#3e4e46', '#5e7068', '#8ea29c', '#e6eef4'], ['#4a2e18', '#70462a', '#8e6036', '#aa7a46'], ['#3a5e26', '#4e8030', '#6ea03e', '#94c458'],
  ['#55703c', '#d2cac6', '#efe8e6', '#fffaf6'], ['#5a6a3a', '#d68aa4', '#eeb6c8', '#fde0ea'], ['#4a4a2e', '#62663a', '#7e8a46', '#a2b25e']];      // (view/realmart.js PAL.leaf, as numbers below)
const PAL_PINE = [['#1c3424', '#24442e', '#2f5a3a', '#40724a'], ['#1e3030', '#284040', '#365652', '#4a6e64']];
const BARE = ['#3a3034', '#54484a', '#6e6262', '#8e847e'];      // winter's twigs, a grey-purple haze over the wood, the floor showing through
const ROCK = ['#2e2b36', '#3e3a46', '#57525f', '#78727e', '#9c96a2', '#c0bac4'], SNOW = ['#9aa6be', '#b8c2d6', '#d8dfee', '#f2f5fb', '#ffffff'];
const UNDER = [18, 26, 16], TRUNK = [[58, 36, 22], [80, 54, 34]];
const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const LEAF = PAL_LEAF.map(p => p.map(rgb)), PINE = PAL_PINE.map(p => p.map(rgb)), TW = BARE.map(rgb), RK = ROCK.map(rgb), SW = SNOW.map(rgb);
const TONED = new Map();
const toned = (P, tone, k) => { if (!tone) return P; const key = k + '|' + tone; let o = TONED.get(key); if (o) return o;
  o = P.map(([r, g, b]) => tone < 0 ? [r*.86, g*.9, b*.96 + 6] : [r*1.08 + 6, g*1.05 + 2, b*.9]); TONED.set(key, o); return o; };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v/16 - .47);
const hsh = (a, b, c) => { let h = (a | 0)*374761393 + (b | 0)*668265263 + (c | 0)*2147483647; h = (h ^ (h >>> 13))*1274126177; h = h ^ (h >>> 16); return (h >>> 0)/4294967296; };
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a)/(b - a))); return t*t*(3 - 2*t); };
const segD = (x, y, x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, l2 = dx*dx + dy*dy || 1, t = Math.max(0, Math.min(1, ((x - x1)*dx + (y - y1)*dy)/l2)); return Math.hypot(x - x1 - t*dx, y - y1 - t*dy); };
// the light from the upper left of the screen, in world terms (screen (-1, -1) is world (-1.5, -.5)), raised

const LX = -.66, LY = -.22, LZ = .72;
// a range's light from the screen's left (its left faces lit, its right in shade, as the single peaks were drawn)
const MX = -.5, MY = .62;

/* the room a mass keeps: the distance (map pixels, capped at 40) from anything it must open round: a place, a site, a
   road or trail, a river, a crossing, a gate, a sight; 0 on a lake. E.obst is built by the bake with wide margins so a
   crown on a chunk's border is reckoned the same from both chunks */
function clearAt(E, x, y){
  const O = E.obst; let d = 40;
  for (const [cx, cy, r] of O.disc){ const q = Math.hypot(x - cx, y - cy) - r; if (q < d){ d = q; if (d <= 0) return 0; } }
  for (const [x1, y1, x2, y2, r] of O.seg){ if (Math.min(x1, x2) - r - 40 > x || Math.max(x1, x2) + r + 40 < x || Math.min(y1, y2) - r - 40 > y || Math.max(y1, y2) + r + 40 < y) continue; const q = segD(x, y, x1, y1, x2, y2) - r; if (q < d){ d = q; if (d <= 0) return 0; } }
  if (E.lakeAt(x, y) < 1.15) return 0;
  return d;
}

/* massOf(E): the chunk's masses. E: X0, Y0, CH, ox, oy (the scenery canvas's origin in screen space), W, H (its size),
   kindAt, regionAt, n, n2 (the world's noises), dens, obst, lakeAt, front (the places' fronts no mountain may hide),
   leaf (x, y, h, reg) -> PAL.leaf index or -1 bare, tone (x, y) -> -1 | 0 | 1, snowy (reg, y) for a wood, snowAt (x, y)
   for the ground, winter, cinderAsh (x, y) -> a pine wood burnt out towards the ash (left to its single trees).
   Returns null when the chunk holds none, else {bands, shadow, cover, Z, probe, sheen, ms} */
export function massOf(E){ const g = massSteps(E); let r; while (!(r = g.next()).done); return r.value; }
export function* massSteps(E){
  if (!MASS.on || (!MASS.wood && !MASS.peaks)) return null;
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const {X0, Y0, CH} = E, G = MASS.G, MG = MASS.MG, GX0 = X0 - MG, GY0 = Y0 - MG, N = (CH + 2*MG)/G + 1;
  // ---- the ground kinds on the world's own 4 px grid (as the bake samples them), a margin each way
  const FOREST = 1, PEAK = 2, kind = new Uint8Array(N*N); let anyF = false, anyP = false;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const x = GX0 + i*G, y = GY0 + j*G, k = E.kindAt(x, y);
    const v = (k === 'wood' || k === 'pines') && MASS.wood ? FOREST : k === 'peaks' && MASS.peaks ? PEAK : 0; kind[j*N + i] = v; if (v === FOREST) anyF = true; else if (v === PEAK) anyP = true; }
  if (!anyF && !anyP) return null;
  yield;
  // the depth into each (distance to the nearest cell not of it, map pixels, capped): the rim stays the single trees'
  const into = (want, cap) => { const out = new Float32Array(N*N), D1 = G, D2 = G*Math.SQRT2;      // (a two-pass chamfer distance, the grid's own)
    for (let i = 0; i < N*N; i++) out[i] = kind[i] === want ? cap : 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const k = j*N + i; let v = out[k]; if (!v) continue;
      if (i > 0) v = Math.min(v, out[k - 1] + D1); if (j > 0){ v = Math.min(v, out[k - N] + D1); if (i > 0) v = Math.min(v, out[k - N - 1] + D2); if (i < N - 1) v = Math.min(v, out[k - N + 1] + D2); } out[k] = v; }
    for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--){ const k = j*N + i; let v = out[k]; if (!v) continue;
      if (i < N - 1) v = Math.min(v, out[k + 1] + D1); if (j < N - 1){ v = Math.min(v, out[k + N] + D1); if (i < N - 1) v = Math.min(v, out[k + N + 1] + D2); if (i > 0) v = Math.min(v, out[k + N - 1] + D2); } out[k] = v; }
    return out; };
  const bil = A => (x, y) => { const u = Math.min(N - 1.001, Math.max(0, (x - GX0)/G)), v = Math.min(N - 1.001, Math.max(0, (y - GY0)/G)), i = u | 0, j = v | 0, fu = u - i, fv = v - j, k = j*N + i;
    return (A[k]*(1 - fu) + A[k + 1]*fu)*(1 - fv) + (A[k + N]*(1 - fu) + A[k + N + 1]*fu)*fv; };
  const clr = new Float32Array(N*N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const ix = j*N + i; if (!kind[ix]){ let near = false; for (let b = -2; b <= 2 && !near; b++) for (let a = -2; a <= 2; a++){ const q = (j + b)*N + i + a; if (j + b >= 0 && j + b < N && i + a >= 0 && i + a < N && kind[q]){ near = true; break; } } if (!near){ clr[ix] = 40; continue; } } clr[ix] = clearAt(E, GX0 + i*G, GY0 + j*G); }
  const clrAt = bil(clr);
  // ---- the forest's cover: inside the wood past its rim, thick enough (no clearing), clear of the ways
  let F = null, intoF = null;
  if (anyF){ const iF = into(FOREST, 40), Fg = new Float32Array(N*N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const ix = j*N + i; if (!iF[ix]) continue; const x = GX0 + i*G, y = GY0 + j*G, reg = E.regionAt(x, y), dq = E.dens(x, y), lo = reg === 'deepweald' ? .22 : .3;
      if (E.cinderAsh && E.cinderAsh(x, y)) continue;
      Fg[ix] = sstep(11, 20, iF[ix])*sstep(lo, lo + .12, dq)*sstep(3, 10, clr[ix])*sstep(1, 7, clrAt(x - 6, y - 6)); }
    F = bil(Fg); intoF = bil(iF); }
  // ---- the mountains' height: ridges and peaks, foothills stepping down, passes opened, never in front of a place
  let Hm = null;
  if (anyP){ const iP = into(PEAK, 40), Pg = new Float32Array(N*N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){ const ix = j*N + i; if (!iP[ix]) continue; const x = GX0 + i*G, y = GY0 + j*G; const wob = clr[ix] < 40 ? (E.n2(x/16 + 9, y/16 + 4, 2) - .2)*15 : 0;      /* (a foot that wanders, never a ruled line along a way) */
      let f = sstep(2, 36, iP[ix])*sstep(4, 26, clr[ix] - wob)*sstep(2, 22, clrAt(x - 14, y - 14) - wob);      // (lower in front of a way, so a road behind a range still shows)
      for (const z of E.front){ const wb = (E.n2(x/16 + 31, y/16 + 8, 2) - .5)*24, fy = y - z.y + wb, fx = Math.abs(x - z.x) + wb; if (fy > z.y0 && fy < z.y1 && fx < z.xr) f *= sstep(0, 1, Math.min(fy - z.y0, z.y1 - fy, z.xr - fx)/30); }
      Pg[ix] = f; }
    const foot = bil(Pg), n = E.n, n2 = E.n2;
    Hm = (x, y) => { const f = foot(x, y); if (f <= .001) return 0; const r1 = 1 - Math.abs(2*n(x/96 + 30, y/96, 2) - 1), r2 = 1 - Math.abs(2*n2(x/36 + 7, y/36 + 3, 2) - 1), pk = n2(x/70 + 51, y/70 + 19, 2), e = n(x/120, y/120, 3) + (1800 - y)/4000;
      const ridge = r1*r1*.74 + r2*r2*(.1 + .16*r1), big = 34 + Math.max(0, Math.min(1.2, e))*34 + sstep(.45, .75, pk)*44;      /* (a few great peaks along each crest and lower shoulders between, so the eye has somewhere to rest) */
      const v = f*(big*Math.pow(ridge, 1.9) + 2 + 2.4*n2(x/9, y/9, 2)*f); return v > 16 ? v : v - (1 - v/16)*13*n2(x/13 + 61, y/13 + 17, 2); }; }      /* (its foot runs out in spurs and hollows: a low slope's edge lay in one straight line down the screen) */
  yield;
  // ---- the crowns, on a jittered grid (6 map px), each with its height, radius, shape and colours
  const CS = 6, cr = new Map();
  const crown = (ci, cj) => { const key = ci*65536 + cj; let c = cr.get(key); if (c !== undefined) return c; c = null;
    const cx = (ci + .15 + hsh(ci, cj, 401)*.7)*CS, cy = (cj + .15 + hsh(cj, ci, 402)*.7)*CS, f = F ? F(cx, cy) : 0;
    if (f > .42 + (hsh(ci, cj, 403) - .5)*.34){ const reg = E.regionAt(cx, cy), kd = E.kindAt(cx, cy), deep = Math.min(1, Math.max(0, ((intoF ? intoF(cx, cy) : 0) - 14)/24)), h = hsh(ci, cj, 404), h3 = hsh(cj, ci, 405);
      const conifer = kd === 'pines' || reg === 'frostspine' || reg === 'rimefields' || reg === 'hoarfast' || (n2Stand(E, cx, cy) && h3 < .7);
      const snow = conifer ? E.snowy(reg, cy) : false, li = conifer ? -1 : E.leaf(cx, cy, h, reg);
      const P = conifer ? toned(PINE[h < .75 ? 0 : 1], E.tone(cx, cy), 'p' + (h < .4 ? 0 : 1)) : li < 0 ? TW : toned(LEAF[li], E.tone(cx, cy), 'l' + li);
      /* (a pine's own drawing is laid over this height below: here it is only the wood's dark floor of boughs) */
      const r = conifer ? 5.4 + h*1.4 : 3.7 + h*1.9, ht = (conifer ? 5 + h3*3 : 9.5 + h3*4.5) + deep*5.5 + (f - .5)*2;
      c = {cx, cy, r, ht, conifer, h, h3, lot: conifer && [[1, 0], [-1, 0], [0, 1]].some(q => hsh(ci + q[0], cj + q[1], 404) > h), P, snow, bare: !conifer && li < 0, rim: 1 - Math.min(1, (f - .42)/.4), deep}; }
    cr.set(key, c); return c; };
  // ---- the heightfield over the chunk and a margin upstream of the sun (for the shadows), with what made each point
  const SM = 26, ZX0 = X0 - SM, ZY0 = Y0 - 4, ZW = CH + SM + 4, ZH = CH + 8, Z = new Float32Array(ZW*ZH), WHO = new Int32Array(ZW*ZH).fill(-1), crowns = [];
  const crownId = new Map(); let any = false;
  for (let y = ZY0; y < ZY0 + ZH; y++){ const cj0 = Math.floor(y/CS);
    for (let x = ZX0; x < ZX0 + ZW; x++){ const zi = (y - ZY0)*ZW + (x - ZX0); let best = 0, who = -1;
      if (F && F(x, y) > .2){ const ci0 = Math.floor(x/CS);
        for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++){ const c = crown(ci0 + a, cj0 + b); if (!c) continue; const dx = x + .5 - c.cx, dy = y + .5 - c.cy, q = Math.sqrt(dx*dx + dy*dy)/c.r; if (q >= 1) continue;
          const z = c.conifer ? c.ht - q*4 : c.ht - q*q*4.8; if (z > best){ best = z; let id = crownId.get(c); if (id == null){ id = crowns.length; crowns.push(c); crownId.set(c, id); } who = id; } } }
      if (Hm){ const m = Hm(x, y); if (m > best && m > .6){ best = m; who = -2; } }
      Z[zi] = best; WHO[zi] = who; if (best > 0) any = true; } }
  if (!any) return null;
  yield;
  const zAt = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < ZX0 || y < ZY0 || x >= ZX0 + ZW || y >= ZY0 + ZH) return 0; return Z[(y - ZY0)*ZW + (x - ZX0)]; };
  // ---- render front to back into the scenery canvas's frame, keeping which depth wrote each pixel
  const W = E.W, H = E.H, ox = E.ox, oy = E.oy, px = new Uint8ClampedArray(W*H*4), dep = new Int32Array(W*H).fill(-1 << 30), topB = new Int32Array(W).fill(H);
  const snowAtC = new Map();
  const peakSnow = (x, y, z) => { const k = (x >> 3)*65536 + (y >> 3); let s = snowAtC.get(k); if (s === undefined){ s = E.snowAt(x, y) || y < 1500; snowAtC.set(k, s); } if (!s) return false;
    const line = (y < 1500 ? 24 : 34) - (E.winter ? 12 : 0) + (E.n2(x/11 + 5, y/11, 2) - .5)*14; return z > line; };
  const sheen = [];
  const dMin = X0 + Y0, dMax = X0 + Y0 + 2*CH - 2;
  for (let d = dMax; d >= dMin; d--){ if (d < dMax && ((dMax - d) & 63) === 0) yield;      // (412: the front-to-back render a step every 64 diagonals, so no step of a wooded chunk's bake is a long frame on a phone)
    const xa = Math.max(X0, d - (Y0 + CH - 1)), xb = Math.min(X0 + CH - 1, d - Y0);
    for (let x = xa; x <= xb; x++){ const y = d - x, zi = (y - ZY0)*ZW + (x - ZX0), z = Z[zi]; if (z <= 0) continue; const who = WHO[zi];
      const sx = x - y - ox, gyF = (x + y)/2 - oy, gy = Math.floor(gyF), top = Math.round(gyF - z);
      // the surface's light: a crown's own dome (or cone), a mountain's slope from its neighbours
      let col, side, tn = 0;
      if (who >= 0){ const c = crowns[who], dx = x + .5 - c.cx, dy = y + .5 - c.cy, q = Math.sqrt(dx*dx + dy*dy)/c.r, P = c.P;
        let nx, ny; if (c.conifer){ nx = dx/(q*c.r + .01)*.8; ny = dy/(q*c.r + .01)*.8; } else { nx = dx/c.r*1.35; ny = dy/c.r*1.35; }
        const nz = Math.sqrt(Math.max(.05, 1 - Math.min(.95, nx*nx + ny*ny)));      // (a dome's normal points out from its centre)
        let s = .56 + (LX*nx + LY*ny)*.6 + nz*LZ*.2 + c.rim*.1 - c.deep*.1;
        // the crevices between crowns (a neighbour nearly as high just past the edge) in shade
        if (q > .72){ const zo = Math.max(zAt(x + dx/q*.9, y + dy/q*.9), 0); if (zo > z - 1.2) s -= .28*(q - .72)/.28; }
        const bay = (BAYER[(sx & 3) + (((top) & 3) << 2)]*.3 + (hsh(x, y, 407) - .5)*.18)*(c.conifer ? .3 : 1);      /* (a pine is a clean dark cone: the leaf's dither made a wood of them green static) */
        s += bay; tn = s > .8 ? 3 : s > .5 ? 2 : s > .24 ? 1 : 0;
        col = P[tn];
        if (c.bare && hsh(x, y, 408) < .22) col = P[Math.max(0, tn - 1)];
        if (c.conifer) col = P[tn > 1 ? 1 : 0];
        side = (hz, colH) => { const k = hz/Math.max(1, colH); if (k < .34){ const tr = ((sx + (c.cx | 0)) % 3 === 0) && hsh(sx, c.cy | 0, 411) < .6; return tr ? TRUNK[k > .2 ? 1 : 0] : k < .12 ? UNDER : [UNDER[0] + 10, UNDER[1] + 16, UNDER[2] + 8]; }
          return P[k < .6 ? 0 : 1]; }; }
      else { /* broad faces: the slope read a few map pixels across, so a flank is one plane in light or shade with gullies down it, never a row of steps (fresh eyes read the steps as knitting) */
        const gx = (zAt(x + 3, y) - zAt(x - 3, y))/6, gyy = (zAt(x, y + 3) - zAt(x, y - 3))/6, nl = Math.hypot(gx, gyy, 1.1), nx = -gx/nl, ny = -gyy/nl, nz = 1.1/nl, steep = Math.hypot(gx, gyy);
        const gl = Math.hypot(gx, gyy) || 1, along = (x*gyy - y*gx)/gl, gully = E.n2(along/4.5 + 3, z/26 + (x + y)/90, 2), rough = (E.n(x/5 + 11, y/5, 2) - .5)*.18;
        let s = .47 + (nx*MX + ny*MY)*.62 + nz*.1 + (gully - .5)*.34*Math.min(1, steep) + rough; s = Math.max(.14, s) + BAYER[(sx & 3) + ((top & 3) << 2)]*.1;
        const rk = q => RK[q > .92 ? 5 : q > .74 ? 4 : q > .54 ? 3 : q > .34 ? 2 : 1], sw = q => SW[q > .74 ? 4 : q > .56 ? 3 : q > .38 ? 2 : q > .2 ? 1 : 0];
        const snow = peakSnow(x, y, z) && steep < 2.1 + (gully - .5)*3.4; tn = s > .54 ? 3 : 1;
        col = snow ? sw(s + .08) : rk(s);
        if (!snow && z < 9 && E.n2(x/7 + 2, y/7, 2) > .62) col = [col[0]*.82 + 12, col[1]*.9 + 18, col[2]*.78 + 6];      // the grass and heather up the lower slopes
        const base = col, dk = snow ? sw(s - .1) : rk(s - .16);
        side = (hz, colH) => colH > 5 && hz < colH*.3 ? dk : base; }      // (a true cliff darker at its foot; a slope's own steps keep its tone)
      for (let cx = sx; cx <= sx + 1; cx++){ if (cx < 0 || cx >= W) continue; const lim = Math.min(topB[cx] - 1, gy); if (top > lim) continue;
        const holes = who >= 0 && crowns[who].bare;      // (a bare wood's crowns are twigs: the floor shows through them here and there)
        for (let py = Math.max(0, top); py <= lim; py++){ const t = py - top, p = py*W + cx, o = p*4; let cc;
          if (holes && hsh(cx, py, 420) < (t <= 1 ? .3 : .45)) continue;
          if (t <= 1) cc = col; else { const hz = gy - py; cc = side(hz, gy - top); if (t === 2 && cc !== col) cc = [cc[0]*.7 + col[0]*.3, cc[1]*.7 + col[1]*.3, cc[2]*.7 + col[2]*.3]; }
          px[o] = cc[0]; px[o + 1] = cc[1]; px[o + 2] = cc[2]; px[o + 3] = 255; dep[p] = d; }
        let nt = top;
        // the silhouette: a dark line over a top that stands clear of what is behind it (by the world's own heights, so the
        // chunks agree along their borders)
        if (top >= 1 && top - 1 < topB[cx]){ const zb = zAt(x - 1, y - 1), tb = Math.round(gyF - 1 - zb); if (tb > top + 1){ const p = (top - 1)*W + cx, o = p*4; px[o] = 24; px[o + 1] = 28; px[o + 2] = 22; px[o + 3] = 210; dep[p] = d; nt = top - 1; } }
        if (nt < topB[cx]) topB[cx] = Math.max(0, nt);
        if (who >= 0 && tn === 3 && !crowns[who].conifer && top >= 0 && top < H) sheen.push(cx, top); } } }
  yield;
  /* the pines, each drawn as itself: tiers of boughs from a thin leader, lit from the left, dark under each tier, snow along
     the boughs in the cold (fresh eyes read the old canopy of cones as green static). Against the depth already written, so
     a ridge or a nearer pine stands in front of it; each belongs to the chunk its foot stands in */
  for (const c of crowns){ if (!c.conifer || c.lot || c.cx < X0 || c.cy < Y0 || c.cx >= X0 + CH || c.cy >= Y0 + CH) continue;
    const d = Math.floor(c.cx + c.cy), bx = Math.round(c.cx - c.cy - ox), by = Math.round((c.cx + c.cy)/2 - oy), Ht = Math.round(17 + c.h3*10 + c.deep*3), R = 4.6 + c.h*2, step = 5 + (c.h3*7 & 1), P = c.P;
    for (let t = 0; t < Ht; t++){ const k = t/Ht, u = (t % step)/step, hw = Math.round(R*(k*.78 + u*.34)), y = by - Ht + t; if (y < 0 || y >= H) continue; const last = t % step === step - 1 || t === Ht - 1;
      for (let i = -hw; i <= hw; i++){ const x = bx + i; if (x < 0 || x >= W) continue; const p = y*W + x; if (dep[p] > d) continue;
        const e = hw ? i/hw : 0; let cc = last && e > -.5 ? P[0] : e < -.35 ? P[3] : e < .2 ? P[2] : e < .7 ? P[1] : P[0]; if (e === 1 && t > 2) cc = UNDER;
        if (c.snow && !(last && e > -.6) && (t < 3 || u < .34 + (hsh(c.cx | 0, (t/step | 0)*31 + (i >> 1), 421) - .4)*.5) && e < .75) cc = SW[e < -.5 || t < 2 ? 3 : e < 0 ? 2 : e < .4 ? 1 : 0];
        const o = p*4; px[o] = cc[0]; px[o + 1] = cc[1]; px[o + 2] = cc[2]; px[o + 3] = 255; dep[p] = d; } }
    if (!c.snow && by - Ht >= 0 && bx >= 1 && bx < W) sheen.push(bx - 1, by - Ht + 4); }
  yield;
  // ---- the shadow on the ground, down and to the right (as shadowOf throws a sprite's): the ground at (x, y) is in the
  // shade of whatever stands up to 24 map pixels to its west higher than the sun's slope there
  const SH = new Uint8ClampedArray(W*H*4); let shAny = false;
  for (let y = Y0; y < Y0 + CH; y++){ let M = 0; const r0 = (y - ZY0)*ZW;      // (the highest reach of anything to the west, less the sun's slope: a running max along the row)
    for (let x = ZX0 + 1; x < X0 + CH; x++){ M = Math.max(Z[r0 + x - 1 - ZX0], M) - 1.05; if (M < 0) M = 0; if (x < X0 || M <= 0 || Z[r0 + x - ZX0] > 1) continue;
      const a = .42*Math.min(1, M/5 + .35), sx = x - y - ox, sy = Math.floor((x + y)/2 - oy);
      for (let cx = sx; cx <= sx + 1; cx++){ if (cx < 0 || cx >= W || sy < 0 || sy >= H) continue; const o = (sy*W + cx)*4; SH[o] = 20; SH[o + 1] = 16; SH[o + 2] = 34; SH[o + 3] = Math.max(SH[o + 3], a*255); shAny = true; } } }
  // ---- cut into depth bands, each a small plain canvas (its rows and columns only)
  // (each band cut again into tiles MASS.tile wide, so a band's canvas holds little but its own pixels: they are kept with
  // the chunk to hide a traveller behind a wood or a range)
  const B = MASS.band, nb = Math.floor((dMax - dMin)/B) + 1, TW_ = MASS.tile, nt = Math.ceil(W/TW_), bb = new Map();
  const bandOf = p => Math.max(0, Math.min(nb - 1, Math.floor((dep[p] - dMin)/B)));
  for (let p = 0; p < W*H; p++){ if (!px[p*4 + 3]) continue; const x = p % W, y = (p - x)/W, k = bandOf(p)*nt + Math.floor(x/TW_); let q = bb.get(k); if (!q) bb.set(k, q = [W, H, -1, -1]); if (x < q[0]) q[0] = x; if (y < q[1]) q[1] = y; if (x > q[2]) q[2] = x; if (y > q[3]) q[3] = y; }
  /* (412, the user's iPhone 19 Dec: the realm map made 106 to 562 canvases a second, all of them here, "CV BY REALM/MASS"):
     every band of the chunk packed into one sheet (shelves MASS.sheet wide, a pixel between), so a chunk makes one canvas
     for its masses, not one for each band and tile (a wooded chunk had hundreds), and on the graphics chip they are one
     picture, not hundreds filling its pages. A band is its box on the sheet (sx, sy, w, h): the same pixels, drawn from there */
  const boxes = [...bb].sort((p, q) => p[0] - q[0]).map(([k, [x0, y0, x1, y1]]) => ({b: Math.floor(k/nt), x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1, sx: 0, sy: 0}));
  const SHW = Math.max(TW_, Math.min(MASS.sheet, W)); let shx = 0, shy = 0, rowH = 0;
  for (const q of boxes.slice().sort((p, r) => r.h - p.h)){ if (shx + q.w > SHW){ shx = 0; shy += rowH + 1; rowH = 0; } q.sx = shx; q.sy = shy; shx += q.w + 1; if (q.h > rowH) rowH = q.h; }
  const bands = [];
  if (boxes.length){ const SHH = Math.max(1, shy + rowH), c = document.createElement('canvas'); c.width = SHW; c.height = SHH; const g = c.getContext('2d'), im = g.createImageData(SHW, SHH), D = im.data;      /* (drawlint: one sheet made once when its chunk is baked, kept with the chunk) */
    for (const q of boxes){ for (let y = q.y0; y < q.y0 + q.h; y++) for (let x = q.x0; x < q.x0 + q.w; x++){ const p = y*W + x; if (!px[p*4 + 3] || bandOf(p) !== q.b) continue; const o = ((q.sy + y - q.y0)*SHW + q.sx + x - q.x0)*4; D[o] = px[p*4]; D[o + 1] = px[p*4 + 1]; D[o + 2] = px[p*4 + 2]; D[o + 3] = px[p*4 + 3]; }
      bands.push({c, sx: q.sx, sy: q.sy, w: q.w, h: q.h, x: q.x0, y: q.y0, d: dMin + q.b*B + B/2, front: dMin + q.b*B + B}); }
    g.putImageData(im, 0, 0); }
  let shadow = null;
  if (shAny){ let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let p = 0; p < W*H; p++) if (SH[p*4 + 3]){ const x = p % W, y = (p - x)/W; if (x < x0) x0 = x; if (y < y0) y0 = y; if (x > x1) x1 = x; if (y > y1) y1 = y; }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h);      /* (drawlint: made once when its chunk is baked, kept with the chunk) */
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++){ const s = (y*W + x)*4, o = ((y - y0)*w + x - x0)*4; for (let k = 0; k < 4; k++) im.data[o + k] = SH[s + k]; }
    // soften: a box blur of the alpha, one pass
    const A0 = new Uint8ClampedArray(w*h); for (let i = 0; i < w*h; i++) A0[i] = im.data[i*4 + 3];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++){ let s = 0, k = 0; for (let b = -1; b <= 1; b++) for (let a = -2; a <= 2; a++){ const xx = x + a, yy = y + b; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; s += A0[yy*w + xx]; k++; } const o = (y*w + x)*4; im.data[o] = 20; im.data[o + 1] = 16; im.data[o + 2] = 34; im.data[o + 3] = s/k; }
    g.putImageData(im, 0, 0); shadow = {c, x: x0, y: y0}; }
  // ---- what the rest of the bake needs: where the mass stands (no single tree, rock or bush placed there), the
  // policing's points (the country is not open where a mass stands), the crowns' lit tops for the wind (sheen runs)
  const cover = (x, y) => zAt(x, y) > 2.5 || zAt(x + 2, y) > 2.5 || zAt(x, y + 2) > 2.5 || zAt(x - 2, y) > 2.5 || zAt(x, y - 2) > 2.5;
  const probe = []; for (let y = Y0 + 3; y < Y0 + CH; y += 6) for (let x = X0 + 3; x < X0 + CH; x += 6) if (zAt(x, y) > 2.5) probe.push([x, y]);
  const runs = []; { const s = sheen; const order = []; for (let i = 0; i < s.length; i += 2) order.push(s[i + 1]*W + s[i]); order.sort((a, b) => a - b);
    for (let i = 0; i < order.length;){ const p = order[i], y = Math.floor(p/W), x = p - y*W; let L = 1; while (i + L < order.length && order[i + L] === p + L && Math.floor(order[i + L]/W) === y) L++; runs.push(x, y, L); i += L; } }
  const ms = typeof performance !== 'undefined' ? performance.now() - t0 : 0;
  // (sorted by where the wind's bands cross them, so a frame visits only the runs a band lights: drawWind)
  const P = WIND.period, ord = []; for (let i = 0; i < runs.length; i += 3) ord.push([((runs[i]*.55 + runs[i + 1]) % P + P) % P, runs[i], runs[i + 1], runs[i + 2]]); ord.sort((a, b) => a[0] - b[0]);
  const sheenRuns = new Int16Array(ord.length*3), sheenKey = new Float32Array(ord.length); ord.forEach((q, i) => { sheenKey[i] = q[0]; sheenRuns[i*3] = q[1]; sheenRuns[i*3 + 1] = q[2]; sheenRuns[i*3 + 2] = q[3]; });
  return {bands, shadow, cover, Z: {a: Z, x0: ZX0, y0: ZY0, w: ZW, h: ZH}, probe, sheen: {runs: sheenRuns, key: sheenKey, length: ord.length}, ms, crowns: crowns.length};
}
/* a stand of pine in a lowland wood, by a slow noise (the groves of pine the single trees had: realmmap.js WOODS) */
function n2Stand(E, x, y){ return E.n2(x/150 + 61, y/150 + 23, 2) > .66; }

/* the wind over the canopy (a frame's only cost): a few soft bands of light rolling across the crowns' lit tops, laid as
   one fillRect a run that a band crosses. runs: the chunk's sheen (x, y, length in its scenery canvas), at sx, sy on
   the view; t the map's clock in seconds; k the day's light (0 at night: no sun, no sheen) */
export const WIND = {speed: 14, period: 170, width: 22, alpha: .22, col: 'rgb(236,240,186)'};
export function drawWind(c, S, sx, sy, vw, vh, t, k){
  if (!MASS.wind || !S || !S.length || k <= .02) return 0; const P = WIND.period, w = WIND.width, c0 = ((sx*.55 + sy - t*WIND.speed) % P + P) % P, lo = (P - c0) % P, R = S.runs, K = S.key; let n = 0;
  const first = v => { let a = 0, b = K.length; while (a < b){ const m = (a + b) >> 1; if (K[m] < v) a = m + 1; else b = m; } return a; };
  c.fillStyle = WIND.col;
  for (const [a0, a1] of lo + w <= P ? [[lo, lo + w]] : [[lo, P], [0, lo + w - P]])
    for (let i = first(a0); i < K.length && K[i] < a1; i++){ const x = R[i*3] + sx, y = R[i*3 + 1] + sy; if (y < 0 || y >= vh || x + R[i*3 + 2] < 0 || x >= vw) continue;
      const u = (K[i] + c0) % P, e = 1 - Math.abs(u/w*2 - 1);      // (soft at the band's two edges, brightest in its middle)
      c.globalAlpha = WIND.alpha*k*(e > .5 ? 1 : .5); c.fillRect(x, y, R[i*3 + 2], 1); n++; }
  c.globalAlpha = 1; return n;
}
