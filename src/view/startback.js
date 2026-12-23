/* The real Company seen from behind on the start page (iq-m5-400; the user, 11 Dec: the scene "should be relation to
   whats happening in-game for real"): each hero by their calling's kit (sim/classes.js CLASS_INFO colour), their own
   hair and build (view/herolook.js lookOf, from the name; a save's summary from before names were kept falls back to the
   calling), and what the calling carries. Lit by a key light from one side (lx -1 left, 1 right): by day in full colour,
   at night dark with rims of the given lights; in a lamplit town (o.lamp) in their own colours as the lanterns show them. View only. */
import { Buf, Mask, hex, mix } from './startbits.js';
import { lookOf, BUILDS } from './herolook.js';
import { CLASS_INFO } from '../sim/classes.js';
const rgb = s => s.split(',').map(Number);
const r4 = (c, cool = [30, 26, 48]) => [mix(c, [255, 250, 236], .28), c, mix(c, cool, .38), mix(c, [14, 11, 22], .66)];
const HAIR = {golden: [232, 190, 84], brown: [116, 78, 48], white: [232, 228, 220], flaxen: [230, 210, 150], grey: [170, 166, 160], black: [44, 36, 40], red: [176, 72, 44], auburn: [140, 62, 40], dark: [62, 44, 34], blond: [222, 194, 120]};
const STEEL = r4([150, 156, 176]), WOODR = r4([130, 92, 60]), SKIN = r4([214, 160, 124]), FUR = r4([132, 112, 92]), BOOT = r4([84, 60, 46]), GOLD = r4([226, 182, 86]), LEATH = r4([122, 80, 52]);
/* by lantern light (o.lamp, how near its warmth): each plane of the hero takes the light that falls on it, lit side first */
const LAMP = [[1, .8, .6], [.68, .54, .5], [.46, .4, .54], [.5, .46, .72]];
export function heroBack(m, o = {}){
  const L = lookOf(m.name || m.cls, m.cls), [bh, bw] = BUILDS[L.build] || [0, 0], cls = m.cls;
  const W = 22, H = 34, cx = 11, foot = H - 1, T = 25 + 2*bh, top = H - T, sw = 4 + bw*.7 + (cls === 'paladin' || cls === 'knight' || cls === 'berserker' ? .8 : 0);
  const kit = r4(rgb((CLASS_INFO[cls] || {col: '150,150,170'}).col)), hair = r4(HAIR[L.col] || HAIR.dark);
  const parts = [], P = (ramp, mk, flat) => { const M = new Mask(W, H); mk(M); parts.push({M, ramp, flat}); };
  const hy = top + 3.6, sy = top + 8, hem = foot - 4;
  // legs and boots
  P(BOOT, M => { M.rect(cx - 3, hem - 1, 2, foot - hem + 2); M.rect(cx + 1, hem - 1, 2, foot - hem + 2); });
  // the body under the cloak: plate for the front-liners, leather for the rest; arms at the sides
  const armR = cls === 'berserker' ? SKIN : cls === 'paladin' || cls === 'knight' ? STEEL : kit;
  P(armR, M => { M.seg(cx - sw, sy + 1, cx - sw - 1, sy + 9, 1.3); M.seg(cx + sw, sy + 1, cx + sw + 1, sy + 9, 1.3); });
  // the cloak or robe
  const robe = cls === 'mage' || cls === 'cleric' || cls === 'warlock';
  P(cls === 'berserker' ? LEATH : kit, M => { M.poly([[cx - sw + .5, sy], [cx + sw - .5, sy], [cx + sw + (robe ? 2.2 : 1.4), robe ? foot - 1 : hem], [cx - sw - (robe ? 2.2 : 1.4), robe ? foot - 1 : hem]]); });
  // shoulders: pauldrons, a fur mantle, a hood lying down
  if (cls === 'paladin' || cls === 'knight') P(STEEL, M => { M.ell(cx - sw + .5, sy + 1, 2.4, 1.8); M.ell(cx + sw - .5, sy + 1, 2.4, 1.8); });
  if (cls === 'berserker') P(FUR, M => M.ell(cx, sy + .5, sw + 1.2, 2.4));
  if (cls === 'ranger' || cls === 'cleric') P(cls === 'ranger' ? kit : kit, M => M.ell(cx, sy + 1, 3.6, 2.2));
  // the head: hair (or a helm or a raised hood)
  const hooded = cls === 'rogue' || cls === 'warlock', helm = cls === 'knight';
  P(helm ? STEEL : hooded ? kit : hair, M => { M.ell(cx, hy, 3.2, 3.5); M.rect(cx - 1, hy + 3, 3, 2); if (hooded) M.poly([[cx - 4, hy + 1], [cx + 4, hy + 1], [cx + 5, sy + 3], [cx - 5, sy + 3]]); });
  if (!helm && !hooded){ const s = L.hair;
    if (s === 'spiky') P(hair, M => { for (const dx of [-3, -1, 1, 3]) M.poly([[cx + dx - 1.2, hy - 1], [cx + dx + 1.2, hy - 1], [cx + dx + (dx > 0 ? 1 : -1), hy - 5]]); });
    if (s === 'long') P(hair, M => M.poly([[cx - 3.2, hy], [cx + 3.2, hy], [cx + 3, sy + 6], [cx - 3, sy + 6]]));
    if (s === 'tied') P(hair, M => { M.ell(cx, hy + 3.4, 1.2, 1.2); M.seg(cx, hy + 4, cx + .5, sy + 4, .8); });
    if (s === 'braids') P(hair, M => { M.seg(cx - 2.2, hy + 2, cx - 3, sy + 7, .9); M.seg(cx + 2.2, hy + 2, cx + 3, sy + 7, .9); }); }
  // what each calling carries on the back or in hand (drawn over: nearest to us)
  if (cls === 'paladin' || cls === 'knight') P(cls === 'paladin' ? GOLD : STEEL, M => M.poly([[cx - 3.6, sy + 2], [cx + 3.6, sy + 2], [cx + 3.4, sy + 8], [cx, sy + 12.5], [cx - 3.4, sy + 8]]), 'shield');
  if (cls === 'paladin') P(r4([244, 240, 228]), M => { M.rect(cx, sy + 3, 1, 8); M.rect(cx - 2, sy + 5, 5, 1); });
  if (cls === 'ranger'){ P(LEATH, M => M.seg(cx + 2.5, sy - 1, cx - 1.5, sy + 9, 1.2)); P(r4([236, 232, 220]), M => { M.rect(cx + 2, sy - 3, 1, 2); M.rect(cx + 4, sy - 2, 1, 2); });
    P(WOODR, M => { for (let y = sy - 4; y <= hem; y++){ const k = (y - (sy - 4))/(hem - sy + 4), x = cx - sw - 2.6 - Math.sin(k*Math.PI)*1.6; M.on(x, y); } }); }
  if (cls === 'mage' || cls === 'warlock'){ P(WOODR, M => M.seg(cx + sw + 2.2, top - 2, cx + sw + 2.2, foot, .6)); }
  if (cls === 'mage') P(kit, M => { M.ell(cx, hy - 1, 5.5, 1.2); M.poly([[cx - 3, hy - 1], [cx + 3, hy - 1], [cx + 1, top - 5], [cx - .5, top - 5]]); });
  if (cls === 'berserker') { P(WOODR, M => M.seg(cx - 5, sy + 13, cx + 5, top - 3, .7)); P(STEEL, M => M.poly([[cx + 3, top - 4], [cx + 8, top - 6], [cx + 8.5, top + 1], [cx + 4.5, top + 1]])); }
  if (cls === 'rogue') P(STEEL, M => { M.seg(cx - 3, sy + 7, cx + 3, sy + 12, .5); M.seg(cx + 3, sy + 7, cx - 3, sy + 12, .5); });
  if (cls === 'cleric') { P(GOLD, M => { M.ell(cx, sy + 6, 2, 2); }); P(STEEL, M => M.seg(cx + sw + 1.5, sy + 7, cx + sw + 1.5, sy + 12, .8)); }
  if (cls === 'bard') { P(WOODR, M => { M.ell(cx - 1, sy + 7, 3, 3.2); M.seg(cx - 1, sy + 4, cx + 3, sy - 4, .6); }); P(kit, M => M.ell(cx, hy - 2.6, 3.8, 1.4)); }
  // composite: the last part over a pixel owns it
  const own = new Int16Array(W*H).fill(-1); parts.forEach((p, i) => p.M.each((x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) own[y*W + x] = i; }));
  const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H ? own[y*W + x] : -1, lx = o.lx || -1, night = !!o.night;
  const B = new Buf(W, H);
  for (let y = 0; y < H; y++){ const ext = new Map();
    for (let x = 0; x < W; x++){ const i = at(x, y); if (i < 0) continue; const e = ext.get(i) || [x, x]; e[1] = x; ext.set(i, e); }
    for (let x = 0; x < W; x++){ const i = at(x, y); if (i < 0) continue; const p = parts[i], [a, b] = ext.get(i), mid = (a + b)/2, hw = Math.max(1, (b - a)/2), t = (x - mid)/hw*lx;
      let k = 1; if (t > .45) k = 0; else if (t < -.35) k = 2;
      const up = at(x, y - 1), dn = at(x, y + 1), sideIn = at(x - lx, y), sideOut = at(x + lx, y);
      if (dn !== i && dn >= 0 && parts[dn] && dn < i) {} // nothing
      if (sideIn !== i && sideIn > i) k = Math.max(k, 2);      // a seam where a nearer part covers us
      if (at(x, y + 1) < 0 || at(x - lx, y) < 0) k = 3;          // the shadow side's edge and the foot: the dark outline
      if (up !== i && up >= 0 && up > i) k = Math.min(3, k + 1);  // under a nearer part: its shade
      if (night) k = Math.min(3, k + 1);
      let c = p.ramp[k];
      if (o.lamp){ const T = LAMP[k], q = k < 3 ? o.lamp : 1; c = [c[0]*T[0]*q, c[1]*T[1]*q, c[2]*T[2]*q]; if (y < top + 20){ if (sideOut < 0) c = mix(c, [255, 196, 122], .38*o.lamp); else if (sideIn < 0) c = mix(c, [128, 146, 214], .5); } }
      else if (night){ c = mix(c, [16, 13, 26], .55); for (const r of o.rims || []){ if (y > r.below + top) continue; if (at(x + r.side, y) < 0){ c = hex(r.col); break; } if (r.col2 && at(x + 2*r.side, y) < 0) c = mix(c, hex(r.col2), .55); } }
      else if (sideOut < 0 && t > .3) c = mix(c, [255, 244, 214], .35);      // the sun's edge
      if (up < 0 && !night && !o.lamp) c = mix(c, [255, 248, 230], .2);
      B.set(x, y, c); } }
  return {img: B.canvas(), w: W, h: H, foot: foot};
}
/* the Company in a row: xs are their centres, foot the ground line */
export function realCompany(info, xs, foot, o){ const C = (info.company || []).slice(0, 4);
  return C.map((m, i) => { const h = heroBack(m, typeof o === 'function' ? o(i) : o); return {img: h.img, x: Math.round(xs[i] - 11), y: foot - h.foot, m}; }); }
