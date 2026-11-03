/* The start page's other backdrops (iq-m5-088; the user, 3 Nov: "have the background follow the save"): B, the Founders'
   Table, at night (21:00 to 05:00 game time); C, the Lair Door, while the Company is inside a dungeon; D, the Realm
   Vista, while it is on the road. Each held to scene A's standard (view/startdawn.js): layers at their own depth that
   drift apart for parallax, the further ones in the air's colour, light from its real sources falling off softly (no
   rings), rim light where a shape meets its light instead of an outline, cast and contact shadows. The Company's own
   people (their callings) at the table and on the steps; the guild's banner and colours over the hearth and on the
   coach. A scene is built in a 130 by 300 frame and set into the 144 by 320 canvas, its edges carried on. View only. */
import { Buf, Mask, hex, mix, rc, R, SHADOW, paint, outline, castShadow, glowAround, rimLight, haze, bayer, skyBands, hash, vnoise, fbm, stream, dot, box, softLight, flame, Parts, cloudSprite, mistStrip, canvasOf, css } from './startkit.js';
import { toneAt, clothRamp } from './bannerart.js';
import { makeDawn, buildDawn, SW, SH } from './startdawn.js';

const FW = 130, FH = 300, DX = (SW - FW) >> 1;
/* a bake in the 130 x 300 frame, set at dy into the 144 x 320 canvas; the margins carry the edge pixels on (mirrored) */
function bake(fn, dy){ const B = new Buf(FW, FH); fn(B); const O = new Buf(SW, SH);
  for (let y = 0; y < SH; y++){ let sy = y - dy; if (sy < 0) sy = Math.min(FH - 1, -sy); if (sy >= FH) sy = Math.max(0, 2*FH - 2 - sy);
    for (let x = 0; x < SW; x++){ let sx = x - DX; if (sx < 0) sx = Math.min(FW - 1, -sx - 1); if (sx >= FW) sx = Math.max(0, 2*FW - 1 - sx); const i = (sy*FW + sx)*4, j = (y*SW + x)*4;
      O.d[j] = B.d[i]; O.d[j + 1] = B.d[i + 1]; O.d[j + 2] = B.d[i + 2]; O.d[j + 3] = B.d[i + 3]; } }
  return O.canvas(); }
/* the same, without carrying the margins on (a layer of things standing in front) */
function bakeOver(fn, dy){ const B = new Buf(FW, FH); fn(B); const c = canvasOf(SW, SH); c.getContext('2d').drawImage(B.canvas(), DX, dy); return c; }
/* a calling's kin for its silhouette (sim/classes.js KIN in short: the front, the hunter, the caster, the wild) */
const SIL_OF = {knight: 'paladin', paladin: 'paladin', cleric: 'mage', berserker: 'berserker', ranger: 'ranger', rogue: 'ranger', mage: 'mage', warlock: 'mage', bard: 'ranger'};
const silOf = c => SIL_OF[c] || 'paladin';

/* ================= B: the Founders' Table, a hall at night lit by its hearth ================= */
const SIL = '#1c1218', RIM = ['#ffd27a', '#ff9a4a', '#c8602e'];
function founder(kind){ const w = 30, h = 52, M = new Mask(w, h), cx = 15;
  M.ell(cx, 34, 9.5, 8); M.rect(cx - 9.5, 34, 19, 18);
  if (kind === 'paladin'){ M.ell(cx, 22, 6, 7); M.rect(cx - 6, 22, 12, 8); M.ell(cx - 10, 31, 6, 4); M.ell(cx + 10, 31, 6, 4); M.seg(cx, 15, cx + 3, 6, 1.2); M.seg(cx + 3, 6, cx + 8, 4, 1.3); M.ell(cx - 13, 40, 5, 9); }
  if (kind === 'ranger'){ M.poly([[cx - 7, 28], [cx - 6, 18], [cx + 1, 11], [cx + 7, 20], [cx + 7, 28]]); M.seg(cx + 9, 2, cx + 12, 44, .8); M.seg(cx + 9, 2, cx + 13, 8, .7); M.rect(cx - 12, 36, 3, 10); }
  if (kind === 'mage'){ M.ell(cx, 23, 5.5, 6); M.poly([[cx - 12, 19], [cx + 12, 19], [cx + 11, 16], [cx + 3, 15], [cx + 1, 1], [cx - 4, 14], [cx - 11, 16]]); M.poly([[cx - 4, 26], [cx + 4, 26], [cx, 36]]); M.seg(cx - 12, 0, cx - 12, 52, .8); }
  if (kind === 'berserker'){ M.ell(cx, 22, 6, 6.5); M.ell(cx, 18, 8, 5); M.seg(cx - 6, 20, cx - 8, 33, 1.4); M.seg(cx + 6, 20, cx + 8, 33, 1.4); M.ell(cx, 31, 13, 6);
    M.seg(cx + 13, 6, cx + 12, 48, 1); M.poly([[cx + 13, 5], [cx + 20, 3], [cx + 21, 14], [cx + 13, 12]]); M.poly([[cx + 12, 6], [cx + 7, 7], [cx + 7, 12], [cx + 12, 11]]); }
  return M; }
