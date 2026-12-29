/* The wild things live their own lives on the realm map (iq-m5-463; his picks of 28 Dec, "herds, flocks, and wolves on the
   hunt"): herds by country (red deer, reindeer, wild goats, ponies, elk, boar) that keep to the high ground in summer and
   come down for the winter, graze, lie up, watch the road and bolt; a wolf pack that trails one from downwind, creeps in,
   runs, and brings down the slowest or goes hungry, by the ground, the snow, the light and who stands; and what flies over
   (geese by the season, rooks home to roost, gulls, a buzzard on the wind, starlings at dusk). View only: nothing here is
   read by the sim or kept in a save, no traveller is ever harmed or held up, and a herd is where its country, the seed and
   the season put it. Drawn by view/realmmap.js; geese pass over the scenes too (skeins). */
import { memo, cv, S as SP, outline, OUT } from './realmart.js'; import { OVER } from './skies.js';

export const WILD = {on: true, cell: 210, see: 420, most: 7, wary: 30, bolt: 17, road: 15, spell: 45, pack: .012, day: .003, stamina: 8.5, feed: 45, geese: .016, small: .03, star: .02};
const h3 = (a, b, c) => { let h = (a | 0)*374761393 + (b | 0)*668265263 + (c | 0)*1274126177; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const R = (a, b) => a + Math.random()*(b - a), hyp = Math.hypot;

/* each kind: how many, its coat (lit, body, dark), its size (body long, body deep, leg), how fast it goes, the ground it
   keeps to, whether it stands to a pack (grown beasts in a ring) and whether it is about by night */
export const KINDS = {
  deer: {n: [5, 11], C: ['#b07a4a', '#8a5a36', '#5e3c24'], rump: '#e8d8bc', L: 8, D: 3, leg: 3, horn: 'stag', run: 13.5, on: ['hills', 'farm', 'wood', 'marsh']},
  reindeer: {n: [9, 16], C: ['#cfc6ba', '#9c9088', '#665c58'], rump: '#f2ece2', L: 8, D: 3, leg: 3, horn: 'rein', run: 13, on: ['tundra', 'rime', 'glass', 'pines']},
  goat: {n: [4, 9], C: ['#d2c8b4', '#a2947e', '#6a5e50'], rump: null, L: 6, D: 3, leg: 2, horn: 'curl', run: 12.5, on: ['peaks', 'hills', 'ash']},
  pony: {n: [4, 8], C: ['#b89468', '#8c6a48', '#4a3628'], rump: null, L: 9, D: 3, leg: 4, horn: 'mane', run: 14.5, on: ['hills', 'farm', 'marsh', 'tundra'], stand: true},
  elk: {n: [3, 6], C: ['#7a5c44', '#54402f', '#33261d'], rump: '#8a7258', L: 10, D: 4, leg: 4, horn: 'palm', run: 13, on: ['pines', 'marsh', 'wood', 'tundra'], stand: true},
  boar: {n: [4, 8], C: ['#6a584a', '#473a32', '#2a221e'], rump: null, L: 7, D: 3, leg: 2, horn: 'tusk', run: 11.5, on: ['wood', 'marsh', 'farm', 'pines'], night: true},
};
/* which herd a country keeps */
export function kindOf(biome, reg, h){
  if (biome === 'tundra' || biome === 'rime' || biome === 'glass') return h < .72 ? 'reindeer' : 'elk';
  if (biome === 'pines') return h < .5 ? 'elk' : h < .75 ? 'reindeer' : 'boar'; if (biome === 'peaks') return 'goat'; if (biome === 'ash') return h < .4 ? 'goat' : null;
  if (biome === 'hills') return reg === 'cinder' ? 'goat' : h < .4 ? 'deer' : h < .7 ? 'pony' : 'goat';
  if (biome === 'marsh') return h < .45 ? 'pony' : h < .75 ? 'boar' : 'deer'; if (biome === 'wood') return h < .6 ? 'deer' : 'boar'; if (biome === 'farm') return h < .7 ? 'deer' : 'pony'; return null; }
const HIGH = {peaks: 4, hills: 3, tundra: 3, glass: 2, pines: 1, ash: 1, wood: 0, farm: 0, marsh: 0, rime: 2};

/* ---------------------------------------------------------------- the drawings: facing right (the map flips them), a few pixels
   each like the map's own deer. fr: 0 head up, 1 grazing, 2 and 3 the two halves of a run, 4 lying, 5 a walk's other step */
export function beast(kind, v, fr, white){ const young = v % 5 === 4, male = v % 4 === 0 && !young; return memo(`~w${kind}${young ? 'y' : male ? 'm' : ''}${fr}${white ? 'w' : ''}`, () => {
  const K = KINDS[kind], C = K.C, k = young ? -2 : 0, L = K.L + k, D = Math.max(2, K.D + (young ? -1 : 0)), leg = Math.max(2, K.leg + (young ? -1 : 0)), c = cv(24, 20), g = c.getContext('2d'), ax = 11, ay = 18, r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const x0 = ax - Math.floor(L/2), x1 = x0 + L, lie = fr === 4, lift = fr === 2 ? 1 : 0, y0 = ay - (lie ? 1 : leg) - D - lift, yb = y0 + D;
  if (!lie){ const F = fr === 2 ? [[-2, -1], [-1, 0], [L, 1], [L + 1, 0]] : fr === 3 ? [[2, 1], [3, 0], [L - 4, 1], [L - 3, 0]] : fr === 5 ? [[1, 1], [0, 0], [L - 3, 1], [L - 1, 0]] : [[0, 1], [1, 0], [L - 3, 1], [L - 1, 0]];
    for (const [o, far] of F) r(x0 + Math.min(L - 1, Math.max(0, o)) + (o < 0 ? o : o >= L ? 1 : 0), yb, 1, leg - (fr === 2 ? 1 : 0), far ? C[2] : C[1]); }
  r(x0, y0, L, D, C[1]); r(x0, y0, L, 1, white ? '#eef2f8' : C[0]); r(x0 + 1, yb - 1, L - 2, 1, C[2]); if (K.rump) r(x0, y0, 1, 2, K.rump); if (kind === 'elk' || kind === 'boar') r(x1 - 4, y0 - 1, 3, 1, C[0]);      // (the hump at the shoulder)
  const nk = K.horn === 'tusk' ? 1 : leg - 1, up = fr !== 1, run = fr === 2 || fr === 3, hx = x1 + (run ? 1 : 0), hy = up ? y0 - (lie ? 1 : run ? Math.max(0, nk - 2) : nk) : ay - 3;
  if (up){ r(x1 - 1, hy, 2, y0 - hy + 2, C[1]); r(x1 - 1, hy, 1, y0 - hy + 1, C[0]); } else r(x1, y0 + 1, 1, Math.max(1, hy - y0), C[1]);
  r(hx, hy - (up ? 1 : 0), 3, 2, C[1]); r(hx, hy - (up ? 1 : 0), 2, 1, C[0]); r(hx + 2, hy + (up ? 0 : 1), 1, 1, '#2a1a10');
  const ty = hy - (up ? 2 : 1), H = '#d8c8a8', dark = '#4a4038';
  if (K.horn === 'mane'){ r(x1 - 1, hy - 1, 1, y0 - hy + 2, '#e6d6b0'); r(x0 - 1, y0, 1, 3, '#d8c49a'); }
  else if (K.horn === 'tusk'){ r(hx + 2, hy + 1, 1, 1, '#efe8d8'); r(x0 + 2, y0 - 1, L - 4, 1, C[2]); }
  else if (K.horn === 'curl'){ if (!young){ r(hx, ty, 1, 1, dark); r(hx - 1, ty - 1, 1, 1, dark); r(hx - 2, ty, 1, male ? 2 : 1, dark); } }
  else if (male || (K.horn === 'rein' && !young)){ const b = male ? 1 : 0; r(hx, ty - 1, 1, 2, H); r(hx - 1, ty - 2 - b, 1, 2, H); if (b){ r(hx + 1, ty - 2, 1, 1, H); r(hx - 2, ty - 3, 1, 1, H); }
    if (K.horn === 'palm'){ r(hx - 3, ty - 3, 3, 2, H); r(hx + 1, ty - 3, 3, 2, H); r(hx - 4, ty - 4, 1, 1, H); r(hx + 4, ty - 4, 1, 1, H); } if (K.horn === 'rein'){ r(hx - 2, ty - 4, 1, 2, H); r(hx + 1, ty - 1, 1, 1, H); } }
  else r(hx, ty, 1, 1, C[2]);
  outline(c, OUT); return SP(c, ax, ay); }); }
/* a wolf: 0 stood, 1 head down (feeding, or creeping when low), 2 and 3 running, 4 lying, 5 a trot's other step, 6 creeping */
export function wolf(v, fr, pale){ return memo(`~wf${v % 3}${fr}${pale ? 'p' : ''}`, () => { const c = cv(18, 13), g = c.getContext('2d'), ax = 8, ay = 11, C = pale ? ['#e6e8ec', '#b8bcc6', '#7e8490'] : [['#9a968e', '#6e6a64', '#403c3a'], ['#8a8078', '#5a5048', '#302a28'], ['#b0a898', '#807668', '#4c443c']][v % 3], r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const lie = fr === 4, low = fr === 6, lg = lie ? 1 : low ? 2 : 3, y0 = ay - lg - 2, F = fr === 2 ? [-5, -4, 4, 5] : fr === 3 ? [-1, 0, 0, 1] : fr === 5 ? [-2, -3, 1, 3] : [-3, -2, 2, 3];
  if (!lie) F.forEach((x, i) => r(ax + x, y0 + 2, 1, lg, i % 2 ? C[1] : C[2]));
  r(ax - 3, y0, 7, 2, C[1]); r(ax - 3, y0, 7, 1, C[0]); r(ax - 1, y0 + 1, 4, 1, C[2]); r(ax - 5, y0 + (fr === 2 || fr === 3 ? 0 : 1), 2, 1, C[1]); r(ax - 6, y0 + (fr === 2 || fr === 3 ? 0 : 2), 1, 1, C[2]);
  const hy = fr === 1 ? ay - 2 : low ? y0 : y0 - 1; r(ax + 4, hy, 2, 2, C[1]); r(ax + 4, hy, 2, 1, C[0]); r(ax + 6, hy + 1, 1, 1, '#1a1414'); r(ax + 4, hy - 1, 1, 1, C[2]);
  outline(c, OUT); return SP(c, ax, ay); }); }

/* ---------------------------------------------------------------- how it lives. M (from view/realmmap.js, once a tick): cam, inView(x,
   y), hour, sum (1 midsummer to 0 midwinter), month, day, night, kind(x, y), reg(x, y), free(x, y) (dry open ground clear of
   towns and roads), snow(x, y), folk [[x, y]], shy(x, y) (a great beast by), iso(x, y), wind, foul */
const clearWay = (M, x0, y0, x1, y1) => { const n = Math.ceil(hyp(x1 - x0, y1 - y0)/7); for (let i = 1; i <= n; i++) if (M.wet(x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n)) return false; return true; };
/* its stands through the year, low to high: a herd is at the one the season gives */
function* stands(M, i, j){ const C = WILD.cell, cx = (i + .5 + (h3(i, j, 1) - .5)*.6)*C, cy = (j + .5 + (h3(i, j, 2) - .5)*.6)*C, kind = kindOf(M.kind(cx, cy), M.reg(cx, cy), h3(i, j, 3)); if (!kind) return null;
  const on = KINDS[kind].on, out = []; for (let k = 0; k < 12; k++){ yield; const a = h3(i, j, 10 + k)*6.283, d = 20 + h3(i, j, 40 + k)*75, x = cx + Math.cos(a)*d, y = cy + Math.sin(a)*d, b = M.kind(x, y); if (on.includes(b) && M.free(x, y, 7)) out.push([HIGH[b]*100 - y*(kind === 'reindeer' ? .3 : .1), x, y]); }
  return out.length ? {kind, at: out.sort((p, q) => p[0] - q[0]).map(p => [p[1], p[2]])} : null; }
const standNow = (H, M) => H.at[Math.min(H.at.length - 1, Math.floor(M.sum*H.at.length))];

export class Wild {
  constructor(){ this.herds = new Map(); this.pack = null; this.air = []; this.fallen = []; this.t = 0; this.scan = 0; }
  spread(H, M, x, y, k = 1){ const n = H.an.length, w = 6 + Math.sqrt(n)*4.2*k; H.an.forEach((a, i) => { const q = i*2.4 + a.h*.9, d = w*Math.sqrt((i + .6)/n); let m = d; for (let t = 0; t < 4 && M.wet(x + Math.cos(q)*m, y + Math.sin(q)*m); t++) m *= .55; a.gx = x + Math.cos(q)*m; a.gy = y + Math.sin(q)*m; }); H.x = x; H.y = y; }
  born(M, i, j, T){ if (!T) return null; const K = KINDS[T.kind], n = K.n[0] + Math.floor(h3(i, j, 5)*(K.n[1] - K.n[0] + 1)), H = {...T, i, j, st: 'graze', t: R(5, WILD.spell), an: []};
    for (let k = 0; k < n; k++) H.an.push({v: Math.floor(h3(i*31 + k, j, 6)*60), h: h3(i, j*31 + k, 7)*6.28, fit: .86 + h3(i + k*7, j - k, 8)*.24, x: 0, y: 0, vx: 1, vy: 0, go: 0, wait: 0, up: 0});
    H.an[0].v = 0; if (n > 4) H.an[n - 1].v = 4; for (const a of H.an) if (a.v % 5 === 4 && a.v % 4) a.fit -= .06; const [x, y] = standNow(H, M); this.spread(H, M, x, y); for (const a of H.an){ a.x = a.gx; a.y = a.gy; a.vx = Math.cos(a.h); a.vy = Math.sin(a.h); } return H; }
  /* off somewhere: the whole herd by one goal, those nearest it first */
  send(H, M, x, y, sp, st){ const c = H.an.slice().sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y)); this.spread(H, M, x, y); c.forEach((a, k) => { a.wait = st === 'bolt' ? k*.05 + Math.random()*.2 : k*.55 + Math.random()*.8; a.go = sp; }); H.st = st; }
  flee(H, M, px, py){ const a0 = Math.atan2(H.y - py, H.x - px); let best = null; for (const d of [0, .4, -.4, .8, -.8, 1.3, -1.3]) for (const l of [105, 75, 50]){ const x = H.x + Math.cos(a0 + d)*l, y = H.y + Math.sin(a0 + d)*l; if (M.free(x, y, 0) && clearWay(M, H.x, H.y, x, y)){ best = [x, y]; break; } if (best) break; }
    if (!best) best = [H.x + Math.cos(a0)*22, H.y + Math.sin(a0)*22]; this.send(H, M, best[0], best[1], KINDS[H.kind].run, 'bolt'); }
  tick(M, dt){ if (!WILD.on || !(dt > 0)) return; dt = Math.min(dt, .1); this.t += dt; const C = WILD.cell;
    if ((this.scan -= dt) <= 0){ this.scan = .5; const [cx, cy] = M.cam, r = WILD.see, near = [];
      for (let j = Math.floor((cy - r)/C); j <= (cy + r)/C; j++) for (let i = Math.floor((cx - r)/C); i <= (cx + r)/C; i++) near.push([hyp((i + .5)*C - cx, (j + .5)*C - cy), i, j]);
      for (const [d, i, j] of near.sort((a, b) => a[0] - b[0])){ const k = i + ',' + j; if (d > r) break; if (!this.herds.has(k)){ if (!this.making) this.making = {k, i, j, at: stands(M, i, j)}; break; } }
      for (const [k, H] of this.herds){ const [i, j] = k.split(',').map(Number); if (hyp((i + .5)*C - cx, (j + .5)*C - cy) > r*1.8 && !(this.pack && this.pack.H === H)) this.herds.delete(k); }
      this.fallen = this.fallen.filter(f => M.inView(f.x, f.y) || (this.pack && this.pack.kill === f)); }
    { const B = this.making, r = B && B.at.next(); if (r && r.done){ this.making = null; this.herds.set(B.k, this.born(M, B.i, B.j, r.value)); } }      // (one herd at a time, one place looked at a frame, so no frame pays for a country)
    for (const H of this.herds.values()) if (H) this.herd(H, M, dt); this.wolves(M, dt); this.flights(M, dt); }
  herd(H, M, dt){ const K = KINDS[H.kind], rest = K.night ? M.hour >= 8 && M.hour < 17 : M.hour >= 22 || M.hour < 4.5; H.t -= dt;
    H.look = (H.look || 0) - dt; if (H.look <= 0 && H.st !== 'bolt' && H.st !== 'bay'){ H.look = .3; let d = 1e9, p = null; for (const q of M.folk){ const e = hyp(q[0] - H.x, q[1] - H.y); if (e < d){ d = e; p = q; } }
      if (d < WILD.bolt + (rest ? -4 : 0)) this.flee(H, M, p[0], p[1]); else if (d < WILD.wary && H.st !== 'wary' && H.st !== 'walk'){ H.st = 'wary'; H.t = R(1.8, 4.5); H.see = p; for (const a of H.an) a.wait = Math.random()*.7; } }
    if (H.st === 'wary' && H.t <= 0){ const p = H.see; if (p && hyp(p[0] - H.x, p[1] - H.y) < WILD.wary + 8) this.roam(H, M, p); else { H.st = 'graze'; H.t = R(12, WILD.spell); } }
    else if (H.st === 'graze' && H.t <= 0){ if (rest) H.t = R(20, 60); else this.roam(H, M, null); }
    let moving = 0; for (const a of H.an){ if (a.wait > 0){ a.wait -= dt; if (a.go) moving++; if (H.st !== 'wary') continue; }
      const dx = a.gx - a.x, dy = a.gy - a.y, d = hyp(dx, dy); a.down = false;
      if (a.go){ if (d < 1.5){ a.go = 0; continue; } moving++; const s = a.go*(a.go > 6 ? a.fit*(M.snow(a.x, a.y) ? .82 : 1) : 1)*Math.min(1, .35 + d/12), w = a.go > 6 ? Math.sin(this.t*2.1 + a.h*3)*.22 : 0, c = Math.cos(w), sn = Math.sin(w), ux = (dx*c - dy*sn)/d, uy = (dx*sn + dy*c)/d; a.vx = ux; a.vy = uy; a.x += ux*s*dt; a.y += uy*s*dt; a.od = (a.od || 0) + s*dt; continue; }
      if (H.st === 'wary'){ if (a.wait <= 0 && H.see){ a.up = 1; a.vx = H.see[0] - a.x; a.vy = H.see[1] - a.y; } continue; }
      if (H.st === 'bay'){ a.up = 1; continue; }
      if (rest && a !== H.an[Math.floor(this.t/40) % H.an.length]){ a.down = (a.lay = (a.lay || R(0, 25)) - dt*1.0) <= 0 || a.lay < .01; if (a.lay < .01) a.lay = .001; a.up = 1; continue; } a.lay = 0;
      if (d > 1){ a.x += dx/d*1.5*dt; a.y += dy/d*1.5*dt; a.vx = dx; a.vy = dy; a.od = (a.od || 0) + 1.5*dt; a.step = true; a.up = 0; } else { a.step = false; a.nx = (a.nx || R(1, 9)) - dt; if (a.nx <= 0){ a.nx = R(3, 14); if (Math.random() < .5) a.up = a.up ? 0 : 1; else { const q = Math.random()*6.28, l = R(2, 5), x = a.x + Math.cos(q)*l, y = a.y + Math.sin(q)*l; if (hyp(x - H.x, y - H.y) < 6 + Math.sqrt(H.an.length)*5 && !M.wet(x, y) && !H.an.some(b => b !== a && hyp(b.gx - x, b.gy - y) < 5)){ a.gx = x; a.gy = y; } } } } }
    if ((H.st === 'walk' || H.st === 'bolt') && !moving){ if (H.st === 'bolt'){ H.st = 'wary'; H.t = R(2, 5); } else { H.st = 'graze'; H.t = R(15, WILD.spell*1.6); } } }
  /* on to fresh grass: towards the season's stand, or about it; away from who comes by */
  roam(H, M, from){ const T = standNow(H, M), on = KINDS[H.kind].on, far = hyp(T[0] - H.x, T[1] - H.y) > 45; for (let n = 0; n < 10; n++){ const a = from ? Math.atan2(H.y - from[1], H.x - from[0]) + R(-.9, .9) : far && n < 5 ? Math.atan2(T[1] - H.y, T[0] - H.x) + R(-.4, .4)*n : Math.random()*6.28, l = R(18, 42), x = H.x + Math.cos(a)*l, y = H.y + Math.sin(a)*l;
      if (on.includes(M.kind(x, y)) && M.free(x, y, 4) && clearWay(M, H.x, H.y, x, y)){ this.send(H, M, x, y, 3.2, 'walk'); return; } } H.st = 'graze'; H.t = R(8, 25); }

  /* ---- the pack: one at a time in the country round the view */
  wolves(M, dt){ const P = this.pack; if (!P){ if ((this.pk = (this.pk || 0) - dt) > 0) return; this.pk = 1; const dusk = M.hour >= 17.5 || M.hour < 8, p = dusk ? WILD.pack : M.sum < .3 ? WILD.day*2 : WILD.day; if (Math.random() < p*(1.6 - M.sum)) this.rouse(M); return; }
    const H = P.H; P.t -= dt; const lead = P.w[0], near = H.an.reduce((m, a) => Math.min(m, ...P.w.map(w => hyp(w.x - a.x, w.y - a.y))), 1e9), run = (w, x, y, s) => { const dx = x - w.x, dy = y - w.y, d = hyp(dx, dy); if (d < .8){ w.go = 0; return d; } const q = Math.min(d, s*dt); w.x += dx/d*q; w.y += dy/d*q; w.vx = dx; w.vy = dy; w.od = (w.od || 0) + q; w.go = s; return d; };
    if (P.st !== 'off' && M.folk.some(q => hyp(q[0] - lead.x, q[1] - lead.y) < 34)) this.quit(M);
    if (P.st === 'trail'){ const d = run(lead, P.x, P.y, 5.6); this.file(P, run, 5.6); if (d < 1.5){ P.st = 'stalk'; const a0 = Math.atan2(P.y - H.y, P.x - H.x); P.w.forEach((w, i) => { w.a = a0 + (i - (P.w.length - 1)/2)*.42; }); P.t = 40; } if (H.st === 'bolt') this.quit(M); }
    else if (P.st === 'stalk'){ let there = 0; const heads = H.an.filter(a => a.up && !a.down).length/H.an.length; for (const w of P.w){ const r = 20 + Math.sqrt(H.an.length)*3, d = run(w, H.x + Math.cos(w.a)*r, H.y + Math.sin(w.a)*r, heads > .7 ? .6 : 2.6); if (d < 2) there++; }
      /* seen: by daylight and by how many heads are up, less over snow for a pale pack; or all in their places */
      const eye = 8 + 7*heads + (M.night ? 0 : 5) - (P.pale && M.snow(lead.x, lead.y) ? 4 : 0); if (near < eye || there === P.w.length || P.t <= 0) this.rush(M); else if (H.st === 'bolt') this.quit(M); }
    else if (P.st === 'chase'){ const Q = P.prey, l = hyp(Q.vx, Q.vy) || 1; P.w.forEach((w, i) => { const f = (i % 3 - 1)*5; run(w, Q.x - Q.vy/l*f + Q.vx/l*3, Q.y + Q.vx/l*f + Q.vy/l*3, 12.3*(M.snow(w.x, w.y) ? .94 : 1)*(1 - i*.012)); });
      if (P.w.some(w => hyp(w.x - Q.x, w.y - Q.y) < 2.4)){ H.an = H.an.filter(a => a !== Q); const f = {x: Q.x, y: Q.y, v: Q.v, kind: H.kind, vx: Q.vx, vy: Q.vy}; this.fallen.push(f); P.kill = f; f.crows = Array.from({length: 4 + Math.floor(Math.random()*4)}, (_, i) => ({a: R(0, 6.28), r: R(9, 17), d: R(5, 28), i})); P.st = 'feed'; P.t = R(.7, 1.3)*WILD.feed; P.w.forEach((w, i) => { w.a = i/P.w.length*6.28 + .5; }); } else if (P.t <= 0 || (!Q.go && P.t < WILD.stamina - 2)) this.quit(M); }
    else if (P.st === 'bay'){ P.w.forEach(w => { w.a += dt*(.16 + .1*Math.sin(this.t*.5)); run(w, H.x + Math.cos(w.a)*P.r, H.y + Math.sin(w.a)*P.r*.9, 5); }); for (const a of H.an){ const w = P.w.reduce((m, q) => hyp(q.x - a.x, q.y - a.y) < hyp(m.x - a.x, m.y - a.y) ? q : m); a.vx = w.x - a.x; a.vy = w.y - a.y; } if (P.t <= 0){ H.st = 'wary'; H.see = [lead.x, lead.y]; H.t = 5; this.quit(M); } }
    else if (P.st === 'feed'){ for (const [i, w] of P.w.entries()){ const d = run(w, P.kill.x + Math.cos(w.a)*6, P.kill.y + Math.sin(w.a)*5, 4); w.eat = d < 1 && Math.sin(this.t*.35 + i*1.7) > -.55; if (d < 1){ w.vx = P.kill.x - w.x; w.vy = P.kill.y - w.y; } } if (P.t <= 0) this.quit(M); }
    else { run(lead, P.x, P.y, P.tired > 0 ? 2.4 : 5.2); P.tired -= dt; this.file(P, run, 5.2); if (!P.w.some(w => M.inView(w.x, w.y)) && P.t <= 0 || hyp(lead.x - M.cam[0], lead.y - M.cam[1]) > WILD.see*1.6) this.pack = null; else if (hyp(lead.x - P.x, lead.y - P.y) < 2) this.away(M, P); } }
  /* one behind another in the leader's own prints */
  file(P, run, s){ const L = P.w[0], T = P.tr || (P.tr = []); if (!T.length || hyp(T[0][0] - L.x, T[0][1] - L.y) > 1.5) T.unshift([L.x, L.y]); T.length = Math.min(T.length, 40); P.w.forEach((w, i) => { if (i){ const q = T[Math.min(T.length - 1, i*4)]; if (hyp(q[0] - w.x, q[1] - w.y) > 1) run(w, q[0], q[1], s*1.15); else w.go = 0; } }); }
  rouse(M){ const C = [...this.herds.values()].filter(H => H && H.kind !== 'boar' && H.an.length > 2 && (H.st === 'graze' || H.st === 'walk') && hyp(H.x - M.cam[0], H.y - M.cam[1]) < WILD.see*.8 && !M.shy(H.x, H.y) && !M.folk.some(q => hyp(q[0] - H.x, q[1] - H.y) < 70)); if (!C.length) return; const H = C[Math.floor(Math.random()*C.length)];
    for (let n = 0; n < 14; n++){ const a = R(-1, 1)*(1 + n*.2), d = R(120, 180), x = H.x + Math.cos(a)*d, y = H.y - Math.sin(a)*d*.8, px = H.x + Math.cos(a)*50, py = H.y - Math.sin(a)*42;      // (the wind blows east: they come at a herd with it in their faces)
      if (!M.free(x, y, 0) || M.inView(x, y) && M.kind(x, y) !== 'wood' && M.kind(x, y) !== 'pines' || !clearWay(M, x, y, px, py) || !clearWay(M, px, py, H.x, H.y)) continue;
      const k = 3 + Math.floor(Math.random()*4), pale = ['tundra', 'rime', 'glass'].includes(M.kind(x, y)); this.pack = {H, st: 'trail', t: 60, x: px, y: py, pale, w: Array.from({length: k}, (_, i) => ({x: x + i*4*Math.cos(a), y: y - i*4*Math.sin(a), vx: px - x, vy: py - y, v: i + n, go: 0}))}; return; } }
  /* the rush: big beasts, enough of them grown, close up and stand; the rest run, and the pack picks the one that can least */
  rush(M){ const P = this.pack, H = P.H, K = KINDS[H.kind], L = P.w[0], grown = H.an.filter(a => a.v % 5 !== 4).length; if (K.stand && grown >= P.w.length - 1){ H.st = 'bay'; const n = H.an.length; H.an.forEach((a, i) => { const y = a.v % 5 === 4, q = i/n*6.28; a.gx = H.x + (y ? 0 : Math.cos(q)*6); a.gy = H.y + (y ? 0 : Math.sin(q)*5); a.go = 6; a.wait = 0; }); P.st = 'bay'; P.r = 15 + n; P.t = R(9, 17); return; }
    this.flee(H, M, L.x, L.y); P.prey = H.an.reduce((m, a) => { const w = q => q.fit*40 + Math.min(...P.w.map(o => hyp(o.x - q.x, o.y - q.y))); return w(a) < w(m) ? a : m; }); P.st = 'chase'; P.t = WILD.stamina; }
  away(M, P){ const L = P.w[0]; for (let n = 0; n < 12; n++){ const a = P.H ? Math.atan2(L.y - P.H.y, L.x - P.H.x) + R(-1, 1)*(.4 + n*.2) : R(0, 6.28), d = R(110, 200), x = L.x + Math.cos(a)*d, y = L.y + Math.sin(a)*d; if (M.free(x, y, 0) && clearWay(M, L.x, L.y, x, y)){ P.x = x; P.y = y; return; } } P.x = L.x + R(-60, 60); P.y = L.y + R(-60, 60); }
  quit(M){ const P = this.pack; P.tired = P.st === 'chase' ? 6 : 0; P.st = 'off'; P.t = 12; P.kill = null; P.tr = null; this.away(M, P); }

  /* ---- what flies: each goes its own way for its own reason, never all one way across */
  flights(M, dt){ const A = this.air, [cx, cy] = M.cam, dusk = M.hour >= 16.5 && M.hour < 20, day = M.hour >= 5.5 && M.hour < 20, count = k => A.filter(f => f.k === k).length, off = (hd, d = 330) => [cx - Math.cos(hd)*d + R(-150, 150)*Math.abs(Math.sin(hd)), cy - Math.sin(hd)*d + R(-150, 150)*Math.abs(Math.cos(hd))];
    if (!M.foul){ const south = M.month >= 6 && M.month <= 8, north = M.month === 0 || M.month === 1;
      if (count('geese') < 2 && Math.random() < dt*(south || north ? WILD.geese : WILD.geese*.2)){ const hd = south ? Math.PI/2 + R(-.45, .45) : north ? -Math.PI/2 + R(-.45, .45) : R(0, 6.28), [x, y] = off(hd); A.push({k: 'geese', x, y, hd, sp: R(17, 21), n: south || north ? 7 + Math.floor(R(0, 14)) : 2 + Math.floor(R(0, 4)), arm: R(.3, .7), s: R(0, 9), t: 0}); }
      if (day && count('rooks') < 2 && Math.random() < dt*WILD.small*(dusk ? 2 : 1)){ const hd = R(0, 6.28), [x, y] = off(hd), b = M.kind(cx, cy); const gull = M.sea(cx, cy); A.push({k: 'rooks', gull, x, y, hd, turn: 0, sp: R(11, 16), n: 3 + Math.floor(R(0, b === 'peaks' || b === 'rime' ? 3 : 9)), s: R(0, 9), t: 0}); }
      if (M.hour >= 9 && M.hour < 17 && !count('kite') && Math.random() < dt*.02) A.push({k: 'kite', x: cx + R(-130, 130), y: cy + R(-130, 130), r: R(14, 26), hd: R(0, 6.28), n: 1, w: Math.random() < .5 ? -1 : 1, s: 0, t: 0, life: R(35, 80)});
      if (dusk && M.sum < .55 && !count('star') && Math.random() < dt*WILD.star){ for (let n = 0; n < 8; n++){ const x = cx + R(-150, 150), y = cy + R(-120, 120), b = M.kind(x, y); if (b === 'marsh' || b === 'farm' || b === 'wood'){ A.push({k: 'star', x, y, n: 180, s: R(0, 99), t: 0, life: R(40, 90), hd: 0}); break; } } } }
    for (const f of A){ f.t += dt; if (f.k === 'kite'){ f.hd += f.w*dt*.55; continue; } if (f.k === 'star') continue; if (f.k === 'rooks'){ f.turn += (Math.random() - .5)*dt*1.2; f.turn *= 1 - dt*.6; f.hd += f.turn*dt; } else f.hd += Math.sin(f.t*.11 + f.s)*dt*.02; f.x += Math.cos(f.hd)*f.sp*dt; f.y += Math.sin(f.hd)*f.sp*dt; }
    this.air = A.filter(f => (f.life ? f.t < f.life : true) && hyp(f.x - cx, f.y - cy) < 620); }

  /* ---------------------------------------------------------------- drawn: the beasts among the travellers (put: the map's own way
     in, so a tree before one stands before it), a soft still shadow under each */
  draw(c, S, put, vw, vh, snowAt){ if (!WILD.on) return; const Z = []; const add = (x, y, o) => { const [sx, sy] = S(x, y); if (sx > -14 && sx < vw + 14 && sy > -4 && sy < vh + 20) Z.push({x: sx, y: sy, ...o}); };
    for (const f of this.fallen) add(f.x, f.y, {sp: beast(f.kind, f.v, 4), fl: f.vx - f.vy < 0, sw: 5});
    for (const H of this.herds.values()) if (H){ const [hx, hy] = S(H.x, H.y); if (hx < -160 || hx > vw + 160 || hy < -120 || hy > vh + 120) continue; for (const a of H.an){ const fast = a.go > 6 && a.wait <= 0, step = a.go || a.step, fr = a.down ? 4 : fast ? 2 + (Math.floor((a.od || 0)/3.2) & 1) : step && a.wait <= 0 ? (Math.floor((a.od || 0)/1.6) & 1 ? 5 : 0) : a.up ? 0 : 1; add(a.x, a.y, {sp: beast(H.kind, a.v, fr), fl: a.vx - a.vy < 0, sw: a.v % 5 === 4 ? 3 : 5, dust: fast && a}); } }
    if (this.pack) for (const w of this.pack.w){ const st = this.pack.st, fast = w.go > 9, fr = fast ? 2 + (Math.floor((w.od || 0)/3) & 1) : st === 'stalk' ? 6 : w.go ? (Math.floor((w.od || 0)/1.7) & 1 ? 5 : 0) : st === 'feed' && w.eat ? 1 : 0; add(w.x, w.y, {sp: wolf(w.v, fr, this.pack.pale), fl: w.vx - w.vy < 0, sw: 4, dust: fast && w}); }
    Z.sort((a, b) => a.y - b.y); for (const z of Z){ put(c, z.sp, z.x, z.y, z.fl, z.sw); if (z.dust){ const o = z.dust, d = z.fl ? 1 : -1, p = ((o.od || 0)/3.2) % 1; c.globalAlpha = .45*(1 - p); c.fillStyle = snowAt && snowAt(o.x, o.y) ? '#f4f8ff' : '#a89878'; c.fillRect(z.x + d*(5 + Math.round(p*3)), z.y - 1 - Math.round(p*2), 2, 1); c.fillRect(z.x + d*(4 + Math.round(p*4)), z.y, 1, 1); c.globalAlpha = 1; } } }
  /* the ravens a kill brings: round overhead, then down in ones and twos to hop about at its edge */
  ravens(c, S, now){ for (const f of this.fallen) if (f.crows){ f.at = f.at || this.t; const age = this.t - f.at, [X, Y] = S(f.x, f.y); for (const q of f.crows){ const k = Math.max(0, Math.min(1, (age - q.d)/3)), a = q.a + (1 - k)*age*.9, up = (1 - k)*34, hop = k >= 1 && Math.sin(now*.8 + q.i*2.3) > .8 ? Math.abs(Math.sin(now*9 + q.i))*2 : 0, x = Math.round(X + Math.cos(a)*(q.r + up*.5)), y = Math.round(Y + Math.sin(a)*(q.r + up*.4)*.55 - up - hop); if (age < q.d - 12) continue;
      if (k < 1) bird(c, x, y, Math.sin(now*8 + q.i) > 0 ? 1 : 0, false, f); else { c.globalAlpha = .3; c.fillStyle = '#000000'; c.fillRect(x - 1, Math.round(Y + Math.sin(a)*q.r*.55) + 1, 4, 1); c.globalAlpha = 1; c.fillStyle = '#17131f'; c.fillRect(x - 1, y - 1, 3, 2); c.fillRect(Math.sin(q.a*5 + Math.floor(now*.4 + q.i)) > 0 ? x + 2 : x - 2, y - 2 + (Math.sin(now*1.7 + q.i*3) > .4 ? 2 : 0), 1, 1); } } } }
  /* and what flies over it all, its shadow far below it on the land */
  sky(c, S, now, vw, vh, night){ if (!WILD.on) return; this.ravens(c, S, now); for (const f of this.air){ const [X, Y] = S(f.x, f.y), up = f.k === 'kite' ? 52 : 40; if (X < -140 || X > vw + 140 || Y < -120 || Y > vh + 160) continue;
      const hs = Math.atan2(Math.cos(f.hd) + Math.sin(f.hd), (Math.cos(f.hd) - Math.sin(f.hd))*2);      // (its heading as the map shows it)
      const sh = night ? 0 : .16; flock(f, hs, now, (x, y, w, big) => { if (sh && f.k !== 'star'){ c.fillStyle = '#0a0804'; c.globalAlpha = sh; c.fillRect(Math.round(X + x) + 12, Math.round(Y + y*.6), big ? 5 : 3, 1); c.globalAlpha = 1; } bird(c, Math.round(X + x), Math.round(Y + y) - up, w, big, f); }); } } }

