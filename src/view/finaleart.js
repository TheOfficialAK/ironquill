/* The finale's paintings (R10, FN-U1; docs/designs/finale-design.html section 2): each beat a scene in the start page's
   art, 144 x 320 (taller where the camera travels), painted once from masks with banded light from one sun, coloured
   outlines, rim light, cast shadows and haze (view/startkit.js, the pixel-world-design rules), and a live part drawn over
   it each frame (fire, dust, banners, doors, the spire rising). Every scene is the player's own: the guild's colours and
   banner, the Company's callings, the hall at its stage. Each builder returns {c, h, live(g, t)}; nothing here reads a
   random stream of the sim (every choice from a seeded hash, the live bits cosmetic). */
import { R, rc, hex, mix, css, Buf, Mask, paint, outline, castShadow, rimLight, haze, skyBands, fbm, vnoise, hash, stream, softLight, flame, dot, box, canvasOf, glowAround } from './startkit.js';
import { cloth } from './bannerart.js';
import { ashgrave, hallModel, sigilModel, skullModel, spireModel, rootsModel, sealModel, stampModel, cryptModel, doorLeafModel, boardModel, bookModel, podiumModel, mapModel } from './finalemodels.js';
import { drawHero } from './startheroes.js';

export const FW = 144, FH = 320;
const C = hex;
const CALLC = {knight: '#c8d0dc', paladin: '#e8c45a', berserker: '#b8402a', ranger: '#4e8a3a', rogue: '#5a5a6a', mage: '#3a64b0', warlock: '#4a7a3a', cleric: '#ece6d8', bard: '#b05a8a'};
const SKIN = ['#f2c49a', '#d6976c', '#ad7c50', '#9c6a48'];
/* a mask painted in a named ramp: lit rim lightest, the dark rim deepest, the body banded, a little noise for wear */
const solid = (B, M, ramp, o = {}) => paint(B, M, (x, y, d, e) => { let i = e > 0 ? 0 : e < 0 ? 3 : d < 2 ? 1 : 2; if (o.n) i += Math.round((vnoise(x*o.n, y*o.n, o.s || 1) - .5)*(o.na || 1.6));
  if (o.side && x > o.side) i++; const r = typeof ramp === 'string' ? R[ramp] : ramp; return C(r[Math.max(0, Math.min(r.length - 1, i + (o.k || 0)))]); });
const ramp4 = c => { const b = C(c); return [mix(b, [255, 246, 220], .45), mix(b, [255, 240, 210], .15), b, mix(b, [30, 20, 46], .4), mix(b, [20, 14, 30], .65)].map(v => '#' + v.map(q => Math.round(q).toString(16).padStart(2, '0')).join('')); };
const done = (B, live, h) => ({c: B.canvas(), h: h || B.h, live: live || null});
/* a small person of the guild, for the crowds and the cheering Company: head, hair, body in a colour, legs; arms up to cheer */
export function folk(g, x, y, col, skin, up, s){ const c = C(col), d = mix(c, [20, 14, 30], .45), l = mix(c, [255, 240, 210], .25);
  box(g, x - 1, y - 9, 3, 3, C(skin)); box(g, x - 1, y - 10, 3, 1, mix(C(skin), [40, 28, 24], .7)); box(g, x - 2, y - 6, 5, 4, c); box(g, x - 2, y - 6, 1, 4, l); box(g, x + 2, y - 6, 1, 4, d);
  box(g, x - 1, y - 2, 1, 2, [52, 40, 46]); box(g, x + 1, y - 2, 1, 2, [40, 30, 36]);
  if (up){ const k = (s | 0) % 2; box(g, x - 3, y - 9 - k, 1, 3, c); box(g, x + 3, y - 9 - (1 - k), 1, 3, d); } else { box(g, x - 3, y - 6, 1, 3, l); box(g, x + 3, y - 6, 1, 3, d); } }

/* ---- beat 2, the war's last moment: Ashgrave comes down before the walls of Highmoor (the war's record is kept, WATCH
   THE WAR AGAIN replays it; this is its painting), the Company cheering in their real gear ---- */