export function* buildNight(info){
  const design = info.design || {div: 'plain', em: 'quill'}, cols = info.cols || ['#1e2a5a', '#e8b04a'], dy = 44, FX = 65, FY = 150;      // the fire, in the frame
  const kinds = ((info.company && info.company.length) ? info.company : [{cls: 'paladin'}, {cls: 'ranger'}, {cls: 'mage'}, {cls: 'berserker'}]).slice(0, 4).map(m => silOf(m.cls));
  // the fire's light at a point: falls off softly with distance (near inverse-square), a share of it left in the far corners
  const L = (x, y) => { const d = Math.hypot((x - FX)/58, (y - FY + 20)/64); return Math.max(0, 1/(1 + 5*d*d) - .12)/.88; };
  const room = lit => B => {
    const W = new Mask(FW, FH).rect(0, 0, FW, 196);
    paint(B, W, (x, y) => { const row = Math.floor(y/6), jx = (x + (row % 2)*5 + Math.floor(hash(row, 0, 4)*3)) % 10; let i = (y % 6 === 5 || jx === 0) ? 4 : 3; if (hash(Math.floor((x + (row % 2)*5)/10), row, 3) < .3 && i === 3) i = 4;
      const l = lit ? L(x, y) : 0; i -= l > .62 ? 2 : l > .3 ? 1 : 0; const c = rc('rock', Math.max(0, i));
      return lit ? mix(c, [255, 150, 80], l*.36) : mix(c, [8, 6, 14], .4); });
    // the smoke under the rafters: a warm haze that thickens up into the dark
    for (let y = 0; y < 60; y++) for (let x = 0; x < FW; x++){ const a = (1 - y/60)*.35*(.7 + .6*vnoise(x*.05, y*.1, 8)); if (a > bayer(x, y)*.4) B.set(x, y, lit ? [70, 40, 36] : [14, 10, 18], a); }
    for (const px of [6, 119]){ const P = new Mask(FW, FH).rect(px, 0, 5, 196); castShadow(B, P, px < 60 ? -2 : 2, 0, lit ? .35 : .15);
      paint(B, P, (x, y) => { let i = (px < 60 ? x === px + 4 : x === px) ? 2 : 3; if (lit && L(x, y) > .25) i--; if ((y + x*7) % 9 === 0) i++; return mix(rc('wood', Math.min(4, i)), [10, 6, 12], lit ? .12 : .5); }); }
    const beam = new Mask(FW, FH).rect(0, 26, FW, 5); for (let x = 0; x < FW; x++) B.set(x, 31, SHADOW, .4); paint(B, beam, (x, y) => mix(rc('wood', y === 26 ? 2 : 4), [10, 6, 12], lit ? .1 : .5));
    const FL = new Mask(FW, FH).rect(0, 196, FW, FH - 196); paint(B, FL, (x, y) => { let i = (x + Math.floor(y/5)*7) % 23 === 0 || y % 5 === 0 ? 4 : 3; const l = lit ? L(x, y - 30) : 0; if (l > .4) i--;
      return mix(rc('wood', i), lit ? [255, 140, 60] : [8, 6, 12], lit ? l*.3 : .5); });
    // the hearth: its stone surround standing proud of the wall (a shadow beside it on the side away from the candles)
    const H = new Mask(FW, FH).rect(44, 100, 42, 60).minus(new Mask(FW, FH).rect(52, 122, 26, 38).ell(65, 122, 13, 7));
    castShadow(B, H, 2, 1, .35);
    paint(B, H, (x, y, d, e) => { const l = lit ? L(x, y) : 0, row = Math.floor((y - 100)/5), jx = (x + (row % 2 ? 3 : 0)) % 7; let i = lit ? (l > .7 ? 0 : l > .5 ? 1 : 2) : 3;
      if (((y - 100) % 5 === 4 || jx === 0) && i < 4) i++; if (e < 0) i++; if (x > 76 && lit) i++; return mix(rc('stone', Math.min(4, i)), [255, 150, 80], lit ? l*.18 : 0); });
    const mouth = new Mask(FW, FH).rect(52, 122, 26, 38).ell(65, 122, 13, 7); paint(B, mouth, (x, y) => { const v = (y - 115)/45; return hex(v < .3 ? '#0c0608' : v < .7 ? '#1a0c0c' : '#2a1410'); });
    const mantel = new Mask(FW, FH).rect(40, 96, 50, 5); for (let x = 41; x < 90; x++) B.set(x, 101, SHADOW, .5); paint(B, mantel, (x, y) => rc('wood', y === 96 ? (lit ? 0 : 2) : lit ? 2 : 4));
    for (const [x, h] of [[43, 5], [86, 4]]){ const C = new Mask(FW, FH).rect(x, 96 - h, 2, h); paint(B, C, (xx) => hex(lit ? (xx === x ? '#ece6d8' : '#c8bea8') : '#6a6460')); }
    const jug = new Mask(FW, FH).ell(52, 92, 3, 4).rect(51, 87, 2, 2); paint(B, jug, (x) => rc('red', x < 52 ? 1 : 3));
    const logs = new Mask(FW, FH).seg(55, 156, 75, 154, 2).seg(57, 152, 73, 158, 1.8); paint(B, logs, (x, y, d, e) => e > 0 ? hex('#ff9a4a') : rc('wood', 4));
    // weapons and shields on the walls: each throws its shadow on the stone away from the fire
    const shield = (cx, cy, c) => { const S = new Mask(FW, FH).ell(cx, cy, 8, 8); castShadow(B, S, cx < FX ? -2 : 2, 2, lit ? .45 : .2);
      paint(B, S, (x, y, d) => { const l = lit ? L(x, y) : 0, toward = (x - cx)*(FX - cx) > 0; if (d < 2) return rc('gold', lit && toward ? 1 : 3); return mix(rc(c, (toward ? 1 : 2) + (lit ? 0 : 1)), [10, 6, 12], lit ? .2 - l*.1 : .5); });
      const boss = new Mask(FW, FH).ell(cx, cy, 2, 2); paint(B, boss, () => rc('gold', lit ? 1 : 3)); };
    for (const [x0, y0, x1, y1] of [[10, 60, 32, 100], [32, 60, 10, 100], [98, 60, 120, 100], [120, 60, 98, 100]]){ const S = new Mask(FW, FH).seg(x0, y0, x1, y1, .7); castShadow(B, S, x0 < 60 ? -1 : 1, 2, .3); paint(B, S, () => rc('wood', lit ? 2 : 4));
      const tip = new Mask(FW, FH).poly([[x0, y0 - 1], [x0 + (x1 > x0 ? 2 : -2), y0 + 3], [x0 + (x1 > x0 ? -1 : 1), y0 + 3]]); paint(B, tip, () => rc('steel', lit ? 1 : 3)); }
    shield(21, 80, 'red'); shield(109, 80, 'steel');
    for (const x of [8, 122]){ const S = new Mask(FW, FH).rect(x - 1, 70, 3, 4); paint(B, S, () => rc('iron', 2)); }
  };
  const dark = bake(room(false), dy); yield; const litC = bake(room(true), dy); yield;
  // the founders: silhouettes against the fire, rimmed on the side towards it; their shadows reach forward over the table
  const seats = [-1, 21, 80, 102].slice(0, kinds.length);
  const sil = kinds.map((k, i) => { const M = founder(k), side = seats[i] + 15 < FX ? 1 : -1;
    const base = layer(M, (B) => paint(B, M, (xx, yy, d) => { const front = yy > 26 && d > 2 && Math.abs(xx - 15) < 7; return hex(front ? (yy > 38 ? '#3a2830' : '#2e2028') : SIL); }));
    const rim = layer(M, (B) => M.each((xx, yy) => { const out = !M.at(xx + side, yy) || !M.at(xx + side, yy - 1), out2 = !M.at(xx + side*2, yy); if (out) B.set(xx, yy, hex(yy < 30 ? RIM[0] : RIM[1])); else if (out2) B.set(xx, yy, hex(RIM[2]), .6); }));
    return {base, rim, x: seats[i], y: 124, ph: i*1.7, k}; });
  yield; const table = bakeOver(B => {
    const top = new Mask(FW, FH).poly([[8, 170], [122, 170], [127, 180], [3, 180]]), front = new Mask(FW, FH).rect(3, 180, 124, 6), legs = new Mask(FW, FH).rect(8, 186, 4, 14).rect(118, 186, 4, 14).rect(62, 186, 5, 12);
    for (let x = 4; x < 127; x++) for (let k = 0; k < 4; k++) B.set(x, 186 + k, SHADOW, .35 - k*.07);      // the table's shadow on the floor before it
    outline(B, legs, hex('#140a0c'));
    paint(B, top, (x, y) => { const l = L(x, y - 30); let i = (x + y*3) % 17 === 0 ? 3 : y < 173 ? 1 : 2; if (l < .3) i++; let c = rc('wood', Math.min(4, i));
      for (const s of seats){ const sx = s + 15; if (Math.abs(x - (sx + (sx - FX)*.18)) < 8 - (y - 170)*.25) c = mix(c, [30, 16, 24], .45); }      // the founders' shadows thrown forward by the fire
      return c; });
    paint(B, front, (x, y) => rc('wood', y === 180 ? 2 : 3)); paint(B, legs, () => rc('wood', 4));
    const thing = (M, f) => { outline(B, M, hex('#140a0c')); paint(B, M, f); };
    thing(new Mask(FW, FH).rect(20, 165, 4, 6), (x) => rc('steel', x < 22 ? 1 : 3)); thing(new Mask(FW, FH).rect(96, 165, 4, 6), (x) => rc('steel', x < 98 ? 1 : 3));
    thing(new Mask(FW, FH).ell(40, 172, 5, 2), () => hex('#c8a070'));
    thing(new Mask(FW, FH).poly([[56, 174], [76, 172], [78, 177], [58, 179]]), (x, y) => hex(y < 175 ? '#ece6d8' : '#c8bea8'));
    thing(new Mask(FW, FH).ell(84, 171, 4, 3).rect(80, 168, 8, 3), (x, y) => rc('steel', y < 170 ? 1 : 2));
    for (const x of [30, 108]) thing(new Mask(FW, FH).rect(x, 162, 2, 8), () => hex('#ece6d8'));
    rimLight(B, [255, 190, 110], .3, 0, -1);
  }, dy);
  // the floor nearest us, out of the fire's reach: dark boards
  const floor = bakeOver(B => { for (let y = 200; y < FH; y++) for (let x = 0; x < FW; x++){ let i = (x + Math.floor(y/6)*9) % 29 === 0 || y % 6 === 0 ? 4 : 3; B.set(x, y, mix(rc('wood', i), [10, 6, 14], Math.min(.75, .35 + (y - 200)/140))); } }, dy);
  const embers = new Parts(70), flick = t => .78 + .22*(Math.sin(t*9.1)*.4 + Math.sin(t*14.3 + 1)*.3 + vnoise(t*6, 0, 4)*.6);
  const ramps = cols.map(clothRamp);
  return {
    id: 'night', title: 'fire', tag: '#d8b498', band: [100, 246], flick,
    layers: [{c: dark, par: .12, live: 'room'}, {c: null, par: .45, live: 'people'}, {c: table, par: .8, live: 'table'}, {c: floor, par: 1}],
    live(which, g, t, dt, still){
      const f = still ? 1 : flick(t); g.save(); g.translate(DX, dy);
      if (which === 'room'){
        g.translate(-DX, -dy); g.globalAlpha = Math.min(1, .55 + .45*f); g.drawImage(litC, 0, 0); g.globalAlpha = 1; g.translate(DX, dy);
        // the guild's banner over the hearth: its design and colours, swaying, lit from below by the fire
        const bx = 56, by = 36, W = 19, H = 50; box(g, bx - 2, by - 1, W + 4, 2, rc('wood', 2));
        for (let j = 0; j < H; j++){ const off = still ? 0 : Math.round(Math.sin(t*1.1 + j*.12)*(j/H)*1.2), tail = j > H - 6 ? j - (H - 6) : 0;
          for (let i = 0; i < W; i++){ if (tail && Math.abs(i - (W - 1)/2) < tail*1.1) continue; const tone = toneAt(design, i, j, W, H, {top: .32}), fold = Math.cos(i*.9 + (still ? 0 : t*.8) + j*.05);
            let k = fold > .5 ? 0 : fold < -.5 ? 2 : 1; if (i === W - 1) k = 2; let c = hex(ramps[tone][k]); c = mix(c, [255, 160, 80], Math.max(0, (j/H - .3))*.35*f); if (j < 2) c = mix(c, [10, 8, 14], .3);
            g.fillStyle = css(c); g.fillRect(bx + i + off, by + j, 1, 1); } }
        softLight(g, 65, 150, 40, '255,140,60', .2*f, .85);
        flame(g, 60, 156, 8, 20, still ? 1 : t, 1); flame(g, 66, 157, 10, 26, still ? 4 : t + 3, 2); flame(g, 71, 156, 8, 18, still ? 8 : t + 7, 3);
        if (!still && Math.random() < dt*18) embers.spawn({x: 56 + Math.random()*18, y: 146, vx: (Math.random() - .5)*4, vy: -10 - Math.random()*14, life: 1.5 + Math.random()*2.5, s: Math.random()*6});
        embers.step(still ? 0 : dt, q => { q.vx += Math.sin(q.age*3 + q.s)*dt*8; });
        for (const q of embers.p){ const a = 1 - q.age/q.life; dot(g, q.x, q.y, a > .6 ? '#ffe27a' : a > .3 ? '#ffb03a' : '#c8402a', Math.min(1, a*1.4)); }
        for (const [x, y] of [[43, 90], [86, 91]]){ const k = still || Math.sin(t*11 + x) > 0; dot(g, x + (k ? 1 : 0), y, '#fff2a8'); dot(g, x + (k ? 0 : 1), y - 1, '#ffb03a'); softLight(g, x + 1, y, 7, '255,180,90', .14); }
      } else if (which === 'people'){
        for (const s of sil){ const bob = still ? 0 : Math.round(Math.sin(t*1.4 + s.ph)*.6); g.drawImage(s.base, s.x, s.y + bob); g.globalAlpha = Math.min(1, .5 + .5*f); g.drawImage(s.rim, s.x, s.y + bob); g.globalAlpha = 1; }
        const m = sil.find(s => s.k === 'mage'); if (m){ const pulse = still ? .6 : .5 + .5*Math.sin(t*2.2); dot(g, m.x + 3, m.y - 1, '#e8fff8'); dot(g, m.x + 2, m.y, '#9af2e0'); dot(g, m.x + 4, m.y, '#9af2e0'); softLight(g, m.x + 3, m.y, 9, '120,230,220', .12 + .12*pulse); }
      } else {
        for (const [x, y] of [[30, 161], [108, 161]]){ const k = still || Math.sin(t*11 + x) > 0; dot(g, x + (k ? 1 : 0), y, '#fff2a8'); dot(g, x + (k ? 0 : 1), y - 1, '#ffb03a'); softLight(g, x + 1, y, 8, '255,180,90', .16); }
        const bz = sil.find(s => s.k === 'berserker'); if (bz){ const lift = still ? 0 : Math.max(0, Math.sin((t % 9)/9*Math.PI*2 - 2.5)), sx = bz.x + 2, sy = 160 - Math.round(lift*10);
          box(g, sx, sy, 4, 5, '#2a1c22'); box(g, sx + 1, sy, 3, 1, '#c8602e'); box(g, sx - 1, sy + 2, 2, 6 + Math.round(lift*4), SIL); }
      }
      g.restore(); }};
}
function layer(M, fn){ const B = new Buf(M.w, M.h); fn(B); return B.canvas(); }