/* where each of a flight is about its middle, and how its wings are */
export function flock(f, hs, now, at){ const c = Math.cos(hs), s = Math.sin(hs);
  if (f.k === 'kite'){ const x = Math.cos(f.hd)*f.r*1.4, y = Math.sin(f.hd)*f.r*.7; at(x, y, Math.sin(now*.9) > .92 ? 1 : 0, true); return; }
  if (f.k === 'star'){ const T = f.t, k = Math.min(1, T/6, Math.max(0, (f.life - T)/5)), n = Math.round(f.n*k), A = T*.55 + f.s, wx = 27 + 13*Math.sin(T*.31), wy = 10 + 6*Math.sin(T*.47 + 2), tw = Math.sin(T*.4)*1.6; for (let i = 0; i < n; i++){ const q = i*2.399, r = Math.sqrt((i + .5)/f.n), u = Math.cos(q + tw*r)*r, v = Math.sin(q + tw*r)*r; at(Math.cos(A)*40 + u*wx + v*10*Math.sin(A*1.7) + Math.sin(T*2 + i)*1.5, Math.sin(A*1.3)*16 + v*wy + u*u*8*Math.cos(A), 0, false); } return; }
  for (let i = 0; i < f.n; i++){ if (f.k === 'geese'){ const side = i % 2 ? 1 : -1, r = Math.ceil(i/2), short = side > 0 ? f.arm : 1, d = -r*6.5, w = side*r*3.6*short + Math.sin(now*.7 + i*.8 + f.s)*1.2; at(c*d - s*w, s*d*.7 + c*w*.8, Math.sin(now*7.5 - r*.8 + f.s) > 0 ? 1 : 0, true); }
    else { const q = i*2.399 + f.s, r = 5 + Math.sqrt(i)*7, bob = Math.sin(now*1.3 + i*2); at(Math.cos(q)*r - c*i*2 + bob*2, Math.sin(q)*r*.5 - s*i*1.4 + bob, Math.sin(now*(f.gull ? 5 : 8) + i*1.9) > 0 ? 1 : 0, f.gull); } } }