const HERO_LIGHT = {amb: [.5, .36, .4], key: [.9, .55, .35], from: [140, 120], rim: [1, .62, .34], rimFrom: [140, 100], front: [.12, .08, .06]};
export function* warfall(info){ const B = new Buf(FW, FH), r = stream(41);
  skyBands(B, 0, 200, ['#24182a', '#3a1c2c', '#6a2a2e', '#a44a2a', '#d8843c']);
  for (let y = 0; y < 170; y++) for (let x = 0; x < FW; x++){ const n = fbm(x*.05, y*.08, 3); if (n > .58) B.tint(x, y, [40, 22, 30], Math.min(.7, (n - .58)*4)); }      // the host's smoke
  const hills = new Mask(FW, FH); for (let x = 0; x < FW; x++){ const t = 150 + Math.round(fbm(x*.04, 1, 7)*16); hills.rect(x, t, 1, 60); } solid(B, hills, 'rock', {k: 1}); haze(B, [150, 70, 60], .1);
  const wall = new Mask(FW, FH); wall.rect(0, 178, FW, 34); for (let x = 0; x < FW; x += 6) wall.rect(x, 174, 4, 4);
  const towers = new Mask(FW, FH); for (const tx of [14, 66, 120]){ towers.rect(tx, 150, 14, 62); for (let x = tx; x < tx + 14; x += 4) towers.rect(x, 146, 3, 4); }
  solid(B, wall, 'stone', {n: .5, na: 1}); solid(B, towers, 'stone', {n: .5, na: 1, side: 0});
  for (const M of [wall, towers]) M.each((x, y) => { if (y % 5 === 0 || (x + Math.floor(y/5)*3) % 8 === 0) B.tint(x, y, [50, 44, 60], .35); });
  for (const tx of [14, 66, 120]){ const cone = new Mask(FW, FH).poly([[tx - 2, 146], [tx + 7, 126], [tx + 16, 146]]); solid(B, cone, 'slate'); outline(B, cone, C('#2a2236')); }
  const gate = new Mask(FW, FH).rect(64, 190, 18, 22); solid(B, gate, 'wood', {k: 2}); outline(B, towers.copy().union(wall), C('#2e2a3e'));
  rimLight(B, [255, 140, 80], .3, 0, -1);
  for (const [x, y] of [[20, 160], [72, 162], [126, 158], [40, 192], [100, 194]]){ B.set(x, y, [255, 210, 120]); B.set(x + 1, y, [255, 180, 90]); }
  for (let y = 212; y < FH; y++) for (let x = 0; x < FW; x++){ const n = fbm(x*.09, y*.12, 11), dk = (y - 212)/108; B.set(x, y, n > .62 ? rc('dirt', 3 - dk) : n > .45 ? rc('grass', 3 + dk*.6) : rc('grass', 2 + dk*.8)); if (fbm(x*.05, y*.07, 21) > .7) B.tint(x, y, [30, 20, 26], .5); }
  for (let i = 0; i < 22; i++){ const x = 4 + r()*136, y = 222 + r()*90, l = 4 + r()*6, a = r()*3; for (let k = 0; k < l; k++) B.set(x + Math.cos(a)*k, y - Math.sin(a)*k*.5, k < 2 ? rc('steel', 1) : rc('wood', 3)); }
  for (let i = 0; i < 8; i++){ const S = new Mask(FW, FH).ell(8 + r()*128, 232 + r()*80, 3, 2); castShadow(B, S, 1, 1, .4); solid(B, S, r() < .5 ? 'iron' : 'red'); }
  const P = {rear: yield* ashgrave('rear'), fall: yield* ashgrave('fall'), down: yield* ashgrave('down')}, Cm = (info.company || []).filter(m => m.layers).slice(0, 6);
  const shadowAt = (g, x, y, w, a) => { g.globalAlpha = a; g.fillStyle = '#1a1220'; for (let k = -w; k <= w; k++) g.fillRect(x + k, y + Math.round(Math.abs(k)/w*2), 1, 3 - Math.round(Math.abs(k)/w*2)); g.globalAlpha = 1; };
  return done(B, (g, t) => { const imp = 6.2, shake = t > imp && t < imp + .6 ? Math.round(Math.sin(t*60)*1.5) : 0;
    if (t < 2.6){ shadowAt(g, 72, 262, 40, .2); g.drawImage(P.rear, -4, 88 - Math.round(Math.sin(t*3)*2)); }
    else if (t < imp){ const f = (t - 2.6)/(imp - 2.6); shadowAt(g, 74, 262, 30 + f*20, .2 + f*.25); g.drawImage(P.fall, Math.round(-4 + f*6) + shake, Math.round(80 + f*f*92)); }
    else { shadowAt(g, 70, 270, 56, .45); g.drawImage(P.down, -6 + shake, 166 + shake); }
    for (let i = 0; i < 16; i++){ const a = (t*.6 + i*.37) % 1, x = (i*37 + t*4) % FW, y = 200 - a*190; dot(g, x, y, [255, 160 + (i % 3)*30, 60], 1 - a); }
    if (t > imp){ const k = Math.min(1, (t - imp)/3.2); for (let i = 0; i < 70; i++){ const an = i*.9, rr = k*(26 + (i % 9)*6), x = 70 + Math.cos(an)*rr*1.7, y = 262 + Math.sin(an)*rr*.35 - k*8 - (i % 4);
        dot(g, x, y, mix([220, 190, 160], [120, 100, 96], (i % 5)/5), (1 - k)*.75); } softLight(g, 70, 250, 60, '255,150,80', (1 - k)*.4); }
    Cm.forEach((m, i) => drawHero(g, {x: 18 + i*(108/Math.max(1, Cm.length - 1 || 1)), y: 312 + (i % 2)*4, layers: m.layers, cls: m.cls, id: 'fin_war' + i, work: t > imp + .8 ? 'cheer' : null, fc: i*18 + 18 < 72 ? 1 : -1, sc: 1}, t, HERO_LIGHT)); }); }

