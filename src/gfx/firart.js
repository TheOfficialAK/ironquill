/* Firs, spruces and pines drawn bough by bough (the owner, 29 Dec, of the snowy road: "these trees look sticker"). The old
   ones were four smooth triangles on a post. Here each tree is a trunk with some forty boughs set round it at uneven
   heights: every bough droops, turns up at its tip and hangs with needles; the far ones are laid first and dark, the lower
   before the upper, each throwing its shade on what is under it, so the inside is nearly black and the sky shows through
   the gaps. The light comes from the upper left like everything else's. In snow each bough carries its own lumps on its
   upper side and hangs lower for it; the foot stands in its roots, in a ring of fallen needles or a drift with a hollow.
   Pure pixels, no dice: the same tree every time. Painted once onto the painted sheet as the pictures load
   (gfx/tabletop.js paintedSheet) under the names below, so every view, shadow and check reads them as any sprite. */
import { drift } from './leafart.js';
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/* needles from the dark inside to the lit tips; snow from its blue shade to the sun; bark; dead twigs; fallen needles */
const NEEDLE = ['#0e1e1c', '#142b2b', '#1a3a33', '#25503f', '#38694a', '#558453', '#7b9f60'].map(hex);
const SNOW = ['#6c83a8', '#93a9c6', '#bccde0', '#dde8f2', '#f6fafd'].map(hex);
const BARK = ['#1d1416', '#33231f', '#4d352a', '#6b4b38'].map(hex), TWIG = ['#2c2422', '#4b4039', '#6e6156'].map(hex), LITTER = ['#3a2a20', '#543a28', '#704e33'].map(hex);
export const FIR_W = 46, FIR_H = 74, FIR_AX = 22, FIR_AY = 69;
/* the trees: h height, r reach of the lowest boughs, z0 where the boughs begin, n boughs, lean of the top in px, full how
   closely the needles hang; bare dead twigs under the boughs; snap a broken top; with a second tree close by */
export const FIRS = [
  {h: 60, r: 15.5, z0: 4, n: 46, lean: 1, full: 1, bare: 0},                                        // grown
  {h: 68, r: 17, z0: 15, n: 46, lean: -2, full: .84, bare: 6},                                      // old: its lower boughs dead
  {h: 35, r: 10.5, z0: 2, n: 27, lean: 0, full: 1.05, bare: 0},                                     // young
  {h: 57, r: 14, z0: 7, n: 40, lean: 9, full: .95, bare: 3},                                        // leaning
  {h: 66, r: 15.5, z0: 8, n: 40, lean: 1, full: .92, bare: 3, snap: 47},                            // its top broken off
  {h: 57, r: 13, z0: 4, n: 40, lean: -2, full: 1, bare: 0, dx: -5, with: {h: 38, r: 9.5, z0: 3, n: 27, lean: 2, full: 1, bare: 0, dx: 9, dy: 2}},      // a close pair
  {h: 65, r: 10.5, z0: 5, n: 46, lean: 0, full: 1, bare: 2}];                                       // a slim spire