function bird(c, x, y, w, big, f){ if (f.k === 'star'){ c.fillStyle = '#120e18'; c.fillRect(x, y, (x + y) % 3 ? 1 : 2, 1); return; }
  const [body, wing] = f.k === 'geese' ? ['#4a423a', '#f0eadc'] : f.gull ? ['#ffffff', '#c2cad6'] : f.k === 'kite' ? ['#6a4a30', '#8a6440'] : ['#1a1420', '#2a2430']; c.fillStyle = wing; const r = big ? 3 : 2; if (w){ c.fillRect(x - r, y - 1, r, 1); c.fillRect(x + 1, y - 1, r, 1); if (big){ c.fillRect(x - r - 1, y - 2, 2, 1); c.fillRect(x + r, y - 2, 2, 1); } } else { c.fillRect(x - r, y, r, 1); c.fillRect(x + 1, y, r, 1); if (big){ c.fillRect(x - r, y + 1, 1, 1); c.fillRect(x + r, y + 1, 1, 1); } } c.fillStyle = body; c.fillRect(x, y - (big ? 1 : 0), 1, big ? 2 : 1); }

/* ---------------------------------------------------------------- over the scenes: a skein going over the hall, a town, a
   road. We look down on them as on the roofs, and their shadows run along the ground well below. (x0, y0) where the ground
   lies on the screen, so a drag of the view leaves them on their way; M.geese how likely, and which way they are bound */