/* ================= C: the Lair Door, the Company on the steps of a dungeon ================= */
const RUNES = ['###|#..|##.|#..', '#.#|.#.|#.#|#.#', '###|.#.|.#.|###', '#..|##.|#.#|#..', '.#.|###|.#.|#.#', '##.|#.#|##.|#..', '#.#|###|#.#|..#', '.##|#..|.#.|##.'].map(r => r.split('|'));
function companyBack(kind){ const w = 14, h = 26, M = new Mask(w, h), cx = 7;
  M.ell(cx, 6, 3.2, 3.6); M.poly([[cx - 4, 9], [cx + 4, 9], [cx + 6, 24], [cx - 6, 24]]); M.rect(cx - 3, 24, 2, 2); M.rect(cx + 1, 24, 2, 2);
  if (kind === 'paladin'){ M.ell(cx, 4, 3.6, 3.4); M.ell(cx - 4.5, 10, 2.5, 2); M.ell(cx + 4.5, 10, 2.5, 2); M.ell(cx, 15, 4.5, 5); }
  if (kind === 'ranger'){ M.poly([[cx - 3, 8], [cx, 1], [cx + 3, 8]]); M.seg(cx + 3, 9, cx + 5, 2, .7); M.seg(cx + 4, 9, cx + 6, 3, .6); }
  if (kind === 'mage'){ M.poly([[cx - 6, 4], [cx + 6, 4], [cx + 1, 0], [cx - 1, 0]]); M.poly([[cx - 2, 4], [cx + 2, 4], [cx + 1, 0], [cx, 0]]); M.seg(cx - 6, 0, cx - 6, 26, .6); }
  if (kind === 'berserker'){ M.ell(cx, 5, 4, 3.5); M.seg(cx - 4, 22, cx + 5, 3, .7); M.poly([[cx + 3, 1], [cx + 8, 0], [cx + 8, 6], [cx + 4, 5]]); }
  return M; }