/* ---- the marks' tableaux (beats 2 and 3) ---- */
function room(B, wallR, floorR, y0 = 210){ for (let y = 0; y < y0; y++) for (let x = 0; x < FW; x++){ const row = Math.floor(y/6), j = (x + (row % 2)*5) % 10 === 0 || y % 6 === 0;
    B.set(x, y, rc(wallR, (j ? 3.4 : 2.4) + (vnoise(x*.2, y*.2, 3) - .5) + (y < 30 ? 1 : 0))); }
  for (let y = y0; y < FH; y++) for (let x = 0; x < FW; x++){ const p = (Math.floor(x/12) + Math.floor((y - y0)/9)) % 2; B.set(x, y, rc(floorR, 2 + p*.6 + (y - y0)/140 + (vnoise(x*.3, y*.3, 5) - .5)*.8)); } }
const glowCirc = (B, cx, cy, rr, col, a) => { for (let y = cy - rr; y <= cy + rr; y++) for (let x = cx - rr; x <= cx + rr; x++){ const d = Math.hypot(x - cx, y - cy)/rr; if (d < 1) B.add(x, y, col, a*Math.ceil((1 - d)*4)/4); } };
const S_GLYPH = ['01111', '10000', '10000', '01110', '00001', '00001', '11110'];
export function* seal(info){ const c = yield* sealModel(), st = yield* stampModel();
  return {c, h: FH, live: (g, t) => { flame(g, 122, 156, 3, 7, t, 3); softLight(g, 122, 154, 50, '255,190,110', .3);
    const d = Math.max(0, 1 - t/.9), y = Math.round(161 - 60*d*d); if (t < 1.5) g.drawImage(st, 71, y);
    if (t > .85 && t < 2.2) softLight(g, 87, 205, 30, '255,230,150', (2.2 - t)*.5); }}; }
export function* door(info){ const c = yield* cryptModel(), LL = yield* doorLeafModel(0), LR = yield* doorLeafModel(1);
  return {c, h: FH, live: (g, t) => { const gap = Math.max(0, 30*(1 - t/2.2)); if (gap > 0) softLight(g, 59, 160, 40 + gap, '170,110,255', .25*gap/30);
    g.drawImage(LL, 25 - Math.round(gap), 71); g.drawImage(LR, 55 + Math.round(gap), 71);
    for (let i = 0; i < 24; i++){ const a = (t*.3 + i*.21) % 1; dot(g, 24 + (i*29) % 96, 300 - a*260, [150, 140, 150], (1 - a)*.8); } }}; }
