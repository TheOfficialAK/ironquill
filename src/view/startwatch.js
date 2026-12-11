/* The start page's backdrop at the hall by night (iq-m5-400; the user, 11 Dec, choosing it: "id like the wall walk"):
   the Watch on the Walls. The Company on the hall's wall walk, seen from behind, looking out over the moonlit realm: a
   low moon rising over the far range, stars, the near hills and a town's lights in the valley, the Unending far off once
   risen; the parapet's merlons in the hall's own taupe stone (view/starthall.js, the great hall's ramps), lit warm by the
   brazier and cold by the moon on every top edge; one of the hall's round towers under its slate cone at the left with
   the guild's banner, its slits lit. Live: stars, the banner, the fire and its sparks, the town's lights, the Company
   breathing. The Company's feet stand clear of the save's card. Built a step at a time and cached. View only. */
import { Buf, hex, mix, hash, fbm, bayer, dot, box, flame, halo, lightAt, pick, clamp, DARK, IRON, WOOD, masonry, courses, paintFlags, sky, stars, SW, SH } from './startbits.js';
import { HALLS, SLATES, unending, stageOf } from './starthall.js';
import { realCompany } from './startback.js';
import { cloth } from './bannerart.js';
export const WATCH_LAYERS = ['base'];
const HZ = 148, MT = 160, MB = 173, WB = 186;      // the horizon, the merlons' top, their foot (the parapet's top), the walk
const MX = [104, 128], MR = 12;                     // the moon, rising over the far range
const BZ = [126, 174];                              // the brazier's bowl
const TX = 9, TRAD = 10, TTOP = 122, TIP = 98;      // the hall's round tower at the left: its axis, radius, wall top, cone's tip
const TOWN = [[30, 152], [33, 151], [36, 153], [28, 154], [40, 152], [96, 154], [99, 153], [70, 156]];
/* by the hall's stage (iq-m5-400, view/starthall.js stageOf): 0 the ruin's wall, some merlons fallen to stumps, the tower a
   broken shell with no cone or banner, only the brazier kept; 1 whole, no banner yet; 2 as drawn first; 3 a gilt band round the
   tower's cone besides its banner */
const broke = (i, st) => st === 0 && hash(i, 7, 71) < .4;
const merlonOf = st => (x, y) => { if (y < MT || y >= MB) return y >= MB && y < WB; const u = ((x + 4) % 22 + 22) % 22, i = Math.floor((x + 4)/22);
  return u < 13 && (!broke(i, st) || y >= MT + 6 + Math.round(4*fbm(x*.4, i, 72, 2))); };