export function* buildLair(info){
  const dy = 6, kinds = ((info.company && info.company.length) ? info.company : [{cls: 'paladin'}, {cls: 'ranger'}, {cls: 'mage'}, {cls: 'berserker'}]).slice(0, 4).map(m => silOf(m.cls));
  const pulse = t => { const k = (t % 6)/6; return k > .78 ? Math.sin((k - .78)/.22*Math.PI) : 0; };
  // the light on the rock: the braziers' (warm) and the door's runes (cold), falling off softly; the dark beyond them
  const Lw = (x, y) => Math.max(...[[12, 168], [118, 168]].map(([bx, by]) => 1/(1 + Math.hypot(x - bx, (y - by)*1.2)**2/500))), Lc = (x, y) => 1/(1 + Math.hypot(x - 65, y - 150)**2/2600);
  const rock = bake(B => {
    for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++){ const n = fbm(x*.07, y*.05, 5), cr = Math.abs(fbm(x*.04, y*.03, 8) - .5) < .02;
      let i = n > .62 ? 1 : n > .45 ? 2 : n > .3 ? 3 : 4; if (cr) i = 4; if (!cr && n > .5 && fbm(x*.07, (y - 1)*.05, 5) <= .5) i = Math.max(0, i - 1);      // ledges catch the light from above
      const w = Lw(x, y), c = Lc(x, y), v = Math.hypot((x - 65)/90, (y - 140)/160); if (w + c < .18) i = Math.min(4, i + 1);
      let col = rc('rock', i); col = mix(col, [255, 150, 80], Math.min(.4, w*.5)); col = mix(col, [80, 210, 200], Math.min(.25, c*.3));
      col = mix(col, [10, 9, 16], Math.max(0, Math.min(.7, (v - .55)*1.2 + (bayer(x, y) - .5)*.12)));      // the dark beyond the lights, falling away smoothly
      B.set(x, y, col); }
  }, dy); yield;
  const door = bakeOver(B => {
    // the arch and its carved frame stand out of the rock: a shadow round them on the rock face
    const A = new Mask(FW, FH).rect(22, 96, 86, 100).ell(65, 96, 43, 34), I = new Mask(FW, FH).rect(34, 100, 62, 96).ell(65, 100, 31, 24), frame = A.copy().minus(I);
    castShadow(B, A, 3, 2, .5); castShadow(B, A, -2, 1, .3);
    paint(B, frame, (x, y, d, e) => { const ang = Math.atan2(y - 100, x - 65), vs = y < 100 && (Math.floor((ang + Math.PI)*9) % 2 === 0); let i = x < 65 ? 1 : 2; if (e > 0) i = 0; if (e < 0) i = 4; if (vs && i < 4) i++;
      if (y >= 100 && ((y - 100) % 12 === 11)) i = 4; const w = Lw(x, y); return mix(rc('stone', i).map(v => v*.72), [255, 150, 80], w*.25); });
    // the valves recessed in the arch: darker at their top under the arch's lip (contact shadow)
    paint(B, I, (x, y, d, e) => { const left = x < 65, px = left ? x - 34 : x - 66, py = y - 100; let i = left ? 2 : 3;
      const inPanel = (px % 15 > 2 && px % 15 < 13) && (py % 22 > 3 && py % 22 < 19) && y > 104;
      if (inPanel){ if ((px % 15 === 3) || (py % 22 === 4)) i = 4; else if ((px % 15 === 12) || (py % 22 === 18)) i = 1; }
      if (x === 65 || x === 64) i = 4; let c = rc('iron', i).map(v => v*.85); if (d < 3) c = mix(c, SHADOW, .4*(1 - d/3)); return mix(c, [80, 210, 200], Lc(x, y)*.15); });
    for (const y of [124, 168]) for (let x = 35; x < 96; x++){ if (x === 64 || x === 65) continue; B.set(x, y, rc('iron', 1)); B.set(x, y + 1, rc('iron', 4)); B.set(x, y + 2, SHADOW, .3); }
    for (const x of [58, 71]){ const R2 = new Mask(FW, FH).ell(x, 150, 3, 3).ell(x, 150, 1.6, 1.6, 0); paint(B, R2, (xx, yy, d, e) => rc('gold', e > 0 ? 1 : 3)); }
    const K = new Mask(FW, FH).poly([[58, 60], [72, 60], [70, 76], [60, 76]]); castShadow(B, K, 1, 2, .5); paint(B, K, (x, y, d, e) => rc('stone', e > 0 ? 1 : x < 65 ? 2 : 3).map(v => v*.8));
    for (const [x, y] of [[62, 66], [67, 66]]){ B.set(x, y, hex('#0a0a10')); B.set(x + 1, y, hex('#0a0a10')); } for (let x = 62; x < 69; x++) B.set(x, 72, hex('#0a0a10'));
  }, dy);
  yield; const steps = bakeOver(B => {
    for (let k = 0; k < 4; k++){ const y0 = 196 + k*7, x0 = 30 - k*8, x1 = 100 + k*8, S = new Mask(FW, FH).rect(x0, y0, x1 - x0, 7);
      paint(B, S, (x, y) => { const row = y - y0, jx = (x + (k % 2)*4) % 9; let i = row === 0 ? 0 : row < 3 ? 2 : 3; if (jx === 0 && row > 0) i++; const w = Lw(x, y + dy), c = Lc(x, y + dy); let col = rc('stone', Math.min(4, i)).map(v => v*.8); col = mix(col, [255, 160, 90], w*.3); col = mix(col, [90, 220, 210], c*.25); if (y > 214) col = mix(col, [8, 8, 14], (y - 214)/30); return col; });
      for (let x = x0; x < x1; x++) B.set(x, y0 + 6, SHADOW, .5); }
    for (const bx of [12, 118]){ const T = new Mask(FW, FH).seg(bx, 176, bx - 4, 196, .6).seg(bx, 176, bx + 4, 196, .6).seg(bx, 176, bx, 196, .6); paint(B, T, () => rc('iron', 3));
      const Bo = new Mask(FW, FH).poly([[bx - 6, 170], [bx + 6, 170], [bx + 4, 177], [bx - 4, 177]]); outline(B, Bo, hex('#0e0c14')); paint(B, Bo, (x, y) => rc('iron', y === 170 ? 0 : x < bx ? 2 : 3));
      for (let x = bx - 5; x <= bx + 5; x++) B.set(x, 197, SHADOW, .35); }
  }, dy);
  const runeCells = []; for (let k = 0; k < 8; k++){ runeCells.push({x: 25, y: 104 + k*11, r: k % 8, o: k}); runeCells.push({x: 102, y: 104 + k*11, r: (k + 3) % 8, o: k}); }
  for (let k = 0; k < 9; k++){ const a = Math.PI + (k + .5)/9*Math.PI; runeCells.push({x: Math.round(65 + Math.cos(a)*37) - 1, y: Math.round(98 + Math.sin(a)*29) - 2, r: (k*3) % 8, o: 8 + Math.abs(k - 4)}); }
  const mistA = mistStrip(260, 40, 51, '#9ad8d0'), mistB = mistStrip(260, 30, 63, '#c8e8e4');
  const people = kinds.map((k, i) => { const M = companyBack(k);
    return {img: layer(M, B => { paint(B, M, (x, y) => { const rim = !M.at(x + (i < 2 ? -1 : 1), y), top = !M.at(x, y - 1); return hex(top && y < 14 ? '#6ae0d0' : rim && y < 20 ? '#4ad0c0' : y > 18 ? '#141018' : '#1c1620'); }); }), x: [36, 52, 66, 80][i], y: [196, 200, 198, 195][i], ph: i}; });
  const motes = new Parts(40), sparks = new Parts(40);
  return {
    id: 'lair', title: 'rune', tag: '#a8e0d8', band: [62, 236],
    layers: [{c: rock, par: .15}, {c: door, par: .3, live: 'door'}, {c: steps, par: .6, live: 'steps'}, {c: null, par: 1, live: 'mist'}],
    live(which, g, t, dt, still){
      const P = still ? .5 : pulse(t); g.save(); g.translate(DX, dy);
      if (which === 'door'){
        for (let y = 102; y < 196; y++){ const a = .25 + .35*P + (still ? 0 : .15*Math.sin(t*2 + y*.1)); dot(g, 64, y, '#9af2e0', a); dot(g, 65, y, '#4ad0c0', a*.8); }
        for (const c of runeCells){ const w = still ? .6 : Math.max(0, Math.sin(t*1.6 - c.o*.55)), v = Math.min(1, .2 + w*.7 + P), col = v > .85 ? '#e8fff8' : v > .6 ? '#9af2e0' : v > .35 ? '#4ad0c0' : '#2a6a70';
          const R2 = RUNES[c.r]; for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) if (R2[y][x] === '#') dot(g, c.x + x, c.y + y, col);
          if (v > .55) softLight(g, c.x + 1, c.y + 2, 5, '80,230,210', .1*v); }
        softLight(g, 65, 150, 50, '70,210,200', .06 + .16*P);
      } else if (which === 'steps'){
        for (const bx of [12, 118]){ flame(g, bx, 170, 10, 13, still ? bx : t + bx, bx); softLight(g, bx, 166, 26, '255,150,70', .18 + (still ? 0 : .05*Math.sin(t*9 + bx)));
          if (!still && Math.random() < dt*6) sparks.spawn({x: bx + (Math.random() - .5)*6, y: 160, vx: (Math.random() - .5)*5, vy: -8 - Math.random()*8, life: 1 + Math.random()}); }
        sparks.step(still ? 0 : dt); for (const q of sparks.p) dot(g, q.x, q.y, q.age < .5 ? '#ffe27a' : '#f0702a', 1 - q.age/q.life);
        // the Company on the steps, their shadows cast down the steps towards us by the door's glow
        for (const c of people){ const bob = still ? 0 : Math.round(Math.sin(t*1.2 + c.ph)*.5); for (let k = 0; k < 6; k++) box(g, c.x + 3 - k*.3, c.y + 26 + k, 8, 1, SHADOW, .32 - k*.045); g.drawImage(c.img, c.x, c.y + bob); }
        const tx = 62, ty = 200; box(g, tx, ty, 1, 7, rc('wood', 3)); flame(g, tx + .5, ty, 4, 6, still ? 2 : t*1.3, 9); softLight(g, tx, ty - 2, 18, '255,160,80', .2);
      } else {
        const ma = still ? 30 : (t*3) % 260, mb = still ? 90 : (t*5.5) % 260; g.globalAlpha = .5 + .3*P; g.drawImage(mistA, -Math.round(ma), 180); g.drawImage(mistA, 260 - Math.round(ma), 180);
        g.globalAlpha = .35; g.drawImage(mistB, Math.round(mb) - 260, 214); g.drawImage(mistB, Math.round(mb), 214); g.globalAlpha = 1;
        if (!still && Math.random() < dt*8) motes.spawn({x: 30 + Math.random()*70, y: 90 + Math.random()*100, vx: (Math.random() - .5)*2, vy: -1 - Math.random()*2, life: 3 + Math.random()*3});
        motes.step(still ? 0 : dt); for (const q of motes.p) dot(g, q.x, q.y, '#b4f6e8', Math.sin(q.age/q.life*Math.PI)*.8);
      }
      g.restore(); }};
}