export function* board(info, rivals){ const c = yield* boardModel(), g0 = c.getContext('2d'), rv = (rivals || []).slice(0, 4); while (rv.length < 4) rv.push(['#5a3a2a', '#c8b080']);
  for (let i = 0; i < 5; i++){ const top = i === 0, y = 66 + i*36, sh = cloth(top ? info.design || {div: 'plain', em: 'quill'} : {div: 'plain', em: 'none'}, top ? info.cols || ['#1e2a5a', '#e8b04a'] : rv[i - 1], 12, 16, 'hang'); g0.drawImage(sh, 23, 44 + i*36); }
  return {c, h: FH, live: (g, t) => { const k = Math.min(1, t/1.2); softLight(g, 59, 52, 50, '255,220,140', .2 + .25*k);
    for (let i = 0; i < 12; i++){ const a = (t*.5 + i*.13) % 1; dot(g, 22 + (i*23) % 76, 66 - a*40, [255, 230, 150], (1 - a)*k); } }}; }
export function* skull(info){ const c = yield* skullModel();
  return {c, h: FH, live: (g, t) => { const k = Math.max(0, 1 - t/2); for (const x of [RP(-12, -20, 125)[0], RP(12, -20, 125)[0]]) softLight(g, x, RP(0, -20, 125)[1], 9, '255,120,40', .5*k + .15); }}; }
/* the realm's own mark, each its own tableau */
const RP = (x, y, z) => [Math.round(72 + x - .42*y), Math.round(262 - (z + .5*y))];      /* a point of a lit room on the scene (view/finalemodels.js ROOM_CAM) */
const PIX = cv => cv.getContext('2d').getImageData(0, 0, FW, FH).data;
export function* extra(info, kind){ const B = new Buf(FW, FH), r = stream(hash(kind.length, 7)*1e9);
  if (kind === 'bestiary'){ B.d.set(PIX(yield* bookModel())); }
  else if (kind === 'houses'){ B.d.set(PIX(yield* hallModel())); }
  else if (kind === 'relics'){ B.d.set(PIX(yield* podiumModel())); }
  else if (kind === 'regions'){ B.d.set(PIX(yield* mapModel())); }
  else if (kind === 'cult'){ B.d.set(PIX(yield* sigilModel())); }
  else if (kind === 'legend'){ skyBands(B, 0, 260, ['#3a4a7a', '#6a7ab0', '#c0b0c0', '#f0d8a0']); for (let y = 260; y < FH; y++) for (let x = 0; x < FW; x++) B.set(x, y, rc('stone', 2 + (y - 260)/60 + (vnoise(x*.3, y*.3, 4) - .5)));
    const pl = new Mask(FW, FH).rect(46, 236, 52, 30).rect(42, 262, 60, 8); castShadow(B, pl, 4, 2, .4); solid(B, pl, 'stone', {n: .5}); outline(B, pl, C('#3a3446'));
    for (let y = 0; y < 236; y++) for (let x = 0; x < FW; x++){ const d = Math.abs(x - 72 - (236 - y)*.18); if (d < 14) B.tint(x, y, [255, 240, 200], (1 - d/14)*.25); } }
  else { room(B, 'stone', 'stone', 210); }
  const HC = [['#2f5a2a', '#e8d070'], ['#1e2a5a', '#d8d0e0'], ['#5a1a1a', '#e8b04a']], cv = B.canvas(), g0 = cv.getContext('2d');
  return {c: cv, h: FH, live: (g, t) => {
    if (kind === 'bestiary'){ const f = (t*1.4) % 1, w = Math.round(30*Math.cos(f*Math.PI)), [px, py] = RP(0, -21, 106); box(g, px + Math.min(0, w), py - 9 - Math.round(Math.sin(f*Math.PI)*8), Math.abs(w), 16, rc('linen', 1)); softLight(g, px, py - 4, 50, '255,220,150', .22); }
    else if (kind === 'houses'){ HC.forEach((cl, i) => { const [x, y] = RP(-46 + i*46, -10, 196), dip = Math.min(1, Math.max(0, t - .4*i)/.8)*.55, c = cloth({div: 'plain', em: ['wheat', 'key', 'tower'][i] || 'none'}, cl, 20, 56, 'tail');
        g.save(); g.translate(x + 1, y); g.rotate(dip); g.drawImage(c, 0, 0); g.restore(); }); }
    else if (kind === 'relics'){ for (let i = 0; i < 6; i++){ if (t < i*.3) continue; const [x, y] = RP(-62 + i*25, -30 + Math.abs(i - 2.5)*8, 50), cl = ['255,210,120', '150,200,255', '200,150,255', '140,240,170', '255,140,120', '255,240,200'][i];
        softLight(g, x, y - 6, 18, cl, .75); box(g, x - 3, y - 9, 6, 6, cl.split(',').map(Number)); dot(g, x - 2, y - 8, [255, 255, 240]); } }
    else if (kind === 'regions'){ for (let i = 0; i < 6; i++){ if (t < i*.3) continue; const [x, y] = RP(-36 + (i % 3)*36, -44 + Math.floor(i/3)*32, 76); box(g, x - 4, y - 3, 8, 6, rc('red', 1)); box(g, x - 2, y - 2, 4, 3, rc('gold', 1)); } }
    else if (kind === 'cult'){ const k = Math.min(1, t/2.2), [cx, cy] = RP(0, -40, 2); for (let i = 0; i < 9; i++){ const a = i*.7, L = k*(16 + (i % 3)*10); for (let q = 0; q < L; q++) dot(g, cx + Math.cos(a)*q*1.1 + Math.sin(q*.6 + i)*1.2, cy + Math.sin(a)*q*.45, [26, 20, 30], .85); }
      g.globalAlpha = .55*k; g.fillStyle = '#2a2232'; g.fillRect(cx - 40, cy - 16, 80, 32); g.globalAlpha = 1; for (let i = 0; i < 40*k; i++) dot(g, cx - 30 + (i*13) % 60, cy - (t*24 + i*7) % 120, [150, 140, 140], .6); softLight(g, cx + 20, 60, 70, '255,214,150', .35*k); }
    else if (kind === 'legend'){ const m = (info.company || []).find(q => q.layers); softLight(g, 72, 200, 46, '255,230,170', .45 + .1*Math.sin(t*3));
      if (m) drawHero(g, {x: 72, y: 236, layers: m.layers, cls: m.cls, id: 'fin_legend', work: 'salute', fc: 1, sc: 2}, t, {amb: [.45, .42, .5], key: [.8, .7, .55], from: [20, 40], rim: [1, .92, .7], rimFrom: [100, 20], front: [.1, .08, .06]}); }
    else if (kind === 'hall'){ softLight(g, 72, 160, 70, '255,210,140', .25); } }}; }