/* one goose from above: heading a (sixteen ways), wings w: 0 up, 1 out, 2 down */
const goose = (a, w, dark) => memo(`~gs${a}${w}${dark ? 'd' : ''}`, () => { const c = cv(41, 41), g = c.getContext('2d'), q = a/16*6.283, ux = Math.cos(q), uy = Math.sin(q)*.66, px = -Math.sin(q), py = Math.cos(q)*.66, SPAN = [11, 14, 12][w], UP = [-7, -1, 4][w];
  const dot = (u, v, z, col) => { g.fillStyle = dark ? '#000000' : col; g.fillRect(Math.round(20 + ux*u + px*v), Math.round(20 + uy*u + py*v + z), 1, 1); };
  for (const s of [-1, 1]) for (let v = 1; v <= SPAN; v += .45){ const k = v/SPAN, lead = 3 + Math.sin(k*2.4)*1.6 - k*k*4.5, chord = 5.6*(1 - k*k*.72), z = UP*Math.pow(k, 1.4); for (let t = 0; t <= 1; t += .11) dot(lead - chord*t, v*s, z, k > .82 ? '#2a2322' : t < .22 ? '#d8cbb6' : t < .62 ? '#9c8a76' : '#574a41'); }
  for (let u = -6; u <= 4.5; u += .4) for (let v = -1.9; v <= 1.9; v += .4) if (Math.abs(v) < 2.1 - Math.abs(u + 1)*.24) dot(u, v, 0, v < -.5 ? '#b3a18b' : '#857461');
  for (let v = -1.4; v <= 1.4; v += .4){ dot(-6, v, 0, '#f4efe4'); dot(-7, v*.8, 0, '#f4efe4'); } for (let u = 4; u <= 10.5; u += .4){ dot(u, 0, 0, '#1d1716'); if (u > 8.6) dot(u, .8, 0, '#1d1716'); } dot(9.4, .8, 0, '#f4efe4'); dot(11, 0, 0, '#c98a3c');
  if (!dark) outline(c, OUT); return SP(c, 20, 20); });