const stumpTop = x => TTOP + 22 + Math.round(5*fbm(x*.35, 2, 73, 2));
const inTowerOf = st => (x, y) => Math.abs(x + .5 - TX) < TRAD && y >= (st === 0 ? stumpTop(x) : TTOP) && y < WB;
const inCone = (x, y) => y >= TIP && y < TTOP + 1 && Math.abs(x + .5 - TX) < (TRAD + 1.5)*(y - TIP)/(TTOP - TIP);
export function* buildWatch(info){
  const st = stageOf(info), merlon = merlonOf(st), inTower = inTowerOf(st);
  const B = new Buf(SW, SH), LT = [{x: BZ[0], y: BZ[1] - 6, r: 36, k: 1.3}, {x: 72, y: 330, r: 70, k: .28}, {x: MX[0], y: 60, r: 150, k: .32, cold: true}], light = (x, y) => lightAt(LT, x, y, 1);
  // the sky, the stars and the moon: a disc in steps with its maria, a stepped halo
  sky(B, 0, HZ + 2, ['#0c0a1c', '#121230', '#1b1d44', '#272b58', '#353c6c', '#46507e']); stars(B, HZ - 24, 90, 7);
  for (let y = -MR - 10; y <= MR + 10; y++) for (let x = -MR - 10; x <= MR + 10; x++){ const d = Math.hypot(x + .5, y + .5), px = MX[0] + x, py = MX[1] + y;
    if (d < MR){ const sh = (x + .5)*.04 - (y + .5)*.03 + 1 - d/MR*.4, m = fbm(x*.16 + 3, y*.16, 21, 3);
      let c = sh > .85 ? [250, 246, 226] : sh > .65 ? [232, 228, 214] : [206, 204, 200]; if (m > .58) c = mix(c, [168, 172, 196], .55); if (d > MR - 1) c = mix(c, [190, 196, 220], .5); B.set(px, py, c); }
    else if (d < MR + 9){ const q = d < MR + 3 ? .32 : d < MR + 6 ? .18 : .08; if (d > MR + 6 && bayer(px, py) > .5) continue; B.add(px, py, [120, 130, 190], q); } }
  yield;
  // the far range: each face a plane, lit on the moon's side, snow down the ridges, gullies in shade; the Unending beyond it
  if (info.tower) unending(B, 46, 140, 40, true);
  const PK = [[6, 18], [30, 26], [52, 15], [78, 24], [104, 12], [126, 22], [146, 16]], ridge = (x, s, base, amp) => base - Math.max(...PK.map(([px, h]) => h*amp/24 - Math.abs(x - px)*(.95 + .3*hash(px, 1, 3)))) - (fbm(x*.25, s, s, 2) - .5)*2;
  for (let x = 0; x < SW; x++){ const top = Math.round(ridge(x, 1.3, 150, 30)), sl = ridge(x + 1, 1.3, 150, 30) - ridge(x - 1, 1.3, 150, 30), lit = sl > .15, gully = fbm(x*.3, 4, 8, 2) > .62;
    for (let y = top; y < HZ + 4; y++){ const dep = y - top, snow = dep < 4 + 3*fbm(x*.2, y*.2, 5, 2) && top < 140;
      let c = snow ? (lit ? [196, 206, 238] : [112, 122, 168]) : lit ? (gully ? [52, 60, 100] : [66, 76, 120]) : (gully ? [30, 34, 64] : [40, 46, 82]);
      c = mix(c, [72, 82, 128], clamp((y - 132)/20, 0, .8)); B.set(x, y, c); } }
  yield;
  // the near hills and the valley: a rolling top edge, dark firs along it, a town's windows
  const hillTop = x => Math.round(149 - 5*fbm(x*.05, 9, 9, 3) - (x < 30 ? (30 - x)*.15 : 0));
  for (let x = 0; x < SW; x++){ const top = hillTop(x); for (let y = top; y < MB; y++){ let c = mix([34, 38, 70], [20, 22, 44], clamp((y - top)/12, 0, 1)); if (y === top) c = [64, 74, 118]; B.set(x, y, c); } }
  for (let k = 0; k < 40; k++){ const px = Math.floor(hash(k, 5, 61)*SW), base = hillTop(px) + 2, h = 4 + Math.floor(hash(k, 6, 61)*5);
    for (let y = 0; y < h; y++){ const w = Math.floor((h - y)/2.2); for (let x = -w; x <= w; x++) B.set(px + x, base - y, x > 0 ? [22, 24, 46] : (y === h - 1 || x === -w ? [70, 82, 124] : [36, 40, 70])); } }
  for (const [tx, ty] of TOWN){ B.set(tx, ty, [255, 196, 110]); B.add(tx, ty - 1, [120, 70, 20], .4); }
  yield;
  // the parapet: merlons and the wall's inner face in the hall's stone, the brazier warm on it, the moon on every top edge
  masonry(B, 0, MT, SW, WB, merlon, courses(5, 10, 0, MT, 3), light, HALLS, {gain: 1.15});
  for (let x = 0; x < SW; x++) for (let y = MT; y < WB; y++){ if (!merlon(x, y)) continue; if (!merlon(x, y - 1)){ B.tint(x, y, [180, 196, 236], .6); B.tint(x, y + 1, [140, 156, 210], .25); }
    if (!merlon(x - 1, y) && y < MB) B.tint(x, y, [150, 166, 220], .4); if (!merlon(x + 1, y) && y < MB) B.tint(x, y, DARK, .5); }
  for (let x = 0; x < SW; x++) B.tint(x, WB - 1, DARK, .5);
  yield;
  // the walk: flagstones of the same stone, the parapet's shade along its foot
  paintFlags(B, WB, SH, light, HALLS, 1.25, 52);
  for (let x = 0; x < SW; x++) for (let y = WB; y < WB + 3; y++) B.tint(x, y, DARK, .45 - (y - WB)*.13);
  yield;
  // the hall's round tower at the left: courses curving round it, the moon on its right flank, its slate cone and finial
  masonry(B, 0, TTOP, TX + TRAD + 1, WB + 6, (x, y) => inTower(x, y) || (y >= WB && y < WB + 6 && x < TX + TRAD - (y - WB)), (x, y) => y >= WB ? 'f' + Math.floor(x/7) : Math.floor((y - TTOP)/4) + ':' + Math.floor((x + (Math.floor((y - TTOP)/4) % 2)*3)/6),
    (x, y) => { const [w, c] = light(x, y), s = (x + .5 - TX)/TRAD; return [w*.6, c*(1 + .7*s)]; }, HALLS, {gain: 1.2});
  if (st === 0){ for (let x = 0; x < TX + TRAD; x++) B.set(x, stumpTop(x), [150, 164, 214]); }
  else { masonry(B, 0, TIP, TX + TRAD + 3, TTOP + 1, inCone, (x, y) => Math.floor((y - TIP)/3) + ':' + Math.floor((x + (Math.floor((y - TIP)/3) % 2)*2)/3), (x, y) => { const [w, c] = light(x, y), s = (x + .5 - TX)/TRAD; return [w*.35, c*(1 + .7*s)]; }, SLATES, {gain: 1.2});
  for (let y = TIP; y < TTOP + 1; y++) for (let x = 0; x < TX + TRAD + 3; x++) if (inCone(x, y) && !inCone(x + 1, y)) B.set(x, y, [150, 164, 214]);      // the moon on the cone's edge
  B.set(TX, TIP - 1, hex('#e8c060')); B.set(TX, TIP - 2, hex('#e8c060')); B.set(TX - 1, TIP - 1, hex('#a07a30'));
  if (st === 3) for (let x = 0; x <= TX + TRAD; x++){ B.set(x, TTOP, hex(x > TX ? '#e8c87a' : '#9a7a34')); if (inCone(x, TTOP - 1)) B.set(x, TTOP - 1, hex(x > TX ? '#b89048' : '#7a5a24')); }      // a gilt band round the cone's foot
  for (const sy of [128, 164]) for (let y = sy; y < sy + 5; y++) B.set(TX + 3, y, hex(y === sy ? '#ffe6a8' : '#f0a860'));      // the tower's slits, lit within
  }
  for (let y = st === 0 ? stumpTop(TX + TRAD - 1) : TTOP; y < WB; y++) B.tint(TX + TRAD - 1, y, [150, 166, 220], .3);
  yield;
  // the brazier: an iron bowl on a tripod, its coals; its pool of shade on the walk
  const [bx, by] = BZ;
  for (const [dx, fy] of [[-6, 196], [6, 196], [0, 198]]){ const n = fy - (by + 4); for (let k = 0; k <= n; k++) B.set(Math.round(bx + dx*k/n), by + 4 + k, pick(IRON, k < 3 ? 2 : 4)); }
  for (let y = by; y < by + 6; y++){ const hw = 8 - (y - by); for (let x = bx - hw; x <= bx + hw; x++){ let i = y === by ? 1 : 3; if (x === bx - hw && y > by) i = 2; if (x === bx + hw || y === by + 5) i = 5; B.set(x, y, pick(IRON, i)); } }
  for (let x = bx - 7; x <= bx + 7; x++) B.set(x, by - 1, hex(hash(x, by, 3) < .4 ? '#ffb03a' : hash(x, by, 4) < .5 ? '#c8402a' : '#6a1e1a'));
  for (let y = 194; y < 200; y++) for (let x = bx - 9; x <= bx + 9; x++) if (((x - bx)/9)**2 + ((y - 197)/2.6)**2 < 1) B.tint(x, y, DARK, .45);
  // the soft band behind the tagline
  for (let y = 92; y < 112; y++){ const a = .32*Math.sin((y - 92)/20*Math.PI); for (let x = 0; x < SW; x++) B.tint(x, y, [6, 6, 16], a); }
  return watchFrom(info, {base: B.canvas()}, {st});
}
export function watchFrom(info, L, data){ const st = data.st == null ? 2 : data.st;
  const ban = cloth(info.design || {div: 'plain', em: 'quill'}, info.cols || ['#1e2a5a', '#e8b04a'], 8, 18, 'hang');
  const people = realCompany(info, [46, 61, 76, 91], 195, () => ({lx: 1, night: true, rims: [{side: 1, col: '#ffb070', col2: '#8a4a36', below: 26}, {side: -1, col: '#9aaae0', col2: '#3a4270', below: 18}]}));
  return {id: 'watch', title: 'forge', tag: '#b4c4ee', band: [96, 210], parts: {L, data}, layers: [{c: L.base, live: 'all'}],
    live(which, g, t, dt, still){ const f = .5 + .5*(Math.sin(t*8.3)*.45 + Math.sin(t*13.1 + 1)*.25);
      // stars twinkling, the town's windows flickering now and then
      for (let k = 0; k < 6; k++){ const x = Math.floor(hash(k, 1, 99)*SW), y = Math.floor(hash(k, 2, 99)*118); dot(g, x, y, '#fffbe8', Math.max(0, Math.sin(t*1.7 + k*2.1))); }
      TOWN.forEach(([x, y], k) => { if (Math.sin(t*.7 + k*2.3) > .85) dot(g, x, y, '#5a3a40', .8); });
      // the banner on the tower, swaying a pixel down its fall
      const bw = ban.width, bh = ban.height; if (st >= 2) for (let y = 0; y < bh; y++){ const off = Math.round(Math.sin(t*1.6 - y*.35)*.7*(y/bh)); g.drawImage(ban, 0, y, bw, 1, TX - 4 + off, 138 + y, bw, 1); }
      // the fire, its glow and its sparks rising
      const [bx, by] = BZ; flame(g, bx - 3, by - 1, 7, 12, t + bx*.1, bx); flame(g, bx + 2, by - 1, 8, 16, t*1.1 + bx, bx + 1); flame(g, bx + 5, by - 1, 5, 9, t*.9, bx + 2);
      halo(g, bx, by - 6, 11, '255,150,70', .16 + .1*f);
      if (!still) for (let k = 0; k < 5; k++){ const p = (t*.6 + k/5) % 1, x = bx + Math.sin(t*2 + k*3)*3 + (hash(k, 4, 9) - .5)*8, y = by - 10 - p*34; dot(g, Math.round(x), Math.round(y), p < .5 ? '#ffd07a' : '#e0703a', 1 - p); }
      // the Company at the parapet: their shade on the walk, themselves breathing
      for (const p of people){ for (let k = 0; k < 5; k++) box(g, p.x + 6 - (bx - p.x)*.03*k, p.y + 32 + k, 10, 1, '#0e0b16', .3 - k*.05); g.drawImage(p.img, p.x, p.y + (still ? 0 : Math.round(Math.sin(t*1.1 + p.x)*.4))); }
    }};
}