/* ---- beat 4: the realm lights its beacons at dusk (a painted map; the camera glides from the last mark towards the hall) ---- */
export function beacons(info){ const H = 520, B = new Buf(FW, H), r = stream(97);
  for (let y = 0; y < H; y++) for (let x = 0; x < FW; x++){ const h = fbm(x*.03, y*.03, 13), sh = fbm((x - 1)*.03, (y - 1)*.03, 13) - h;
    let c = h > .62 ? rc('rock', 1 + (1 - h)*4) : h > .5 ? rc('pine', 2 + (h - .5)*8) : h < .3 ? hex('#3a4a7a') : rc('grass', 2 + (.5 - h)*6); c = mix(c, [255, 200, 140], Math.max(0, -sh*8)); B.set(x, y, mix(c, [40, 30, 70], .35)); }
  const pts = []; let x = 30; for (let y = 20; y < H - 20; y += 4){ x += (vnoise(y*.02, 1, 5) - .5)*4; x = Math.max(16, Math.min(128, x)); pts.push([x, y]); for (let k = -1; k <= 1; k++) B.set(x + k, y, rc('dirt', 3)); for (let k = -1; k <= 1; k++) B.set(x + k, y + 1, rc('dirt', 3)); for (let k = -1; k <= 1; k++) B.set(x + k, y + 2, rc('dirt', 3)); for (let k = -1; k <= 1; k++) B.set(x + k, y + 3, rc('dirt', 3)); }
  const towns = []; for (let i = 0; i < 7; i++){ const p = pts[Math.floor((i + .5)/7*pts.length)], tx = p[0] + (i % 2 ? 14 : -14), ty = p[1]; towns.push([tx, ty]);
    for (let k = 0; k < 6; k++){ const hx = tx + (r() - .5)*14, hy = ty + (r() - .5)*10, M = new Mask(FW, H).rect(hx, hy, 4, 3).poly([[hx - 1, hy], [hx + 2, hy - 3], [hx + 5, hy]]); solid(B, M, 'stone', {k: 1}); } }
  return {c: B.canvas(), h: H, towns, live: (g, t, cam) => { towns.forEach(([tx, ty], i) => { const lit = t > (6 - i)*1.4; if (!lit) return; const y = ty - cam;
      flame(g, tx, y - 4, 4, 7, t, i); softLight(g, tx, y - 6, 22, '255,170,80', .55);
      for (let k = 0; k < 4; k++) dot(g, tx + (k - 2)*3, y + 3, [255, 210, 120], .9); }); }}; }