/* ================= D: the Realm Vista, the Company on the road ================= */
export function* buildRoad(info){
  const cols = info.cols || ['#1e2a5a', '#e8b04a'], dy = 26, FWW = 175, MW = 220, NW = 260;
  const AIRD = [196, 210, 228];
  const sky = bake(B => { skyBands(B, 0, 150, ['#1e2a58', '#26386a', '#2e467a', '#3e5a8c', '#5272a0', '#6a88b0', '#88a2c0', '#a6bcd0', '#c4ccce', '#dcd8cc', '#f0dcb0']);
    const S = new Mask(FW, FH).ell(28, 70, 6, 6); glowAround(B, S, [255, 240, 200], 30, .35, 6); paint(B, S, () => hex('#fffbe8')); }, dy);
  const PEAKS = [[8, 92], [30, 74], [52, 96], [74, 66], [98, 88], [122, 70], [146, 94], [164, 78], [186, 98]];
  const topOf = x => { let best = 1e9, side = 0; for (const [px, py] of PEAKS){ const y = py + Math.abs(x - px)*(.95 + .25*Math.sin(px)) + 3*(fbm(x*.15, px, 3) - .5); if (y < best){ best = y; side = x < px ? 1 : -1; } } return {y: Math.min(best, 136), side}; };
  const peakY = x => topOf(x).y;
  const wide = (w, fn) => { const B = new Buf(w, SH); fn(B); return B.canvas(); };
  // far: the snowy range, deep in the air: its sun-side faces lit, the shaded ones blue, all of it paled by distance
  yield; const far = wide(FWW + 20, B => { for (let x = 0; x < FWW + 20; x++){ const T = topOf(x - 10), top = Math.round(T.y) + dy;
    for (let y = top; y < 150 + dy; y++){ const depth = y - top, snowLine = 16 + 6*fbm(x*.12, 1, 3) - (T.y - 66)*.25, n = fbm(x*.18, y*.1, 6), lit = T.side > 0, gully = Math.abs(fbm(x*.09, y*.03, 12) - .5) < .05;
      let c; if (depth < snowLine && !(gully && depth > 3)) c = rc('snow', lit ? (depth < 2 ? 0 : n > .55 ? 1 : 0) : (depth < 1 ? 1 : n > .5 ? 3 : 2)); else c = rc('rock', lit ? (n > .55 ? 0 : 1) : (n > .5 ? 2 : 3));
      B.set(x, y, mix(c, AIRD, Math.min(.66, .3 + Math.max(0, y - dy - 100)/80))); } }
    for (let y = 120 + dy; y < 152 + dy; y++){ const a = Math.sin(Math.PI*(y - 120 - dy)/32)*.55; for (let x = 0; x < FWW + 20; x++) if (a > bayer(x, y)*.7) B.set(x, y, AIRD, .3 + a*.2); } });
  // middle: green hills, woods, the walled town on its rise, the river from the peaks; hazed
  const hillY = x => 146 - 12*fbm(x*.03, 7, 3) - 6*Math.sin(x*.04);
  yield; const mid = wide(MW, B => {
    for (let x = 0; x < MW; x++){ const top = Math.round(hillY(x)); for (let y = top; y < 200; y++){ const n = fbm(x*.15, y*.15, 11), slope = hillY(x + 1) - hillY(x - 1); let i = y - top < 2 ? 0 : n > .6 ? 1 : n > .4 ? 2 : 3; if (slope > .4) i = Math.min(4, i + 1);
      B.set(x, y + dy, mix(rc('leaf', i), AIRD, .34*(1 - (y - 140)/60))); } }
    for (let y = 150; y < 178; y++){ const cx = 120 + 16*Math.sin(y*.09) - (y - 150)*.6, w = 1 + (y - 150)*.05; for (let x = Math.floor(cx - w); x <= cx + w; x++) B.set(x, y + dy, hex((x + y) % 5 ? '#a6c4e0' : '#dcecf8')); }
    const r = stream(77), pines = []; for (let k = 0; k < 80; k++){ const x = r()*MW, y = hillY(x) + 3 + r()*30; if (Math.abs(x - (120 + 16*Math.sin(y*.09) - (y - 150)*.6)) < 4) continue; pines.push([x, y, 5 + r()*4]); }
    pines.sort((p, q) => p[1] - q[1]); for (const [x, y, h] of pines){ const M = new Mask(MW, SH); M.poly([[x, y + dy - h], [x + h*.32, y + dy], [x - h*.32, y + dy]]); castShadow(B, M, 2, 0, .3); paint(B, M, (xx, yy, d, e) => mix(rc('pine', e > 0 ? 0 : xx < x ? 1 : 3), AIRD, .22)); }
    const tx = 64, ty = 150 + dy, wall = new Mask(MW, SH).rect(tx - 20, ty - 4, 40, 6); castShadow(B, wall, 2, 1, .35);
    paint(B, wall, (x, y) => mix(rc('stone', y === ty - 4 ? 0 : x < tx ? 1 : 2), AIRD, .2));
    for (const [x, h, w] of [[tx - 22, 12, 5], [tx + 18, 12, 5], [tx - 8, 18, 7], [tx + 4, 24, 6], [tx - 15, 10, 8], [tx + 10, 11, 7]]){ const T = new Mask(MW, SH).rect(x, ty - h, w, h); castShadow(B, T, 2, 0, .3);
      paint(B, T, (xx, yy, d, e) => mix(rc('stone', xx < x + 2 ? 0 : xx < x + w - 1 ? 1 : 3), AIRD, .2)); const Rf = new Mask(MW, SH).poly([[x - 1, ty - h], [x + w + 1, ty - h], [x + w/2, ty - h - w]]); paint(B, Rf, (xx) => mix(rc('red', xx < x + w/2 ? 1 : 2), AIRD, .2)); }
    for (const [x, y] of [[tx - 6, 138], [tx + 6, 132], [tx - 13, 144], [tx + 12, 144]]) B.set(x, y + dy, hex('#ffe27a'));
    const wm = new Mask(MW, SH).poly([[160, 150 + dy], [166, 150 + dy], [165, 138 + dy], [161, 138 + dy]]); castShadow(B, wm, 2, 0, .3); paint(B, wm, (x) => hex(x < 163 ? '#ece6d8' : '#a8a4a0'));
    const wr = new Mask(MW, SH).poly([[160, 138 + dy], [166, 138 + dy], [163, 134 + dy]]); paint(B, wr, (x) => rc('wood', x < 163 ? 2 : 3)); });
  // near: the meadow, the road, the river widening, the bridge, trees at the edges with their shadows
  const roadY = x => 200 + 8*Math.sin(x*.03) + 4*Math.sin(x*.07 + 1), rivX = y => 96 + 24*Math.sin((y - 172)*.055) - (y - 172)*.35;
  yield; const near = wide(NW, B => {
    for (let x = 0; x < NW; x++) for (let y = 174 + Math.round(3*Math.sin(x*.05)); y < FH; y++){ const n = fbm(x*.12, y*.12, 21); let i = y < 177 + 3*Math.sin(x*.05) ? 0 : n > .62 ? 1 : n > .42 ? 2 : 3; if (y > 250) i = Math.min(4, i + 1); B.set(x, y + dy, rc('grass', i)); }
    for (let y = 172; y < FH; y++){ const cx = rivX(y), w = 1.5 + (y - 172)*.11; for (let x = Math.floor(cx - w); x <= cx + w; x++){ const v = (x - (cx - w))/(2*w); B.set(x, y + dy, hex(v < .12 ? '#3e5a4a' : v < .5 ? '#a6c4e0' : v < .85 ? '#7aa0c8' : '#4e6a8c')); } }
    for (let x = 0; x < NW; x++){ const y = roadY(x); for (let k = -2; k <= 3; k++){ const n = hash(x, k, 5); B.set(x, Math.round(y + k) + dy, k === 3 ? mix(rc('grass', 3), SHADOW, .3) : hex(Math.abs(k) === 2 ? '#8a7a54' : n < .2 ? '#e0c898' : '#c8aa78')); } }
    const bx = Math.round(rivX(roadY(86))), Br = new Mask(NW, SH).rect(bx - 7, Math.round(roadY(bx)) - 3 + dy, 14, 6); castShadow(B, Br, 0, 2, .45); paint(B, Br, (x, y) => rc('stone', y < roadY(bx) - 1 + dy ? 0 : 2));
    for (let x = 0; x < NW; x += 4){ const y = Math.round(roadY(x)) - 5 + dy; if (Math.abs(x - bx) < 10) continue; B.set(x, y, rc('wood', 2)); B.set(x, y + 1, rc('wood', 3)); B.set(x + 1, y + 2, SHADOW, .3); if (x % 8 === 0) for (let k = 0; k < 4; k++) B.set(x + k, y, rc('wood', 1)); }
    for (const [x, y, rr] of [[10, 192, 9], [24, 236, 7], [140, 186, 6], [200, 190, 8], [236, 230, 9], [170, 240, 6], [120, 250, 7], [56, 184, 5]]) tree(B, x, y + dy, rr);
    for (const [x, y, h] of [[214, 186, 16], [222, 192, 13], [4, 220, 15]]){ const M = new Mask(NW, SH); for (let k = 0; k < 3; k++){ const top = y + dy - h + k*h*.25, w = h*(.22 + k*.1); M.poly([[x, top], [x + w, top + h*.38], [x - w, top + h*.38]]); } castShadow(B, M, 4, 1, .35); paint(B, M, (xx, yy, d, e) => rc('pine', e > 0 ? 0 : xx < x ? 1 : 3)); }
  });
  const cc = ['#ffffff', '#e6eef8', '#c4d2e6', '#9aaccc'];
  const clouds = [{c: cloudSprite(44, 15, 3, cc), x: 10, y: 62, v: 1.5}, {c: cloudSprite(30, 11, 9, cc), x: 90, y: 86, v: 1}, {c: cloudSprite(50, 16, 15, cc), x: 150, y: 50, v: 2}];
  const snow = new Parts(160), drift = new Parts(80), pan = t => { const k = (t/46) % 1; return (1 - Math.cos(k*Math.PI*2))/2; };
  return {
    id: 'road', title: 'steel', tag: '#d0dcec', band: [90, 238],
    layers: [{c: sky, par: 0, live: 'sky'}, {c: null, par: .2, live: 'far'}, {c: null, par: .5, live: 'mid'}, {c: null, par: 1, live: 'near'}],
    live(which, g, t, dt, still){
      const k = still ? .35 : pan(t), fx = DX - Math.round(k*(FWW - FW)), mx = DX - Math.round(k*(MW - FW)), nx = DX - Math.round(k*(NW - FW));
      if (which === 'sky'){ for (const c of clouds){ const x = ((c.x + (still ? 0 : t*c.v)) % (FWW + 60)) - 50 + fx*.6; g.drawImage(c.c, Math.round(x), c.y + dy); } return; }
      if (which === 'far'){ g.drawImage(far, fx - 10, 0);
        if (!still && Math.random() < dt*30){ const px = Math.random()*FWW; drift.spawn({x: px, y: peakY(px) + 1, vx: 6 + Math.random()*6, vy: -1 + Math.random()*1.5, life: 1.5 + Math.random()*2}); }
        drift.step(still ? 0 : dt); for (const q of drift.p) dot(g, q.x + fx, q.y + dy, '#ffffff', (1 - q.age/q.life)*.7); return; }
      if (which === 'mid'){ g.drawImage(mid, mx, 0);
        const sx = 163 + mx, sy = 137 + dy, a0 = still ? .4 : t*1.2; for (let s = 0; s < 4; s++){ const a = a0 + s*Math.PI/2; for (let r = 1; r < 8; r++) dot(g, sx + Math.cos(a)*r, sy + Math.sin(a)*r, r > 3 ? '#ece6d8' : '#6c4c2c'); }
        for (let s = 0; s < 3; s++){ const ph = still ? s/3 : (t*.4 + s/3) % 1; dot(g, 64 + mx - 5 + s*6 + ph*6, 128 + dy - ph*16, '#e6eef8', (1 - ph)*.6); }
        return; }
      g.drawImage(near, nx, 0);
      for (let i = 0; i < 10; i++){ const y = 178 + ((i*9 + (still ? 0 : t*8)) % 90), x = rivX(y) + nx + (hash(i, 1, 2) - .5)*3; if (still || Math.sin(t*4 + i) > .4) dot(g, x, y + dy, '#f4fbff'); }
      const cxw = ((still ? 60 : t*7) % (NW + 40)) - 20, cy = roadY(cxw); coach(g, Math.round(cxw + nx), Math.round(cy) + dy, still ? 0 : t, cols);
      if (!still && Math.random() < dt*40) snow.spawn({x: Math.random()*(SW + 40) - 20, y: -2, vx: 3 + Math.random()*2, vy: 8 + Math.random()*6, life: 30, s: Math.random()*6});
      snow.step(still ? 0 : dt, q => { q.x += Math.sin(q.age*2 + q.s)*dt*3; if (q.y > 150 + dy + q.s*12) q.age = q.life; }); for (const q of snow.p) dot(g, q.x, q.y, '#ffffff', .75);
      if (!still){ const bt = (t % 18)/18; if (bt < .7) for (let i = 0; i < 4; i++){ const bx = 140 - bt*190 - i*4, by = 120 + dy + i%2*2 + Math.sin(bt*6 + i)*2, up = Math.sin(t*11 + i) > 0; dot(g, bx, by, '#2a3048'); dot(g, bx - 1, by - (up ? 1 : 0), '#2a3048'); dot(g, bx + 1, by - (up ? 1 : 0), '#2a3048'); } }
    }};
}
/* a tree on the near meadow: trunk, clumped crown lit from the sun's side, its shadow on the grass */
function tree(B, x, by, r){
  const trunk = new Mask(B.w, B.h).rect(x - 1, by - r*.9, 2, r*.9 + 1); paint(B, trunk, (xx) => rc('wood', xx < x ? 3 : 4));
  const C = new Mask(B.w, B.h), cy = by - r*1.5; C.ell(x, cy, r, r*.85); C.ell(x - r*.55, cy + r*.3, r*.62, r*.55); C.ell(x + r*.6, cy + r*.25, r*.6, r*.55); C.ell(x + r*.1, cy - r*.55, r*.6, r*.5);
  for (let dx = -r; dx <= r*1.6; dx++) for (let k = 0; k < 3; k++) B.set(x + dx + 2, by + k - 1, SHADOW, .3 - k*.08);
  paint(B, C, (xx, yy, d, e) => { const l = -(xx - x)/r*.6 - (yy - cy)/r*.8 + (fbm(xx*.5, yy*.5, 7) - .5)*1.2; let i = l > .7 ? 0 : l > .1 ? 1 : l > -.5 ? 2 : 3; if (e > 0) i = Math.max(0, i - 1); return rc('leaf', i); }); }