export const firName = (look, snow) => `f_fir${look % FIRS.length}${snow ? 's' : ''}`;
const FULLTURN = Math.PI*2;
export function paintFir(look, snowy){
  const W = FIR_W, H = FIR_H, px = new Uint8ClampedArray(W*H*4), lev = new Int8Array(W*H).fill(-1);      // lev: how light a needle there is, -1 nothing, -2 not a needle
  const h2 = (a, b) => { let v = Math.imul(a + 17*look + 1, 374761393) ^ Math.imul(b + 11, 668265263); v = Math.imul(v ^ (v >>> 13), 1274126177); return ((v ^ (v >>> 16)) >>> 0)/4294967296; };
  const put = (x, y, c, l = -2) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = y*W + x; px[i*4] = c[0]; px[i*4 + 1] = c[1]; px[i*4 + 2] = c[2]; px[i*4 + 3] = 255; lev[i] = l; };
  const needle = (x, y, l) => { l = Math.max(0, Math.min(6, Math.round(l))); put(x, y, NEEDLE[l], l); };
  const dim = (x, y, by) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const l = lev[y*W + x]; if (l > 0) needle(x, y, Math.max(0, l - by)); };
  const one = (T, id) => { const cx = FIR_AX + (T.dx || 0), cy = FIR_AY + (T.dy || 0), top = T.snap || T.h, at = z => cx + T.lean*Math.pow(z/T.h, 1.6);
    foot(T, cx, cy, id);
    // the trunk, seen only where the boughs leave it
    for (let z = 0; z <= top; z++){ const w = Math.max(.5, (T.snap ? 2.8 : 2.1)*(1 - z/T.h)); for (let d = -Math.ceil(w); d <= Math.ceil(w); d++) if (Math.abs(d) <= w) put(at(z) + d, cy - z, BARK[Math.max(0, Math.min(3, d < 0 ? 2 + (h2(z, 3) > .6 ? 1 : 0) : d > .5 ? 0 : 1))]); }
    // the dead twigs low on the trunk
    for (let k = 0; k < T.bare; k++){ const z = 4 + (k + h2(id, 90 + k)*.7)*(T.z0 - 3)/T.bare, s = k % 2 ? 1 : -1, L = 3 + h2(id, 100 + k)*5; for (let t = 1; t <= L; t++){ put(at(z) + s*(1 + t), cy - z - Math.sin(t*.5)*1.1 + t*.22, TWIG[t < 2 ? 0 : s < 0 ? 2 : 1]); if (t > 2 && h2(k, t) > .7) put(at(z) + s*(1 + t), cy - z + 1 + t*.22, TWIG[1]); } }
    // the boughs: far ones first, then from the ground up
    const B = []; for (let k = 0; k < T.n; k++){ const u = Math.pow((k + h2(id, k)*.8)/T.n, .92), z = T.z0 + u*(T.h - T.z0 - 3); if (T.snap && z > T.snap - 3) continue;
      const a = k*2.399 + h2(id, 20 + k)*.9, L = (T.r*Math.pow(1 - (z - T.z0)/(T.h - T.z0), .86) + 1.4)*(.72 + h2(id, 40 + k)*.42); B.push({k, z, a, L, dep: Math.sin(a)}); }
    B.sort((p, q) => (p.dep < -.25 ? 0 : 1) - (q.dep < -.25 ? 0 : 1) || p.z - q.z);
    for (const b of B) bough(T, b, at, cy, id);
    if (T.snap){ const x = at(T.snap), y = cy - T.snap; for (let k = 0; k < 5; k++) put(x + (k > 2 ? 1 : 0) - (k === 0 ? 1 : 0), y - k + 1, k > 2 ? hex('#b98d5e') : BARK[2]); put(x - 1, y - 1, hex('#8d6644')); for (let t = 1; t < 7; t++) needle(x - 1 - t*.75, y + 3 - t*1.1, 3 + (t > 4 ? 1 : 0)); if (snowy){ put(x - 3, y, SNOW[3]); put(x - 5, y - 4, SNOW[4]); } }      // the splintered snag, and a side bough reaching up to take its place
    else for (let z = T.h - 4; z <= T.h + 1; z++){ const x = at(Math.min(z, T.h)); needle(x, cy - z, z > T.h - 2 ? 4 : 3); if (z === T.h - 3 || z === T.h - 1){ needle(x - 1, cy - z + 1, 5); needle(x + 1, cy - z + 1, 2); } }      // the leader
    if (snowy && !T.snap) put(at(T.h), cy - T.h - 1, SNOW[4]); };
  const bough = (T, b, at, cy, id) => { const far = b.dep < -.25, cs = Math.cos(b.a), L = b.L, x0 = at(b.z), y0 = cy - b.z, reach = cs*L, toward = b.dep*L*.42;      // (toward the eye: lower on the picture)
    const sag = L*(snowy ? .5 : .36)*(1.05 - b.z/T.h*.5), n = Math.max(3, Math.ceil(Math.abs(reach) + Math.abs(toward)*1.4 + sag*.6)), wide = far ? 0 : Math.max(0, b.dep)*(1 - Math.abs(cs))*L*.34, lit = -cs*(cs > 0 ? .95 : 1.2) + (far ? -1.5 : .5) + (b.z/T.h)*.6;      // (wide: a bough coming at the eye is seen as a fan, never as a line)
    const c0 = FIR_AX + (T.dx || 0), skirt = x => cy - 2.6 + 4.4*Math.sqrt(Math.max(0, 1 - Math.pow((x - c0)/(T.r*1.08), 2))) + h2(Math.round(x) + 40, id + 41)*2.4;      // (where the ground is under its reach: a ring round the stem, lower toward the eye, never a line)
    const P = []; for (let i = 0; i <= n; i++){ const t = i/n; P.push([x0 + reach*t, y0 + toward*t + sag*(t*1.55 - t*t*.75) - (t > .8 ? (t - .8)*L*(snowy ? .2 : .45) : 0), t]); }
    for (const q of P){ const low = skirt(q[0]) - 1.5; if (q[1] > low) q[1] = low + (q[1] - low)*.15; }      // (the lowest lie on the ground)
    // its shade on what is under it
    for (const [x, y, t] of P) for (let d = 2; d < 5 + L*.12; d++) dim(x + 1, y + d + 1, d < 4 ? 2 : 1);
    // the needles hanging from it, longest past the middle, ragged
    for (const [x, y, t] of P){ const i = Math.round(t*n), hang = Math.max(1, (1.1 + L*.27*Math.sin(Math.PI*Math.min(1, .16 + t*.8)))*T.full*(.55 + h2(b.k*31 + i, id + 5)*.75));
      if (t > .15 && h2(b.k*17 + i, id + 8) < .1) continue;      // a gap in it
      for (let e = -Math.round(wide*Math.sin(Math.PI*Math.min(1, .25 + t*.7))), m = -e; e <= m; e++) for (let d = 0; d <= hang - Math.abs(e)*.4; d++) if (y + d <= skirt(x + e)) needle(x + e + d*cs*.18 + (d > 1 && h2(b.k + i, d) > .72 ? Math.sign(cs || 1) : 0), y + d + Math.abs(e)*.45, 3.1 + lit - e*.3 - d*.95/Math.max(1, hang*.32) + t*.9 + (h2(b.k*7 + i, d + 60) - .5)*1.1); }
    { const e = P[P.length - 1]; needle(e[0] + Math.sign(reach || 1), e[1] - (snowy ? 0 : 1), 3.6 + lit); if (L > 7) needle(e[0] + Math.sign(reach || 1)*2, e[1] + (snowy ? 1 : -1), 3 + lit); }
    // the snow on it: lumps on its upper side, thickest where it lies flat, needles showing between
    if (snowy){ let on = h2(b.k, id + 70) > .3; for (const [x, y, t] of P){ const i = Math.round(t*n); if (h2(b.k*13 + i, id + 71) > (on ? .8 : .52)) on = !on; if (!on || t < .1) continue;
        const thick = far ? 1 : 1 + (h2(b.k + i, id + 72) > .35 ? 1 : 0) + (L > 9 && t > .3 && t < .85 && h2(b.k + i, id + 73) > .5 ? 1 : 0), l0 = 3.4 - Math.max(0, cs)*1.5 + (far ? -1.1 : 0) - Math.max(0, .35 - t)*2;
        if (wide >= 1) continue; for (let d = 0; d < thick; d++) put(x, y - thick + 1 + d, SNOW[Math.max(0, Math.min(4, Math.round(l0 + (d === 0 ? .7 : -1.1*d))))]); }
      if (wide >= 1) for (let j = 0; j < 2; j++){ const q = P[Math.round(n*(.3 + j*.42))], m = Math.max(1, Math.round(wide*(.62 + h2(b.k, id + 74 + j)*.4))), ox = Math.round((h2(b.k, id + 76 + j) - .5)*wide*1.3);      // a bough coming at the eye bears a pad or two, round, blue underneath
        for (let e = -m; e <= m; e++){ const T2 = Math.abs(e) === m ? 1 : 2; for (let d = 0; d < T2; d++) put(q[0] + ox + e, q[1] + d + (Math.abs(e) === m ? 1 : 0), SNOW[Math.max(1, 4 - d*2 - (e > m*.4 ? 1 : 0))]); } } } };
  // the foot: roots going into the ground, and a ring of fallen needles or a drift round a hollow
  const foot = (T, cx, cy, id) => { const R = 4.5 + T.r*.42;
    for (let y = -4; y <= 4; y++) for (let x = -Math.ceil(R) - 2; x <= R + 2; x++){ const d = Math.hypot(x/R, (y - .5)/(R*.4)) + (h2(x + 60, y + 30 + id) - .5)*.34, q = h2(x + 90, y + 70 + id);
      if (snowy) drift(put, cx, cy, x, y, d, q, R);
      else if (q < .78 - d*.62) put(cx + x, cy + y, LITTER[q < .12 ? 2 : x > 0 ? 0 : 1]); }
    for (const [dx, dy, l] of [[-3, 0, 2], [-2, 1, 2], [-2, 0, 3], [-3, 1, 1], [3, 0, 0], [2, 1, 0], [2, 0, 1], [0, 1, 1], [-1, 1, 2], [1, 1, 0], [1, 2, 0]]) if (!snowy || dy < 1) put(cx + dx, cy + dy, BARK[l]); };
  const T = FIRS[look % FIRS.length]; one(T, 1); if (T.with) one(T.with, 2);
  return {w: W, h: H, ax: FIR_AX, ay: FIR_AY, px}; }