/* ---- beat 8: the Unending rises at the Ashgate, then the view drops into the mountain to its roots ---- */
export function* rise(info){ const H = 560, B = new Buf(FW, H);
  skyBands(B, 0, 250, ['#2a2a52', '#4a3a6a', '#8a5a7a', '#d08a7a', '#f0c090']);
  for (let y = 40; y < 140; y++) for (let x = 0; x < FW; x++) if (fbm(x*.04, y*.1, 8) > .6) B.set(x, y, mix([230, 180, 170], [120, 90, 130], (y - 40)/100));      // the clouds
  const peaks = new Mask(FW, H); for (let x = 0; x < FW; x++){ const t = 150 + Math.round(Math.abs(Math.sin(x*.05))*40 + fbm(x*.08, 3, 2)*30); peaks.rect(x, t, 1, H); }
  solid(B, peaks, 'rock', {n: .2}); peaks.each((x, y) => { if (y < 200 && fbm(x*.1, y*.1, 6) > .45) B.set(x, y, rc('snow', 1 + (x > 72 ? 1 : 0))); });
  for (let y = 290; y < H; y++) for (let x = 0; x < FW; x++){ const n = fbm(x*.05, y*.05, 31), band = Math.floor(y/18) % 2; B.set(x, y, mix(rc('rock', 2 + band*.6 + (n - .5)), [60, 30, 90], Math.max(0, (y - 380)/200)*.6)); }      // the cut-away rock
  const gate = new Mask(FW, H).rect(56, 236, 32, 40); gate.ell(72, 236, 16, 10); solid(B, gate, ['#5a4a5a', '#3a2e3e', '#2a2030', '#1a1420', '#0e0a12']);
  const crypt = new Mask(FW, H).rect(40, 320, 64, 24).rect(30, 360, 84, 20); crypt.each((x, y) => B.set(x, y, mix([50, 40, 60], [90, 60, 110], (x % 8)/8)));
  haze(B, [200, 140, 150], .06);
  const spire = yield* spireModel(), roots = yield* rootsModel();
  return {c: B.canvas(), h: H, live: (g, t, cam) => { const st = Math.min(4, Math.max(0, Math.floor((t - .8)/1.6) + 1)), up = st/4, sh = t > .8 && t < 7.4 && ((t - .8) % 1.6) < .3 ? 1 : 0;
      if (up > 0){ const vis = Math.round(spire.height*up); g.save(); g.beginPath(); g.rect(0, 0, FW, 270 - cam); g.clip(); g.drawImage(spire, 0, spire.height - vis, spire.width, vis, 72 - (spire.width >> 1) + sh, 268 - vis - cam, spire.width, vis); g.restore();
        softLight(g, 72, 240 - cam, 40, '255,230,170', .35); }
      for (let i = 0; i < 9; i++) if (t > .8) dot(g, 66 + (i*5) % 14, 246 + (i*7) % 26 - cam, [255, 240, 200], .5 + .5*Math.sin(t*9 + i));      // the seal cracking with light
      if (t > 6){ const k = Math.min(1, (t - 6)/4), vis = Math.round(260*k); g.drawImage(roots, 0, 0, FW, Math.min(220, vis), 0, 292 - cam, FW, Math.min(220, vis)); softLight(g, 72, 520 - cam, 80, '150,90,230', .3 + .15*Math.sin(t*2)); } }}; }