let SKEIN = null, skT = null, SEND = false;
export function skeins(g, M, x0, y0, W, H, now, light = 1){ const dt = skT == null ? 0 : now - skT; skT = now; if (!WILD.on || dt < 0 || dt > 2) { SKEIN = null; return; } const r = Math.abs(M.geese || 0);
  if (!SKEIN){ if (!SEND && (!r || M.rain > .35 || M.fog > .5 || M.storm > .2 || Math.random() >= r*dt)) return; SEND = false; const far = r > .002, hd = far ? (M.geese > 0 ? 2.68 : -.46) + R(-.35, .35) : R(0, 6.283), c = Math.cos(hd), s = Math.sin(hd)*.62, D = Math.max(W, H)*.62 + 40, o = R(-.24, .24)*W;
    SKEIN = {hd, n: far ? 7 + Math.floor(R(0, 9)) : 2 + Math.floor(R(0, 4)), arm: R(.35, .75), s: R(0, 9), sp: R(58, 72), x: W/2 - c*D - s*o - x0, y: H/2 - s*D + c*o - y0}; OVER.side = c > 0 ? -1 : 1; }
  const f = SKEIN, c = Math.cos(f.hd), s = Math.sin(f.hd)*.62; f.x += c*f.sp*dt; f.y += s*f.sp*dt; const X = f.x + x0, Y = f.y + y0, len = f.n*10 + 40, a = ((Math.round(f.hd/6.283*16) % 16) + 16) % 16;
  if ((X - c*len - W/2)*c + (Y - s*len - H/2)*s > Math.max(W, H)*.62 + 40 || Math.abs(X - W/2) > W*2 + 500 || Math.abs(Y - H/2) > H*2 + 500){ SKEIN = null; return; } OVER.at = now;
  for (const dark of [true, false]) for (let i = 0; i < f.n; i++){ const side = i % 2 ? 1 : -1, k = Math.ceil(i/2), w = side*k*15*(side > 0 ? f.arm + .3 : 1) + Math.sin(now*.6 + i*.9 + f.s)*2.6, d = k*(side > 0 ? 21 : 18) + Math.sin(now*.45 + i*1.7)*2.4, x = X - c*d - s*w*1.3, y = Y - s*d + c*w*.62, b = (now*3.1 - k*.16 + f.s + (i % 3)*.05) % 1, wing = b < .3 ? 0 : b < .5 ? 1 : b < .8 ? 2 : 1;
    if (x < -70 || x > W + 30 || y < -120 || y > H + 30) continue; const G = goose(a, wing, dark); if (dark){ g.globalAlpha = .24*light; g.drawImage(G.c, Math.round(x + 40) - 20, Math.round(y + 96) - 20); } else { g.globalAlpha = 1; g.drawImage(G.c, Math.round(x) - 20, Math.round(y) - 20); } }
  g.globalAlpha = 1; }
/* one sent now (tools, a camera's test) */
export const sendSkein = () => { SKEIN = null; SEND = true; };
