/* The start page's backdrop on the road (iq-m5-399s; the user, 11 Dec, choosing it, and "it should be relation to whats
   happening in-game for real"): the Waystone. The Company, seen from behind, walking down the road past a weathered
   standing stone and a signpost on a hilltop, an old oak framing the left; the valley below in strips of fields, a river,
   the guild's own great hall small on its rise as the game draws it (taupe stone, slate roof, copper louvres, round
   towers under cones, its banner), the snowy range behind and the Unending far off once it has risen. Three looks, by
   what the Company is doing: by day ('road'); by night ('waynight': moon and stars, the land grey-blue, the hall's
   windows lit, a lantern carried); camped by the road at night ('camp': a fire in a ring of stones, the firelight on the
   ground in steps, the Company at the fire). Live: clouds' shadows and birds by
   day, stars, the lantern and the fire's flames, sparks and smoke by night; the Company walking or breathing. Built a
   step at a time and cached. View only. */
import { Buf, Mask, hex, mix, hash, vnoise, fbm, bayer, dot, box, flame, halo, stepOf, pick, clamp, DARK, IRON, WOOD, SLATE, GRASS_D, sky, stars, stamp, SW, SH, K } from './startbits.js';
import { realCompany } from './startback.js';
export const WAY_LAYERS = ['base'];
const MOONW = [118, 118], MR = 8, FIRE = [44, 202];
const LEAF = ['#c8e07a', '#9cc45e', '#74a248', '#548238', '#3c622e', '#284424', '#182a1a'];
const BARK = ['#b49272', '#8e6c52', '#6c5040', '#4e3a32', '#382a28', '#241c1e', '#161014'];
const STONE = ['#e4dcd0', '#c4b8ac', '#9c9090', '#787078', '#585260', '#3c3846', '#24222e'];
const DIRT = ['#ead0a0', '#d2b080', '#b08e64', '#8c6c4e', '#6a503e', '#4a3830', '#2c2224'];
const CREST = 186;      // where the hilltop meets the valley behind
const road = y => { const t = clamp((SH - y)/(SH - CREST), 0, 1); return {cx: 70 + (1 - t)*6 + t*t*10, hw: 3 + (1 - t)*28}; };
export function* buildWay(info, mode = 'day'){
  const B = new Buf(SW, SH), night = mode !== 'day', camp = mode === 'camp';
  let skyAt = null;
  if (night){
    // the night sky, its stars, the moon low over the range at the right
    sky(B, 0, 156, ['#0b0a1c', '#10122e', '#171b40', '#20264e', '#2a325c', '#343e68', '#3e4a72']); stars(B, 128, 70, 23);
    for (let y = -MR - 8; y <= MR + 8; y++) for (let x = -MR - 8; x <= MR + 8; x++){ const d = Math.hypot(x + .5, y + .5), px = MOONW[0] + x, py = MOONW[1] + y;
      if (d < MR){ const sh = (x + .5)*.05 - (y + .5)*.04 + 1 - d/MR*.4, m = fbm(x*.2 + 3, y*.2, 21, 3); let c = sh > .85 ? [250, 246, 226] : sh > .65 ? [232, 228, 214] : [206, 204, 200]; if (m > .58) c = mix(c, [168, 172, 196], .55); B.set(px, py, c); }
      else if (d < MR + 8){ if (d > MR + 5 && bayer(px, py) > .5) continue; B.add(px, py, [120, 130, 190], d < MR + 3 ? .3 : .15); } }
    skyAt = B.d.slice(); } else {
  sky(B, 0, 156, ['#3e5ea8', '#4c6eb6', '#5e82c2', '#7498cc', '#8eb0d8', '#aac4e2', '#c6d8ea']);
  yield;
  // clouds, lit from the upper left
  const CC = ['#ffffff', '#e8eef8', '#c4cfe4', '#9eacca'];
  for (const [x, y, w, h, s] of [[6, 70, 40, 14, 3], [92, 60, 46, 16, 5], [64, 118, 28, 9, 9]]) stamp(B, K.cloudSprite(w, h, s, CC), x, y); }
  yield;
  // mountains: lit faces and shaded, snow on the tops, hazed into the sky
  const PK = [[10, 20], [34, 30], [58, 18], [84, 34], [110, 22], [136, 28]], ridge = x => 150 - Math.max(...PK.map(([px, h]) => h - Math.abs(x - px)*(1 + .25*hash(px, 1, 3)))) - (fbm(x*.25, 3, 3, 2) - .5)*2;
  for (let x = 0; x < SW; x++){ const top = Math.round(ridge(x)), lit = ridge(x + 1) < ridge(x - 1) ? false : true, sl = ridge(x - 1) - ridge(x + 1);
    for (let y = top; y < 158; y++){ const d = y - top, snow = d < 5 + 4*fbm(x*.3, y*.2, 4, 2) && top < 136; let c = snow ? (sl < 0 ? [250, 252, 255] : [176, 192, 226]) : sl < 0 ? [126, 140, 186] : [96, 108, 158];
      c = mix(c, [176, 196, 226], clamp((y - 130)/40, 0, .7)); B.set(x, y, c); } }
  yield;
  // the Unending, only once it has risen in this save (info.tower): a pale needle banded in gold, a light at its tip, far off
  if (info.tower){ const UX = 54, UB = 152; for (let y = 0; y < 52; y++){ const w = Math.max(1, Math.round(3.4 - y/18)), yy = UB - y; for (let x = -w; x < w; x++){ let c = y % 10 === 9 ? [220, 190, 110] : x < 0 ? [222, 216, 232] : [176, 170, 200]; B.set(UX + x, yy, mix(c, [176, 196, 226], .35)); } }
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) < 3) B.set(UX + x, UB - 54 + y, [255, 246, 216]); }
  yield;
  // the valley: patchwork fields in strips, hedges, the river winding, hazed with distance
  for (let y = 150; y < CREST + 10; y++) for (let x = 0; x < SW; x++){ const far = clamp((CREST - y)/40, 0, 1), fx = Math.floor((x + y*.7)/(9 + (y - 150)*.4)), fy = Math.floor((y - 150)/(3 + (y - 150)*.12));
    const tone = hash(fx, fy, 7), base = tone < .3 ? [170, 186, 92] : tone < .55 ? [130, 166, 82] : tone < .8 ? [104, 146, 76] : [208, 190, 116];
    let c = base; const nb = Math.floor((x + 1 + y*.7)/(9 + (y - 150)*.4)); if (nb !== fx || Math.floor((y + 1 - 150)/(3 + (y + 1 - 150)*.12)) !== fy) c = mix(c, [60, 92, 54], .7);
    B.set(x, y, mix(c, [170, 192, 220], far*.55)); }
  for (let y = 152; y < CREST + 6; y++){ const cx = 100 - (y - 152)*1.6 + Math.sin(y*.3)*6, w = .6 + (y - 152)*.05; for (let x = Math.floor(cx - w); x <= cx + w; x++) B.set(x, y, hash(x, y, 9) < .3 ? [230, 240, 252] : [134, 170, 214]); }
  yield;
  // the guild's great hall on its rise to the right, as the game draws it at the save's stage (here the grounds): taupe stone
  yield;
  // ranges, the long slate roof with its copper louvres, two round towers under slate cones at the door, the guild's banner
  const hc = hex((info.cols || ['#1e2a5a'])[0]), hg = hex((info.cols || ['#1e2a5a', '#e8b04a'])[1]), air = c => mix(c, [176, 196, 226], .3);
  for (let y = 0; y < 9; y++) for (let x = -16; x <= 16; x++) if (Math.abs(x) < 16 - y*.7 + fbm(x*.3, y, 3, 2)*2) B.set(92 + x, 162 - y, air(x < 0 ? [150, 170, 104] : [122, 146, 92]));
  const HX0 = 79, HX1 = 106, HW = 150, HE = 157;
  for (let y = 143; y < HW; y++){ const k = (y - 143)/(HW - 143); for (let x = Math.round(HX0 + 3 - k*3); x <= Math.round(HX1 - 3 + k*3); x++) B.set(x, y, air(y === 143 ? [150, 160, 196] : (x + y) % 3 === 0 ? [78, 88, 124] : [96, 106, 146])); }
  for (let y = HW; y < HE; y++) for (let x = HX0; x <= HX1; x++) B.set(x, y, air((x - HX0) % 5 === 2 && y > HW + 1 && y < HE - 2 ? [60, 66, 92] : x < 92 ? [190, 176, 156] : [160, 148, 134]));
  for (const lx of [84, 100]){ B.set(lx, 141, air([94, 174, 146])); B.set(lx + 1, 141, air([94, 174, 146])); B.set(lx, 142, air([110, 80, 60])); B.set(lx + 1, 142, air([110, 80, 60])); }
  for (const tx of [88, 96]){ for (let y = 145; y < HE; y++) for (let x = tx - 1; x <= tx + 1; x++) B.set(x, y, air(x < tx ? [196, 182, 160] : x > tx ? [150, 138, 126] : [176, 162, 144]));
    for (let y = 139; y < 145; y++){ const w = Math.floor((y - 139)/3); for (let x = tx - 1 - w; x <= tx + 1 + w; x++) B.set(x, y, air(x <= tx ? [112, 122, 162] : [80, 88, 126])); } }
  for (let y = HE - 4; y < HE; y++) for (let x = 91; x < 94; x++) B.set(x, y, air([70, 52, 44]));
  for (let y = 133; y < 139; y++) B.set(88, y, [80, 70, 70]); for (let x = 89; x < 92; x++) for (let y = 133; y < 136; y++) B.set(x, y, y === 134 && x === 90 ? hg : hc);
  for (let y = 160; y < CREST + 2; y++){ const t = (y - 160)/(CREST - 160), cx = 90 - t*18 + Math.sin(t*5)*5; for (let x = Math.floor(cx - t*1.5); x <= cx + t*1.5; x++) B.set(x, y, mix([226, 204, 160], [180, 190, 210], (1 - t)*.5)); }
  yield;
  // the hilltop: grass rolling up to the crest, its edge broken by tufts; the road over it
  for (let y = CREST - 6; y < SH; y++) for (let x = 0; x < SW; x++){ const edge = CREST - 3*fbm(x*.06, 1, 13, 2) - (hash(x, 0, 15) < .3 ? 1 : 0); if (y < edge) continue;
    const R = road(y), onRoad = Math.abs(x - R.cx) < R.hw - 1.4*fbm(x*.5, y*.4, 17, 2);
    if (onRoad){ const u = (x - R.cx)/R.hw, rut = Math.abs(Math.abs(u) - .45) < .08 && y > CREST + 10; let i = 1 + (u > .3 ? 1 : 0) + (rut ? 2 : 0) + (hash(x, y, 19) < .1 ? 1 : 0) + (y - CREST > 80 ? 1 : 0); B.set(x, y, pick(DIRT, clamp(i, 0, 6))); continue; }
    const g = fbm(x*.09, y*.12, 3, 3), d = y - edge; let i = g > .6 ? 1 : g > .45 ? 2 : 3; if (hash(x, y, 5) < .1) i++; if (d < 2) i = 0; i += Math.floor((y - CREST)/70);
    B.set(x, y, pick(GRASS_D, clamp(i, 0, 6))); if (hash(x, y, 7) < .01) B.set(x, y, hash(x, y, 8) < .5 ? [255, 236, 120] : [255, 255, 255]); }
  yield;
  // the waystone: a weathered standing stone with a rune cut in it, and the signpost beside it
  const WS = {x: 110, y: 168, w: 13, h: 34}, ws = (x, y) => { const u = (x + .5 - WS.x)/(WS.w/2), v = (y - WS.y)/WS.h; return v >= 0 && v <= 1 && Math.abs(u) < 1 - Math.max(0, .35 - v)*1.2 + (v > .9 ? .1 : 0); };
  for (let y = WS.y; y <= WS.y + WS.h; y++) for (let x = WS.x - 9; x <= WS.x + 9; x++){ if (!ws(x, y)) continue; const u = (x + .5 - WS.x)/(WS.w/2), f = Math.floor(fbm(x*.35, y*.22, 23, 2)*3);
    let i = u < -.45 ? 1 : u < .25 ? 2 : 4; if (!ws(x - 1, y) || !ws(x, y - 1)) i = Math.max(0, i - 1); if (!ws(x + 1, y)) i = 5; i += f > 1 ? 1 : 0; if (fbm(x*.2, y*.2, 25, 2) > .64) { B.set(x, y, pick(LEAF, 3 + (u > .2 ? 1 : 0))); continue; }
    B.set(x, y, pick(STONE, clamp(i, 0, 6))); }
  for (const [rx, ry] of [[0, 0], [1, 1], [2, 2], [1, 3], [0, 4], [0, 1], [0, 2], [0, 3], [2, 0], [2, 4]]) B.set(WS.x - 1 + rx, WS.y + 10 + ry, pick(STONE, 5));
  for (let y = WS.y + WS.h - 1; y < WS.y + WS.h + 3; y++) for (let x = WS.x - 2; x < WS.x + 14; x++) if (((x - WS.x - 5)/9)**2 + ((y - WS.y - WS.h - 1)/2.2)**2 < 1) B.tint(x, y, DARK, .35);
  yield;
  // the signpost: a post and three arms
  for (let y = 160; y < 204; y++){ B.set(126, y, pick(WOOD, 2)); B.set(127, y, pick(WOOD, 4)); }
  for (const [ay, dir, len] of [[164, -1, 14], [170, 1, 12], [176, -1, 10]]){ for (let x = 0; x < len; x++){ const xx = 126.5 + dir*(x + 1); for (let y = 0; y < 4; y++){ const tip = x >= len - 2 && (y === 0 || y === 3) && x === len - 1; if (tip) continue; B.set(xx, ay + y, pick(WOOD, y === 0 ? 1 : y === 3 ? 4 : 2)); } } }
  for (let x = 128; x < 137; x++) B.tint(x, 204, DARK, .3);
  yield;
  // the old oak on the left: a thick gnarled trunk, boughs, and its crown in clumps, each lit from the upper left with
  yield;
  // a dark core where the light cannot reach; the crown runs off the frame so the tree frames the view
  const TR = new Mask(SW, SH); TR.poly([[-2, 320], [-2, 170], [4, 150], [12, 146], [20, 158], [22, 210], [30, 320]]);
  TR.seg(12, 152, 34, 118, 3); TR.seg(6, 152, -4, 108, 3); TR.seg(28, 126, 52, 112, 2); TR.seg(18, 136, 26, 96, 2.2);
  TR.each((x, y) => { const lit = !TR.at(x - 1, y) ? 1 : !TR.at(x + 1, y) || !TR.at(x + 2, y) ? 5 : 3, ridge = Math.floor((x + Math.sin(y*.15)*2)/3) % 2; B.set(x, y, pick(BARK, clamp(lit + ridge + (hash(x, Math.floor(y/4), 27) < .2 ? 1 : 0), 0, 6))); });
  for (let y = 302; y < 320; y++) for (let x = 24; x < 48; x++) if (hash(x, y, 37) < .4) B.set(x, y, pick(BARK, 4));
  const CL = [[-6, 70, 22, 18], [16, 84, 20, 15], [40, 100, 18, 12], [-8, 104, 18, 16], [24, 112, 16, 10], [56, 112, 11, 8], [4, 124, 14, 9], [36, 74, 14, 10], [-4, 138, 10, 8]];
  const crown = new Float32Array(SW*SH).fill(-1);
  for (const [cx, cy, rx, ry] of CL) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++){ if (x < 0 || y < 0 || x >= SW) continue; const dx = (x + .5 - cx)/rx, dy = (y + .5 - cy)/ry, n = (fbm(x*.35, y*.35, 29, 2) - .5)*.7; const r = dx*dx + dy*dy; if (r > 1 + n) continue;
    const l = -dx*.55 - dy*.85 - r*.35 + (fbm(x*.3, y*.3, 31, 3) - .5)*.9; crown[y*SW + x] = Math.max(crown[y*SW + x], l + 2); }
  for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++){ const v = crown[y*SW + x]; if (v < 0) continue; const l = v - 2; let i = l > .55 ? 0 : l > .15 ? 1 : l > -.25 ? 2 : l > -.6 ? 3 : l > -.9 ? 4 : 5;
    if (crown[y*SW + x + 1] < 0 && x + 1 < SW) i = Math.min(6, i + 1); if (y > 0 && crown[(y - 1)*SW + x] < 0) i = Math.max(0, i - 1); if (hash(x, y, 33) < .07) i++;
    B.set(x, y, pick(LEAF, clamp(i, 0, 6))); }
  for (let y = 214; y < 244; y++) for (let x = 20; x < 84; x++) if (((x - 50)/34)**2 + ((y - 228)/11)**2 < 1 && fbm(x*.2, y*.3, 35, 2) > .4) B.tint(x, y, [30, 40, 50], .3);
  yield;
  if (night){
    // by night: all but the sky under the moon, the stone and grass grey-blue; the hall's windows and the far town lit
    for (let i = 0, n = SW*SH*4; i < n; i += 4){ if (B.d[i] === skyAt[i] && B.d[i + 1] === skyAt[i + 1] && B.d[i + 2] === skyAt[i + 2]) continue;
      const r = B.d[i], g = B.d[i + 1], b = B.d[i + 2], l = .3*r + .59*g + .11*b; B.d[i] = Math.round(r*.28 + l*.12 + 6); B.d[i + 1] = Math.round(g*.3 + l*.17 + 9); B.d[i + 2] = Math.round(b*.38 + l*.3 + 24); }
    for (let x = 81; x < 105; x += 5) if (x < 90 || x > 94){ B.set(x, 152, [255, 210, 130]); B.set(x, 153, [230, 150, 80]); }
    if (info.tower) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (Math.abs(x) + Math.abs(y) < 2) B.set(54 + x, 98 + y, [255, 240, 200]);
    yield; }
  if (camp){
    // the camp beside the road: a ring of stones round the fire, its logs; the firelight on the ground in steps
    const [fx, fy] = FIRE;
    for (let y = 150; y < SH; y++) for (let x = 0; x < SW; x++){ const i = (y*SW + x)*4; if (skyAt && B.d[i] === skyAt[i] && B.d[i + 1] === skyAt[i + 1]) continue;
      const d = Math.hypot((x - fx)*.8, (y - fy)*1.6), q = 1 - d/52; if (q <= 0) continue; const s = q*q + (bayer(x, y) - .5)*.12, k = s > .5 ? .5 : s > .28 ? .32 : s > .12 ? .18 : s > .04 ? .08 : 0; if (k) B.add(x, y, [255, 150, 70], k); }
    for (let a = 0; a < 12; a++){ const x = Math.round(fx + Math.cos(a/12*Math.PI*2)*6), y = Math.round(fy + 1 + Math.sin(a/12*Math.PI*2)*2.2); B.set(x, y, pick(STONE, a > 6 ? 1 : 3)); B.set(x + 1, y, pick(STONE, 4)); }
    for (const [dx, dy] of [[-4, -1], [3, 1]]) for (let k = -3; k <= 3; k++) B.set(fx + k + dx*0, fy + Math.round(k*dy*.4), pick(WOOD, 3 + (k > 0 ? 1 : 0)));
    yield; }
  // the soft band behind the tagline
  for (let y = 92; y < 112; y++){ const a = (night ? .32 : .28)*Math.sin((y - 92)/20*Math.PI); for (let x = 0; x < SW; x++) B.tint(x, y, night ? [6, 6, 16] : [30, 40, 70], a); }
  return wayFrom(info, {base: B.canvas()}, {mode});
}
export function wayFrom(info, L, data){ const mode = data.mode || 'day', night = mode !== 'day', camp = mode === 'camp';
  const xs = camp ? [62, 75, 88, 101] : [62, 73, 84, 95], foot = camp ? 199 : 195;
  const people = realCompany(info, xs, foot, () => !night ? {lx: -1} : camp ? {lx: -1, night: true, rims: [{side: -1, col: '#ffb070', col2: '#8a4a36', below: 26}, {side: 1, col: '#9aaae0', col2: '#3a4270', below: 18}]}
    : {lx: 1, night: true, rims: [{side: 1, col: '#9aaae0', col2: '#3a4270', below: 18}, {side: -1, col: '#ffc890', col2: '#7a4a36', below: 24}]});
  return {id: camp ? 'camp' : night ? 'waynight' : 'road', title: 'forge', tag: night ? '#b4c4ee' : '#fff2d0', band: [96, 210], parts: {L, data}, layers: [{c: L.base, live: 'all'}],
    live(which, g, t, dt, still){
      if (!night){
        // a cloud's shadow drifting over the fields; birds
        const cs = (t*4) % 220 - 60; g.save(); g.globalAlpha = .18; g.fillStyle = '#1a2440'; for (let y = 156; y < 186; y++){ const w = 18 + Math.sin(y*.4)*4; g.fillRect(Math.round(cs - w), y, Math.round(w*2), 1); } g.restore();
        for (let k = 0; k < 3; k++){ const x = (t*6 + k*20) % 160 - 10, y = 100 + k*6 + Math.sin(t + k)*2, w = Math.sin(t*8 + k) > 0; dot(g, x, y, '#2e3450'); dot(g, x - 1, y - (w ? 1 : 0), '#2e3450'); dot(g, x + 1, y - (w ? 1 : 0), '#2e3450'); } }
      else for (let k = 0; k < 5; k++){ const x = Math.floor(hash(k, 1, 97)*SW), y = Math.floor(hash(k, 2, 97)*120); if (x > 60) dot(g, x, y, '#fffbe8', Math.max(0, Math.sin(t*1.5 + k*2.3))); }
      if (camp){ const [fx, fy] = FIRE, f = .5 + .5*(Math.sin(t*8.3)*.45 + Math.sin(t*13.1 + 1)*.25);
        flame(g, fx - 3, fy - 1, 6, 10, t + fx*.1, fx); flame(g, fx + 1, fy - 1, 7, 13, t*1.1 + fx, fx + 1); flame(g, fx + 4, fy - 1, 4, 7, t*.9, fx + 2); halo(g, fx, fy - 5, 12, '255,150,70', .15 + .1*f);
        if (!still) for (let k = 0; k < 6; k++){ const p = (t*.5 + k/6) % 1, x = fx + Math.sin(t*2 + k*3)*3 + p*6, y = fy - 9 - p*40; if (k < 4) dot(g, Math.round(x), Math.round(y), p < .4 ? '#ffd07a' : '#e0703a', 1 - p); else box(g, Math.round(x + p*4), Math.round(y - 6), 3, 2, '#5a5e7e', .3*(1 - p)); } }
      // the Company: walking down the road (a lantern with the first by night), or at the fire
      people.forEach((p, i) => { const step = still || camp ? 0 : Math.round(Math.sin(t*5 + p.x)*.5), breathe = camp && !still ? Math.round(Math.sin(t*1.1 + p.x)*.4) : 0;
        for (let k = 0; k < 4; k++) box(g, p.x + (camp ? 10 + k*2 : night ? 4 - k : 8 + k*2), p.y + 32 + k, 8, 1, night ? '#0a0a18' : '#2a3020', .3 - k*.06);
        g.drawImage(p.img, p.x, p.y + step + breathe);
        if (night && !camp && i === 0){ const lx = p.x + 1, ly = p.y + 21 + step, f = .85 + .15*Math.sin(t*9); halo(g, lx + 1, ly + 2, 13, '255,190,110', .2*f); box(g, lx + 1, ly - 2, 1, 2, '#463a3a'); box(g, lx, ly, 3, 5, '#3a2e30'); box(g, lx, ly + 1, 3, 3, '#ffcf7a', f); box(g, lx + 1, ly + 2, 1, 1, '#fff4d0', f); } });
    }};
}