/* the Company's coach in the guild's colours, its horses trotting and its wheels turning */
function coach(g, x, y, t, cols){
  const leg = Math.floor(t*8) % 2, body = clothRamp(cols[0]), trim = clothRamp(cols[1]);
  box(g, x - 1, y + 1, 26, 1, SHADOW, .35); box(g, x, y + 2, 24, 1, SHADOW, .15);
  for (const hx of [x + 13, x + 19]){ box(g, hx, y - 6, 5, 3, '#6a4a32'); box(g, hx + 4, y - 8, 2, 3, '#6a4a32'); dot(g, hx + 5, y - 8, '#3a2a1e'); box(g, hx, y - 6, 5, 1, '#8a6a4a');
    dot(g, hx + (leg ? 0 : 1), y - 3, '#3a2a1e'); dot(g, hx + (leg ? 0 : 1), y - 2, '#3a2a1e'); dot(g, hx + (leg ? 4 : 3), y - 3, '#3a2a1e'); dot(g, hx + (leg ? 4 : 3), y - 2, '#3a2a1e'); }
  box(g, x + 11, y - 5, 3, 1, '#3a2a1e');
  box(g, x, y - 12, 12, 1, mix(hex(body[2]), [10, 8, 20], .4)); box(g, x, y - 11, 12, 7, body[1]); box(g, x, y - 11, 12, 1, body[0]); box(g, x + 9, y - 11, 3, 7, body[2]);
  box(g, x + 2, y - 10, 3, 3, '#ffe27a'); box(g, x + 7, y - 10, 2, 3, '#a6c4e0'); box(g, x, y - 5, 12, 1, trim[1]);
  dot(g, x + 10, y - 14, trim[1]); dot(g, x + 10, y - 13, '#6c4c2c'); box(g, x + 1, y - 13, 9, 1, '#6c4c2c');
  for (const wx of [x + 2, x + 9]){ g.fillStyle = '#3a2a1e'; g.fillRect(wx - 1, y - 4, 3, 1); g.fillRect(wx - 1, y, 3, 1); g.fillRect(wx - 2, y - 3, 1, 3); g.fillRect(wx + 2, y - 3, 1, 3);
    const s = Math.floor(t*10) % 2; dot(g, wx, y - 2, '#c8a070'); dot(g, wx + (s ? 1 : -1), y - 2 + (s ? -1 : 1), '#8a6a4a'); } }

/* a scene built at once (the tools; the start page builds a step a frame with BUILDERS) */
const done = G => { let r; while (!(r = G.next()).done); return r.value; };
export const makeNight = info => done(buildNight(info)), makeLair = info => done(buildLair(info)), makeRoad = info => done(buildRoad(info));
/* the scene for a backdrop id */
export const MAKERS = {dawn: makeDawn, night: makeNight, lair: makeLair, road: makeRoad};
export const BUILDERS = {dawn: buildDawn, night: buildNight, lair: buildLair, road: buildRoad};
export { SW, SH };
