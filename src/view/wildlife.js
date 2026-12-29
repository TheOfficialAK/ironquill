/* The wild things live their own lives on the realm map (iq-m5-463; his picks of 28 Dec, "herds, flocks, and wolves on the
   hunt"): herds by country (red deer, reindeer, wild goats, ponies, elk, boar) that keep to the high ground in summer and
   come down for the winter, graze, lie up, watch the road and bolt; a wolf pack that trails one from downwind, creeps in,
   runs, and brings down the slowest or goes hungry, by the ground, the snow, the light and who stands; and what flies over
   (geese by the season, rooks home to roost, gulls, a buzzard on the wind). View only: nothing here is
   read by the sim or kept in a save, no traveller is ever harmed or held up, and a herd is where its country, the seed and
   the season put it. Drawn by view/realmmap.js; geese pass over the scenes too (skeins). */
import { memo, cv, S as SP, outline } from './realmart.js'; import { OVER } from './skies.js'; import { beastArt, hornStage } from './herdart.js';

export const WILD = {on: true, cell: 210, see: 420, most: 7, wary: 30, bolt: 17, road: 15, spell: 45, pack: .012, day: .003, stamina: 8.5, feed: 45, geese: .016, small: .03};
const h3 = (a, b, c) => { let h = (a | 0)*374761393 + (b | 0)*668265263 + (c | 0)*1274126177; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
const R = (a, b) => a + Math.random()*(b - a), hyp = Math.hypot;

/* each kind: how many, how fast it goes, the ground it keeps to, whether it stands to a pack (grown beasts in a ring) and
   whether it is about by night (how it is made: view/herdart.js) */
export const KINDS = {
  deer: {n: [5, 11], run: 13.5, on: ['hills', 'farm', 'wood', 'marsh']}, reindeer: {n: [9, 16], run: 13, on: ['tundra', 'rime', 'glass', 'pines'], paw: true},
  goat: {n: [4, 9], run: 12.5, on: ['peaks', 'hills', 'ash']}, pony: {n: [4, 8], run: 14.5, on: ['hills', 'farm', 'marsh', 'tundra'], stand: true, paw: true},
  elk: {n: [3, 6], run: 13, on: ['pines', 'marsh', 'wood', 'tundra'], stand: true, stiff: true}, boar: {n: [4, 8], run: 11.5, on: ['wood', 'marsh', 'farm', 'pines'], night: true, stiff: true},
};
/* which herd a country keeps */
export function kindOf(biome, reg, h){
  if (biome === 'tundra' || biome === 'rime' || biome === 'glass') return h < .72 ? 'reindeer' : 'elk';
  if (biome === 'pines') return h < .5 ? 'elk' : h < .75 ? 'reindeer' : 'boar'; if (biome === 'peaks') return 'goat'; if (biome === 'ash') return h < .4 ? 'goat' : null;
  if (biome === 'hills') return reg === 'cinder' ? 'goat' : h < .4 ? 'deer' : h < .7 ? 'pony' : 'goat';
  if (biome === 'marsh') return h < .45 ? 'pony' : h < .75 ? 'boar' : 'deer'; if (biome === 'wood') return h < .6 ? 'deer' : 'boar'; if (biome === 'farm') return h < .36 ? 'deer' : h < .52 ? 'pony' : null; return null; }
const HIGH = {peaks: 4, hills: 3, tundra: 3, glass: 2, pines: 1, ash: 1, wood: 0, farm: 0, marsh: 0, rime: 2};

/* ---------------------------------------------------------------- the drawings, facing right (the map flips them): the herds' in
   view/herdart.js, here the pack. Which beast is which goes by its number: a young one, a bull, else a cow, of three coats */
const young = v => v % 5 === 4, who = v => young(v) ? 'y' : v % 4 === 0 ? 'm' : 'f', drawn = (kind, v, pose, mo) => beastArt(kind, who(v), v % 3, pose, hornStage(kind, who(v), mo));
/* how far apart two stand as they are seen: less than one and they would be drawn over each other */
const apart = (dx, dy) => hyp((dx - dy)/42, (dx + dy)/2/18);
/* a patch pawed through the snow to the heath, its thrown rim */
/* where each of the pack stands at a kill: either side of it and behind, never before it; the last two wait their turn */
const AT_KILL = [[-15, 1], [16, 0], [-7, -12], [12, -11], [-29, 5], [30, 7]].map(([x, y]) => [x/2 + y, y - x/2]);
const scraped = v => memo(`~sc${v}`, () => { const c = cv(13, 7), g = c.getContext('2d'), b = (x, y, w, col) => { g.fillStyle = col; g.fillRect(x, y, w, 1); }; const o = v & 1; b(3 + o, 1, 5, '#a7b4d2'); b(2, 2, 8 + o, '#a9a5b4'); b(2 + o, 3, 8, '#9a907c'); b(4, 2, 3, '#8d8a6c'); b(5 - o, 3, 2, '#7d7762'); b(7 + o, 3, 1, '#a19c74'); b(3, 4, 6 + o, '#b3b0b8'); b(1, 3, 1, '#f8fbff'); b(1, 4, 2, '#ffffff'); b(4, 5, 4 + o, '#ffffff'); b(10, 4, 1 + o, '#fbfdff'); if (v > 1){ b(9, 1, 2, '#f8fbff'); b(6, 2, 1, '#94906a'); } return SP(c, 6, 3); });
/* a wolf: 0 stood, 1 head down (feeding), 2 and 3 running, 4 lying, 5 a trot's other step, 6 creeping, 7 and 8 the trail's
   trot, 9 looking round behind it */
const WOLF = ['look', 'graze', 'run1', 'run2', 'lie', 'walk2', 'creep', 'walk1', 'walk2', 'back'];
export const wolf = (v, fr) => beastArt('wolf', v % 2 ? 'f' : 'm', v % 3, WOLF[fr], 0);

/* ---------------------------------------------------------------- how it lives. M (from view/realmmap.js, once a tick): cam, inView(x,
   y), hour, sum (1 midsummer to 0 midwinter), month, day, night, kind(x, y), reg(x, y), free(x, y) (dry open ground clear of
   towns and roads), snow(x, y), folk [[x, y]], shy(x, y) (a great beast by), iso(x, y), wind, foul */
const clearWay = (M, x0, y0, x1, y1) => { const n = Math.ceil(hyp(x1 - x0, y1 - y0)/7); for (let i = 1; i <= n; i++) if (M.wet(x0 + (x1 - x0)*i/n, y0 + (y1 - y0)*i/n)) return false; return true; };
/* room for a herd to stand about dry-shod */
const dryRound = (M, x, y) => { for (let k = 0; k < 8; k++) if (M.wet(x + Math.cos(k*.785)*17, y + Math.sin(k*.785)*17)) return false; return true; };
/* its stands through the year, low to high: a herd is at the one the season gives */
function* stands(M, i, j){ const C = WILD.cell, cx = (i + .5 + (h3(i, j, 1) - .5)*.6)*C, cy = (j + .5 + (h3(i, j, 2) - .5)*.6)*C, kind = kindOf(M.kind(cx, cy), M.reg(cx, cy), h3(i, j, 3)); if (!kind) return null;
  const on = KINDS[kind].on, out = []; for (let k = 0; k < 18; k++){ yield; const a = h3(i, j, 10 + k)*6.283, d = 20 + h3(i, j, 40 + k)*75, x = cx + Math.cos(a)*d, y = cy + Math.sin(a)*d, b = M.kind(x, y); if (on.includes(b) && M.free(x, y, 16) && dryRound(M, x, y)) out.push([HIGH[b]*100 - y*(kind === 'reindeer' ? .3 : .1), x, y]); }
  return out.length ? {kind, at: out.sort((p, q) => p[0] - q[0]).map(p => [p[1], p[2]])} : null; }
const standNow = (H, M) => H.at[Math.min(H.at.length - 1, Math.floor(M.sum*H.at.length))];

/* a beast's shadow, still and soft: dark between the hooves, then thrown away from the light down the ground like the trees' (blue on snow) */
const beastShade = (w, snow) => memo(`~bs${w}|${snow ? 1 : 0}`, () => { const c = cv(w + 9, 6), g = c.getContext('2d'), R = [[2, w - 4, .2], [1, w - 1, .36], [2, w, .34], [5, w - 2, .24], [9, w - 6, .13]]; g.fillStyle = snow ? '#3d4f8c' : '#0a0804'; R.forEach(([x, L, a], y) => { g.globalAlpha = a; g.fillRect(x, y, Math.max(2, L), 1); }); return SP(c, Math.floor(w/2) + 1, 1); });
const CALF = [[10, 3], [-10, 3], [11, -3], [-11, -3], [13, 9], [-13, 9], [6, 16], [-6, 16], [17, -4], [-17, -4]];
export class Wild {
  constructor(){ this.herds = new Map(); this.pack = null; this.air = []; this.fallen = []; this.t = 0; this.scan = 0; }
  /* room for each to graze in: scattered about the spot, none before another as they are seen, a calf by its mother */
  spread(H, M, x, y, k = 1){ const n = H.an.length, w = (8 + Math.sqrt(n)*12.5)*k, old = H.an.filter(a => !young(a.v)), L = old.length ? old : H.an; H.an.forEach((a, i) => { const q = i*2.4 + a.h*.9, d = w*Math.sqrt((i + .6)/n)*(.8 + (a.h % 1)*.3); a.gx = x + Math.cos(q)*d; a.gy = y + Math.sin(q)*d; });
    for (let t = 0; t < 24; t++) for (let i = 1; i < L.length; i++) for (let j = 0; j < i; j++){ const a = L[i], b = L[j], dx = a.gx - b.gx || .1, dy = a.gy - b.gy || .1, e = apart(dx, dy)/k; if (e < 1){ const m = (1 - e)*9*k/hyp(dx, dy); a.gx += dx*m; a.gy += dy*m; b.gx -= dx*m; b.gy -= dy*m; } }
    if (L !== H.an) H.an.forEach((a, i) => { if (young(a.v)){ const m = L[i % L.length], o = a.h > 3.14 ? 1 : -1; let best = null, bq = 1e9; for (const [u, v] of CALF){ const x = m.gx + o*u + v, y = m.gy - o*u + v; let q = 0; for (const c of H.an) if (c !== a && (!young(c.v) || H.an.indexOf(c) < i)){ const X = Math.abs(x - y - c.gx + c.gy), Y = Math.abs(x + y - c.gx - c.gy)/2; if (X < 19 && Y < 15) q += (19 - X)*(15 - Y); } if (q < bq){ bq = q; best = [x, y]; } } [a.gx, a.gy] = best; } });      // (beside its mother, on whichever side it is seen best)
    /* each on open ground, seen: out from behind the trees and hedges to the nearest clear place no other has */
    const hid = M.hid || (() => false), clear = (a, X, Y) => M.free(X, Y, 0) && !hid(X, Y) && !L.some(b => b !== a && apart(b.gx - X, b.gy - Y) < .8); H.blind = hid(x, y) === null;
    for (const a of H.an){ if (M.free(a.gx, a.gy, 0) && !hid(a.gx, a.gy)) continue; const X = a.gx, Y = a.gy; let ok = false; for (let r = 9; r < 66 && !ok; r += 8) for (let q = 0; q < 8 && !ok; q++){ const X1 = X + Math.cos(q*.785 + a.h)*r, Y1 = Y + Math.sin(q*.785 + a.h)*r; if (clear(a, X1, Y1)){ a.gx = X1; a.gy = Y1; ok = true; } }
      for (let t = 0; t < 5 && !M.free(a.gx, a.gy, 0); t++){ a.gx = x + (a.gx - x)*.55; a.gy = y + (a.gy - y)*.55; } } H.x = x; H.y = y; H.w = w; }
  born(M, i, j, T){ if (!T) return null; const K = KINDS[T.kind], n = K.n[0] + Math.floor(h3(i, j, 5)*(K.n[1] - K.n[0] + 1)), H = {...T, i, j, st: 'graze', t: R(5, WILD.spell), an: []};
    for (let k = 0; k < n; k++) H.an.push({v: Math.floor(h3(i*31 + k, j, 6)*60), h: h3(i, j*31 + k, 7)*6.28, fit: .86 + h3(i + k*7, j - k, 8)*.24, x: 0, y: 0, vx: 1, vy: 0, go: 0, wait: 0, up: 0});
    H.an[0].v = 0; if (n > 4) H.an[n - 1].v = 4; for (const a of H.an) if (young(a.v)) a.fit -= .06; const [x, y] = standNow(H, M); this.spread(H, M, x, y); for (const a of H.an){ a.x = a.gx; a.y = a.gy; a.vx = Math.cos(a.h); a.vy = Math.sin(a.h); } this.been(H); return H; }
  /* what they have left behind in the snow by the time they are first seen: the way each came, and where it has pawed */
  been(H){ H.pr = []; H.sc = []; const q = h3(H.i, H.j, 9)*6.28; H.an.forEach((a, i) => { let x = a.x, y = a.y, d = q + (a.h - 3.14)*.18; for (let k = 0; k < 11; k++){ x -= Math.cos(d)*2.7; y -= Math.sin(d)*2.7; d += Math.sin(k*.7 + a.h)*.17; H.pr.unshift(x, y); } if (i % 3 < 2) this.paw(H, a, i); }); }
  paw(H, a, i){ const f = a.vx - a.vy < 0 ? -1 : 1; H.sc.push([a.x + f*5.5, a.y - f*5.5, (i + Math.floor(a.h*9)) % 4]); if (H.sc.length > 20) H.sc.shift(); }
  /* off somewhere: the whole herd by one goal, those nearest it first */
  send(H, M, x, y, sp, st){ const c = H.an.slice().sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y)); this.spread(H, M, x, y, st === 'bolt' ? .7 : 1); c.forEach((a, k) => { a.bk = undefined; a.dv = 0; a.wait = st === 'bolt' ? k*.05 + Math.random()*.2 : k*.55 + Math.random()*.8; a.go = sp; }); H.st = st; H.wk = 0; }
  flee(H, M, px, py){ const a0 = Math.atan2(H.y - py, H.x - px); let best = null; for (const d of [0, .4, -.4, .8, -.8, 1.3, -1.3]) for (const l of [105, 75, 50]){ const x = H.x + Math.cos(a0 + d)*l, y = H.y + Math.sin(a0 + d)*l; if (M.free(x, y, 0) && clearWay(M, H.x, H.y, x, y)){ best = [x, y]; break; } if (best) break; }
    if (!best) best = [H.x + Math.cos(a0)*22, H.y + Math.sin(a0)*22]; this.send(H, M, best[0], best[1], KINDS[H.kind].run, 'bolt'); }
  tick(M, dt){ if (!WILD.on || !(dt > 0)) return; dt = Math.min(dt, .1); this.t += dt; this.mo = M.month; const C = WILD.cell;
    if ((this.scan -= dt) <= 0){ this.scan = .5; const [cx, cy] = M.cam, r = WILD.see, near = [];
      for (let j = Math.floor((cy - r)/C); j <= (cy + r)/C; j++) for (let i = Math.floor((cx - r)/C); i <= (cx + r)/C; i++) near.push([hyp((i + .5)*C - cx, (j + .5)*C - cy), i, j]);
      for (const [d, i, j] of near.sort((a, b) => a[0] - b[0])){ const k = i + ',' + j; if (d > r) break; if (!this.herds.has(k)){ if (!this.making) this.making = {k, i, j, at: stands(M, i, j)}; break; } }
      for (const [k, H] of this.herds){ const [i, j] = k.split(',').map(Number); if (hyp((i + .5)*C - cx, (j + .5)*C - cy) > r*1.8 && !(this.pack && this.pack.H === H)) this.herds.delete(k); }
      this.fallen = this.fallen.filter(f => M.inView(f.x, f.y) || (this.pack && this.pack.kill === f)); }
    { const B = this.making, r = B && B.at.next(); if (r && r.done){ this.making = null; this.herds.set(B.k, this.born(M, B.i, B.j, r.value)); } }      // (one herd at a time, one place looked at a frame, so no frame pays for a country)
    for (const H of this.herds.values()) if (H) this.herd(H, M, dt); this.wolves(M, dt); this.flights(M, dt); }
  herd(H, M, dt){ const K = KINDS[H.kind], rest = K.night ? M.hour >= 8 && M.hour < 17 : M.hour >= 22 || M.hour < 4.5; H.t -= dt;
    H.look = (H.look || 0) - dt; if (H.look <= 0 && H.st !== 'bolt' && H.st !== 'bay'){ H.look = .3; let d = 1e9, p = null; for (const q of M.folk){ const e = hyp(q[0] - H.x, q[1] - H.y) - (H.w || 0)*.35; if (e < d){ d = e; p = q; } }
      if (this.pack && (this.pack.H !== H || 'off feed'.includes(this.pack.st))) for (const w of this.pack.w){ const e = hyp(w.x - H.x, w.y - H.y) - (H.w || 0)*.7 - 14; if (e < d){ d = e; p = [w.x, w.y]; } }      // a pack passing by, after another herd: these see it sooner than they mind a man
      if (d < WILD.bolt + (rest ? -4 : 0)) this.flee(H, M, p[0], p[1]); else if (d < WILD.wary && H.st !== 'wary' && H.st !== 'walk'){ H.st = 'wary'; H.t = R(1.8, 4.5); H.see = p; for (const a of H.an) a.wait = Math.random()*.7; } }
    if (H.st === 'wary' && H.t <= 0){ const p = H.see; if (p && hyp(p[0] - H.x, p[1] - H.y) < WILD.wary + 8) this.roam(H, M, p); else { H.st = 'graze'; H.t = R(12, WILD.spell); } }
    else if (H.st === 'graze' && H.t <= 0){ if (rest) H.t = R(20, 60); else this.roam(H, M, null); }
    if (H.blind && H.st === 'graze' && !rest && M.hid && M.hid(H.x, H.y) !== null) this.send(H, M, H.x, H.y, 3.2, 'walk');      // the land is painted now: out from behind its trees
    if (H.st === 'walk' && (H.wk = (H.wk || 0) + dt) > 40) for (const a of H.an) if (a.go){ a.go = 0; a.gx = a.x; a.gy = a.y; }      // no way round for some: they stay on this side
    let moving = 0; for (const a of H.an){ if (a.wait > 0){ a.wait -= dt; if (a.go) moving++; if (H.st !== 'wary') continue; }
      const dx = a.gx - a.x, dy = a.gy - a.y, d = hyp(dx, dy); a.down = false;
      if (a.go){ if (d < 1.5){ a.go = 0; continue; } moving++; const s = a.go*(a.go > 6 ? a.fit*(M.snow(a.x, a.y) ? .82 : 1) : 1)*Math.min(1, .35 + d/12), w = (a.go > 6 ? Math.sin(this.t*2.1 + a.h*3)*.22 : 0) + this.bank(M, a, dx/d, dy/d, d), c = Math.cos(w), sn = Math.sin(w), ux = (dx*c - dy*sn)/d, uy = (dx*sn + dy*c)/d; a.vx = ux; a.vy = uy; a.x += ux*s*dt; a.y += uy*s*dt; a.od = (a.od || 0) + s*dt; this.mark(H, a); continue; }
      if (H.st === 'wary'){ if (a.wait <= 0 && H.see){ a.up = 1; a.vx = H.see[0] - a.x; a.vy = H.see[1] - a.y; } continue; }
      if (H.st === 'bay'){ a.up = 1; continue; }
      if (rest && a !== H.an[Math.floor(this.t/40) % H.an.length]){ a.down = (a.lay = (a.lay || R(0, 25)) - dt*1.0) <= 0 || a.lay < .01; if (a.lay < .01) a.lay = .001; a.up = 1; continue; } a.lay = 0;
      if (d > 1){ a.x += dx/d*1.5*dt; a.y += dy/d*1.5*dt; a.vx = dx; a.vy = dy; a.od = (a.od || 0) + 1.5*dt; a.step = true; a.up = 0; a.paw = 0; this.mark(H, a); } else { a.step = false; a.nx = (a.nx || R(1, 9)) - dt; a.paw = Math.max(0, (a.paw || 0) - dt); if (a.nx <= 0){ a.nx = R(3, 14); a.turn = Math.random() < .3; if (Math.random() < .5) a.up = a.up ? 0 : 1; else if (K.paw && !young(a.v) && Math.random() < .4 && M.snow(a.x, a.y)){ a.up = 0; a.paw = R(2, 4); this.paw(H, a, a.v); } else { const q = Math.random()*6.28, l = R(3, 9), x = a.x + Math.cos(q)*l, y = a.y + Math.sin(q)*l; if (hyp(x - H.x, y - H.y) < H.w + 8 && !M.wet(x, y) && !(M.on && M.on(x, y)) && !H.an.some(b => b !== a && apart(b.gx - x, b.gy - y) < (young(a.v) || young(b.v) ? .55 : 1))){ a.gx = x; a.gy = y; } } } } }
    if ((H.st === 'walk' || H.st === 'bolt') && !moving){ if (H.st === 'bolt'){ H.st = 'wary'; H.t = R(2, 5); } else { H.st = 'graze'; H.t = R(15, WILD.spell*1.6); } } }
  /* along the bank, not through the water, and round a boulder or a bush: looked at every pace or so, held to one side till the way is dry */
  bank(M, a, ux, uy, d){ if (d < 5 || (a.bk !== undefined && a.od - a.bk < 2)) return a.dv || 0; a.bk = a.od || 0; const no = (x, y) => M.wet(x, y) || (M.on && M.on(x, y)), o = a.dv < 0 ? -1 : 1; for (const q of [0, .6*o, 1.2*o, 1.7*o, -.6*o, -1.2*o, -1.7*o]){ const c = Math.cos(q), n = Math.sin(q); if (!no(a.x + (ux*c - uy*n)*5, a.y + (ux*n + uy*c)*5)) return a.dv = q; } return a.dv = 0; }
  mark(H, a){ if (a.od - (a.mk || 0) < 2.7) return; a.mk = a.od; H.pr.push(a.x, a.y); if (H.pr.length > 340) H.pr.splice(0, 2); }
  /* on to fresh grass: towards the season's stand, or about it; away from who comes by */
  roam(H, M, from){ const T = standNow(H, M), on = KINDS[H.kind].on, far = hyp(T[0] - H.x, T[1] - H.y) > 45; for (let n = 0; n < 10; n++){ const a = from ? Math.atan2(H.y - from[1], H.x - from[0]) + R(-.9, .9) : far && n < 5 ? Math.atan2(T[1] - H.y, T[0] - H.x) + R(-.4, .4)*n : Math.random()*6.28, l = R(18, 42), x = H.x + Math.cos(a)*l, y = H.y + Math.sin(a)*l;
      if (on.includes(M.kind(x, y)) && M.free(x, y, 4) && clearWay(M, H.x, H.y, x, y)){ this.send(H, M, x, y, 3.2, 'walk'); return; } } H.st = 'graze'; H.t = R(8, 25); }

  /* ---- the pack: one at a time in the country round the view */
  wolves(M, dt){ const P = this.pack; if (!P){ if ((this.pk = (this.pk || 0) - dt) > 0) return; this.pk = 1; const dusk = M.hour >= 17.5 || M.hour < 8, p = dusk ? WILD.pack : M.sum < .3 ? WILD.day*2 : WILD.day; if (Math.random() < p*(1.6 - M.sum)) this.rouse(M); return; }
    const H = P.H; P.t -= dt; const lead = P.w[0], near = H.an.reduce((m, a) => Math.min(m, ...P.w.map(w => hyp(w.x - a.x, w.y - a.y))), 1e9), run = (w, x, y, s) => { const dx = x - w.x, dy = y - w.y, d = hyp(dx, dy); if (d < .8){ w.go = 0; return d; } const q = Math.min(d, s*dt); w.x += dx/d*q; w.y += dy/d*q; w.vx = dx; w.vy = dy; w.od = (w.od || 0) + q; w.go = s; return d; };
    if (P.st !== 'off' && M.folk.some(q => hyp(q[0] - lead.x, q[1] - lead.y) < 34)) this.quit(M);
    if (P.st === 'trail'){ const d = this.lead(P, M, run, 5.6); this.file(P, run, 5.6, dt); if (d < 1.5 || near < 26){ P.st = 'stalk'; const a0 = Math.atan2(P.y - H.y, P.x - H.x); P.w.forEach((w, i) => { w.a = a0 + (i - (P.w.length - 1)/2)*.62; }); P.t = 40; } if (H.st === 'bolt') this.quit(M); }
    else if (P.st === 'stalk'){ let there = 0; const heads = H.an.filter(a => a.up && !a.down).length/H.an.length; for (const w of P.w){ const r = 14 + H.w, d = run(w, H.x + Math.cos(w.a)*r, H.y + Math.sin(w.a)*r, heads > .7 ? .6 : 2.6); if (d < 2) there++; }
      /* seen: by daylight and by how many heads are up, less over snow for a pale pack; or all in their places */
      const eye = 8 + 7*heads + (M.night ? 0 : 5) - (P.pale && M.snow(lead.x, lead.y) ? 4 : 0); if (near < eye || there === P.w.length || P.t <= 0) this.rush(M); else if (H.st === 'bolt') this.quit(M); }
    else if (P.st === 'chase'){ const Q = P.prey, l = hyp(Q.vx, Q.vy) || 1; P.w.forEach((w, i) => { const f = i ? (i % 2 ? 1 : -1)*Math.ceil(i/2)*13*Math.min(1, Math.max(0, hyp(w.x - Q.x, w.y - Q.y) - 5)/14) : 0, on = i ? 9 : 2; run(w, Q.x - Q.vy/l*f + Q.vx/l*on, Q.y + Q.vx/l*f + Q.vy/l*on, 12.3*(M.snow(w.x, w.y) ? .94 : 1)*(1 - i*.012)); });
      if (P.w.some(w => hyp(w.x - Q.x, w.y - Q.y) < 2.4)){ H.an = H.an.filter(a => a !== Q); const f = {x: Q.x, y: Q.y, v: Q.v, kind: H.kind, vx: Q.vx, vy: Q.vy}; this.fallen.push(f); P.kill = f; f.crows = Array.from({length: 4 + Math.floor(Math.random()*4)}, (_, i) => ({a: R(0, 6.28), r: R(9, 17), d: R(5, 28), i})); P.st = 'feed'; P.t = R(.7, 1.3)*WILD.feed; P.w.forEach((w, i) => { w.a = i/P.w.length*6.28 + .5; }); } else if (P.t <= 0 || (!Q.go && P.t < WILD.stamina - 2)) this.quit(M); }
    else if (P.st === 'bay'){ P.w.forEach(w => { w.a += dt*(.16 + .1*Math.sin(this.t*.5)); run(w, H.x + Math.cos(w.a)*P.r, H.y + Math.sin(w.a)*P.r*.9, 5); }); for (const a of H.an){ const w = P.w.reduce((m, q) => hyp(q.x - a.x, q.y - a.y) < hyp(m.x - a.x, m.y - a.y) ? q : m); a.vx = w.x - a.x; a.vy = w.y - a.y; } if (P.t <= 0){ H.st = 'wary'; H.see = [lead.x, lead.y]; H.t = 5; this.quit(M); } }
    else if (P.st === 'feed'){ for (const [i, w] of P.w.entries()){ const d = run(w, P.kill.x + AT_KILL[i % 6][0], P.kill.y + AT_KILL[i % 6][1], 4); w.eat = i % 6 < 4 && d < 1 && Math.sin(this.t*.35 + i*1.7) > -.55; if (d < 1){ w.vx = P.kill.x - w.x; w.vy = P.kill.y - w.y; } } if (P.t <= 0) this.quit(M); }
    else { this.lead(P, M, run, P.tired > 0 ? 2.4 : 5.2); P.tired -= dt; this.file(P, run, 5.2, dt); if (!P.w.some(w => M.inView(w.x, w.y)) && P.t <= 0 || hyp(lead.x - M.cam[0], lead.y - M.cam[1]) > WILD.see*1.6) this.pack = null; else if (hyp(lead.x - P.x, lead.y - P.y) < 2) this.away(M, P); } }
  /* the first of them picks the way: bending with the ground, never a ruled line, straightening as it comes up to where it is bound */
  lead(P, M, run, sp){ const L = P.w[0], dx = P.x - L.x, dy = P.y - L.y, d = hyp(dx, dy), o = L.od || 0, k = Math.min(1, d/30), b = Math.atan2(dy, dx) + (.95*Math.sin(o/16 + L.v) + .45*Math.sin(o/7.4 + L.v*2))*k, x = L.x + Math.cos(b)*d, y = L.y + Math.sin(b)*d;
    if (d < 1.5 || M.wet(L.x + Math.cos(b)*8, L.y + Math.sin(b)*8)) return run(L, P.x, P.y, sp); run(L, x, y, sp); return d; }
  /* the rest in its prints, each at its own distance, the last of them lagging; now and then one stops to look round, and
     trots to make it up */
  file(P, run, s, dt){ const L = P.w[0], T = P.tr || (P.tr = []); if (!T.length || hyp(T[0][0] - L.x, T[0][1] - L.y) > 1.5) T.unshift([L.x, L.y]); let far = 0;
    P.w.forEach((w, i) => { if (!i) return; if (!w.gap) w.gap = R(15, 27) + (i === P.w.length - 1 && i > 1 ? R(12, 24) : 0); far += w.gap; if (w.peek > 0){ w.peek -= dt; w.go = 0; return; } if (Math.random() < dt*.07){ w.peek = R(1, 2.4); return; }
      const n = Math.round(far/1.5), q = T[Math.min(T.length - 1, n)], d = hyp(q[0] - w.x, q[1] - w.y); if (d > (n < T.length ? 1 : 14)) run(w, q[0], q[1], s*(d > 12 ? 1.7 : 1.12)); else w.go = 0; }); T.length = Math.min(T.length, Math.round(far/1.5) + 14); }
  rouse(M){ const C = [...this.herds.values()].filter(H => H && H.kind !== 'boar' && H.an.length > 2 && (H.st === 'graze' || H.st === 'walk') && hyp(H.x - M.cam[0], H.y - M.cam[1]) < WILD.see*.8 && !M.shy(H.x, H.y) && !M.folk.some(q => hyp(q[0] - H.x, q[1] - H.y) < 70)); if (!C.length) return; const H = C[Math.floor(Math.random()*C.length)];
    for (let n = 0; n < 14; n++){ const a = R(-1, 1)*(1 + n*.2), d = R(105, 150) + H.w*.8, x = H.x + Math.cos(a)*d, y = H.y - Math.sin(a)*d*.8, px = H.x + Math.cos(a)*(H.w + 26), py = H.y - Math.sin(a)*(H.w + 24);      // (the wind blows east: they come at a herd with it in their faces)
      if (!M.free(x, y, 0) || M.inView(x, y) && M.kind(x, y) !== 'wood' && M.kind(x, y) !== 'pines' || !clearWay(M, x, y, px, py) || !clearWay(M, px, py, H.x, H.y)) continue;
      const k = 3 + Math.floor(Math.random()*4), pale = ['tundra', 'rime', 'glass'].includes(M.kind(x, y)); this.pack = {H, st: 'trail', t: 60, x: px, y: py, pale, w: Array.from({length: k}, (_, i) => ({x: x + i*20*Math.cos(a), y: y - i*20*Math.sin(a), vx: px - x, vy: py - y, v: i + n, go: 0})), tr: Array.from({length: k*18}, (_, i) => [x + i*1.5*Math.cos(a) + Math.sin(i/11)*9*Math.min(1, i/12), y - i*1.5*Math.sin(a) + Math.sin(i/11)*7*Math.min(1, i/12)])}; return; } }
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
    }
    for (const f of A){ f.t += dt; if (f.k === 'kite'){ f.hd += f.w*dt*.55; continue; } if (f.k === 'rooks'){ f.turn += (Math.random() - .5)*dt*1.2; f.turn *= 1 - dt*.6; f.hd += f.turn*dt; } else f.hd += Math.sin(f.t*.11 + f.s)*dt*.02; f.x += Math.cos(f.hd)*f.sp*dt; f.y += Math.sin(f.hd)*f.sp*dt; }
    this.air = A.filter(f => (f.life ? f.t < f.life : true) && hyp(f.x - cx, f.y - cy) < 620); }

  /* ---------------------------------------------------------------- drawn: the beasts among the travellers (put: the map's own way
     in, so a tree before one stands before it), a soft still shadow under each */
  draw(c, S, put, vw, vh, snowAt){ if (!WILD.on) return; const Z = []; const add = (x, y, o) => { const [sx, sy] = S(x, y); if (sx > -14 && sx < vw + 14 && sy > -4 && sy < vh + 20) Z.push({x: sx, y: sy, ...o}); };
    for (const f of this.fallen) add(f.x, f.y, {sp: drawn(f.kind, f.v, 'down', this.mo || 0), fl: f.vx - f.vy < 0, sw: 14, snow: snowAt && snowAt(f.x, f.y)});
    for (const H of this.herds.values()) if (H){ const [hx, hy] = S(H.x, H.y); if (hx < -160 || hx > vw + 160 || hy < -120 || hy > vh + 120) continue; const snow = snowAt && snowAt(H.x, H.y), K = KINDS[H.kind]; if (snow) this.trodden(c, S, H, vw, vh);
      for (const a of H.an){ const fast = a.go > 6 && a.wait <= 0, step = (a.go || a.step) && a.wait <= 0, odd = Math.floor((a.od || 0)/(fast ? 4.5 : 2.2)) & 1, still = !a.go && !a.step, pose = a.down ? 'lie' : fast ? (odd ? 'run2' : 'run1') : step ? (odd ? 'walk2' : 'walk1') : a.up ? (a.turn && H.st === 'graze' && !K.stiff ? 'back' : a.v % 7 < 2 ? 'turn' : 'look') : a.paw > 0 && Math.sin(this.t*11 + a.h) > 0 ? 'scrape' : a.v % 7 === 3 ? 'turnlow' : 'graze';
        add(a.x, a.y, {sp: drawn(H.kind, a.v, pose, this.mo || 0), fl: a.vx - a.vy < 0, snow, sw: young(a.v) ? 9 : 14, dust: fast && a, breath: snow && (still || step) && a.h}); } }
    if (this.pack) for (const w of this.pack.w){ const st = this.pack.st, fast = w.go > 9, fr = fast ? 2 + (Math.floor((w.od || 0)/3) & 1) : st === 'stalk' ? 6 : w.peek > 0 ? 9 : w.go ? (st === 'trail' || st === 'off' ? 7 : 0) + (Math.floor((w.od || 0)/1.9) & 1 ? (st === 'trail' || st === 'off' ? 1 : 5) : 0) : st === 'feed' && w.eat ? 1 : 0; add(w.x, w.y, {sp: wolf(w.v, fr), fl: w.vx - w.vy < 0, sw: 11, snow: snowAt && snowAt(w.x, w.y), dust: fast && w}); }
    if (this.pack && this.pack.tr && snowAt) this.prints(c, S, snowAt);
    Z.sort((a, b) => a.y - b.y); for (const z of Z){ const h = beastShade(z.sw, z.snow); c.drawImage(h.c, z.x - h.ax, z.y - h.ay - (z.dust ? 1 : 0)); }      // (all their shadows first, so none lies over a neighbour)
    for (const z of Z){ put(c, z.sp, z.x, z.y, z.fl); if (z.breath){ const q = (this.t*.23 + z.breath) % 1, d = z.fl ? -1 : 1; if (q < .34){ const k = q/.34, n = z.sp.nose; c.fillStyle = '#b3c1de'; c.globalAlpha = .75*(1 - k); const x = z.x + d*Math.round(n[0] + 1 + k*3), y = z.y - Math.round(n[1] + k*2); c.fillRect(d > 0 ? x : x - 1, y, 2, 1); if (k > .3) c.fillRect(x, y - 1, 2, 1); c.globalAlpha = 1; } } if (z.dust){ const o = z.dust, d = z.fl ? 1 : -1, p = ((o.od || 0)/3.2) % 1; c.globalAlpha = .45*(1 - p); c.fillStyle = snowAt && snowAt(o.x, o.y) ? '#f4f8ff' : '#a89878'; c.fillRect(z.x + d*(5 + Math.round(p*3)), z.y - 1 - Math.round(p*2), 2, 1); c.fillRect(z.x + d*(4 + Math.round(p*4)), z.y, 1, 1); c.globalAlpha = 1; } } }
  /* a herd's own snow: the hoof prints it came by, two and two, the oldest filling in, and the patches pawed down to the heath */
  trodden(c, S, H, vw, vh){ const T = H.pr; c.fillStyle = '#7482a8'; for (let i = 0; i < T.length; i += 2){ const [x, y] = S(T[i], T[i + 1]); if (x < 0 || x > vw || y < 0 || y > vh) continue; const o = (i >> 1) & 1; c.globalAlpha = .5*Math.min(1, (i + 20)/90); c.fillRect(Math.round(x) + o*2, Math.round(y) + o, 1, 1); c.fillRect(Math.round(x) + o*2 - 2, Math.round(y) + 1, 1, 1); } c.globalAlpha = 1; for (const [a, b, v] of H.sc){ const [x, y] = S(a, b), p = scraped(v); if (x > -8 && x < vw + 8 && y > -8 && y < vh + 8) c.drawImage(p.c, Math.round(x) - p.ax, Math.round(y) - p.ay); } }
  /* the one line of prints they leave in snow */
  prints(c, S, snowAt){ const T = this.pack.tr; c.fillStyle = '#5c6c90'; let dry = false; for (let i = 2; i < T.length; i++){ if (i % 6 === 2) dry = !snowAt(T[i][0], T[i][1]); if (dry) continue; const [x, y] = S(T[i][0], T[i][1]); c.globalAlpha = .42*Math.min(1, (T.length - i)/12); c.fillRect(Math.round(x), Math.round(y) + (i & 1), 2, 1); } c.globalAlpha = 1; }
  /* the ravens a kill brings: round overhead, then down in ones and twos to hop about at its edge */
  ravens(c, S, now){ for (const f of this.fallen) if (f.crows){ f.at = f.at || this.t; const age = this.t - f.at, [X, Y] = S(f.x, f.y); for (const q of f.crows){ const k = Math.max(0, Math.min(1, (age - q.d)/3)), a = q.a + (1 - k)*age*.9, up = (1 - k)*34, hop = k >= 1 && Math.sin(now*.8 + q.i*2.3) > .8 ? Math.abs(Math.sin(now*9 + q.i))*2 : 0, x = Math.round(X + Math.cos(a)*(q.r + up*.5)), y = Math.round(Y + Math.sin(a)*(q.r + up*.4)*.55 - up - hop); if (age < q.d - 12) continue;
      if (k < 1) bird(c, x, y, Math.sin(now*8 + q.i) > 0 ? 1 : 0, false, f); else { c.globalAlpha = .3; c.fillStyle = '#000000'; c.fillRect(x - 1, Math.round(Y + Math.sin(a)*q.r*.55) + 1, 4, 1); c.globalAlpha = 1; c.fillStyle = '#17131f'; c.fillRect(x - 1, y - 1, 3, 2); c.fillRect(Math.sin(q.a*5 + Math.floor(now*.4 + q.i)) > 0 ? x + 2 : x - 2, y - 2 + (Math.sin(now*1.7 + q.i*3) > .4 ? 2 : 0), 1, 1); } } } }
  /* and what flies over it all, its shadow far below it on the land */
  sky(c, S, now, vw, vh, night){ if (!WILD.on) return; this.ravens(c, S, now); for (const f of this.air){ const [X, Y] = S(f.x, f.y), up = f.k === 'kite' ? 52 : 40; if (X < -140 || X > vw + 140 || Y < -120 || Y > vh + 160) continue;
      const hs = Math.atan2(Math.cos(f.hd) + Math.sin(f.hd), (Math.cos(f.hd) - Math.sin(f.hd))*2);      // (its heading as the map shows it)
      const sh = night ? 0 : .16; flock(f, hs, now, (x, y, w, big) => { if (sh){ c.fillStyle = '#0a0804'; c.globalAlpha = sh; c.fillRect(Math.round(X + x) + 12, Math.round(Y + y*.6), big ? 5 : 3, 1); c.globalAlpha = 1; } bird(c, Math.round(X + x), Math.round(Y + y) - up, w, big, f); }); } } }

/* where each of a flight is about its middle, and how its wings are */
export function flock(f, hs, now, at){ const c = Math.cos(hs), s = Math.sin(hs);
  if (f.k === 'kite'){ const x = Math.cos(f.hd)*f.r*1.4, y = Math.sin(f.hd)*f.r*.7; at(x, y, Math.sin(now*.9) > .92 ? 1 : 0, true); return; }
  for (let i = 0; i < f.n; i++){ if (f.k === 'geese'){ const side = i % 2 ? 1 : -1, r = Math.ceil(i/2), short = side > 0 ? f.arm : 1, d = -r*6.5, w = side*r*3.6*short + Math.sin(now*.7 + i*.8 + f.s)*1.2; at(c*d - s*w, s*d*.7 + c*w*.8, Math.sin(now*7.5 - r*.8 + f.s) > 0 ? 1 : 0, true); }
    else { const q = i*2.399 + f.s, r = 5 + Math.sqrt(i)*7, bob = Math.sin(now*1.3 + i*2); at(Math.cos(q)*r - c*i*2 + bob*2, Math.sin(q)*r*.5 - s*i*1.4 + bob, Math.sin(now*(f.gull ? 5 : 8) + i*1.9) > 0 ? 1 : 0, f.gull); } } }
function bird(c, x, y, w, big, f){ const [body, wing] = f.k === 'geese' ? ['#4a423a', '#f0eadc'] : f.gull ? ['#ffffff', '#c2cad6'] : f.k === 'kite' ? ['#6a4a30', '#8a6440'] : ['#1a1420', '#2a2430']; c.fillStyle = wing; const r = big ? 3 : 2; if (w){ c.fillRect(x - r, y - 1, r, 1); c.fillRect(x + 1, y - 1, r, 1); if (big){ c.fillRect(x - r - 1, y - 2, 2, 1); c.fillRect(x + r, y - 2, 2, 1); } } else if (!big){ c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 1, y, 1, 1); c.fillRect(x - 2, y + 1, 1, 1); c.fillRect(x + 2, y + 1, 1, 1); } else { c.fillRect(x - r, y, r, 1); c.fillRect(x + 1, y, r, 1); if (big){ c.fillRect(x - r, y + 1, 1, 1); c.fillRect(x + r, y + 1, 1, 1); } } c.fillStyle = body; c.fillRect(x, y - (big ? 1 : 0), 1, big ? 2 : 1); }

/* ---------------------------------------------------------------- over the scenes: a skein going over the hall, a town, a
   road. We look down on them as on the roofs, and their shadows run along the ground well below. (x0, y0) where the ground
   lies on the screen, so a drag of the view leaves them on their way; M.geese how likely, and which way they are bound */
/* one goose on the wing, flying right (the scene flips it): the neck straight out before it, an orange bill, a pale belly,
   white under the tail, broad grey wings dark at the ends. Wings w: 0 raised, 1 half raised, 2 level, 3 down; three birds k */
const GOOSE = [['#cdc6c2', '#a9a2a3', '#7a7480', '#f6f1e8'], ['#beb7b5', '#99929a', '#6e6875', '#ece6dd'], ['#d8cfc4', '#b3a89f', '#817779', '#fbf6ec']];      // (paler than anything on the ground: they are nearer the light)
const goose = (k, w, tl) => memo(`~gs${k}${w}${tl}`, () => { const c = cv(38, 36), g = c.getContext('2d'), P = GOOSE[k % 3], big = k > 2 ? 1 : 0, X0 = 4, Y0 = 18, b = (x, y, n, col) => { g.fillStyle = col; for (let i = 0; i < n; i++) g.fillRect(X0 + x + i, Y0 + y + Math.round((x + i - 9)*tl*.1), 1, 1); };
  /* a wing from its root on the back to its tip: rows from the body outward, each narrower and further back, the last ones dark */
  const wing = (dx, far) => { const up = w === 0 ? 9 : w === 1 ? 6 : w === 2 ? 3 : 0, dn = w === 2 ? 5 : w === 3 ? 7 : 0, n = (far ? (w === 3 ? 3 : up) : w === 0 ? 8 : w === 1 ? 5 : dn) + (w < 2 || w === 3 && !far ? big : 0), dir = far ? (w === 3 ? 1 : -1) : w < 2 ? -1 : 1, sweep = w === 0 ? .42 : w === 1 ? .7 : w === 2 ? .8 : .34;
    for (let i = 0; i < n; i++){ const q = i/(n - 1 || 1), L = Math.round(6.4 - q*4.2), x = Math.round(5 + dx - i*sweep - q*q*1.5), y = dir < 0 ? -2 - i : 1 + i, C = q > .66 ? '#3b363e' : far ? P[2] : P[1]; b(x, y, L, C); if (q <= .66){ b(x, y, 2, '#4a434a'); b(x + L - 1, y, 1, far ? P[1] : '#c3bcb6'); } } };
  const N = 11 + big; wing(2, true);
  b(3, -1, N - 3, P[1]); b(2, 0, N - 1, P[1]); b(3, 1, N - 3, P[3]); b(5, 2, 5, P[3]); b(5, -2, 5, P[0]); b(1, 0, 2, '#fbf8f0'); b(2, 1, 2, '#fbf8f0'); b(6, 3, 5, '#c9c0b8'); b(-1, -1, 3, P[2]); b(-1, 0, 2, '#efe9de');      // (back lit, belly pale, rump and vent white, the tail's dark band)
  b(N, -1, 3, P[2]); b(N, 0, 4, P[2]); b(N, 1, 2, P[1]); b(N + 3, -1, 5, P[2]); b(N + 3, 0, 5, P[1]); b(N + 8, -2, 3, P[2]); b(N + 8, -1, 3, P[2]); b(N + 8, 0, 2, P[2]); b(N + 11, -1, 2, '#ef8a2c'); b(N + 11, 0, 1, '#c96a22'); b(N + 9, -2, 1, '#1d181c');      // (the long neck held straight out: it is what says goose)
  wing(0, false); outline(c, '#3f3840'); return SP(c, X0 + 9, Y0); });
/* its shadow, a still pale shape a long way under it, on the ground's own pixels: a bird's, neck, wings and tail, in one tone */
const gooseShade = (w, tl) => memo(`~gz${w}${tl}`, () => { const c = cv(24, 20), g = c.getContext('2d'), n = [4, 6, 7, 5][w]; g.fillStyle = '#1a1c38'; const b = (x, y, L) => { for (let i = 0; i < L; i++) g.fillRect(x + i, y + Math.round((x + i - 11)*tl*.1), 1, 1); }; b(4, 9, 11); b(4, 10, 11); b(15, 9, 6); b(2, 9, 2); for (let i = 0; i < n; i++){ const L = Math.max(3, 7 - Math.round(i*.6)), x = 9 - Math.round(i*.8); b(x, 8 - i, L); b(x, 11 + i, L); } return SP(c, 11, 9); });
let SKEIN = null, skT = null, SEND = false;
export function skeins(g, M, x0, y0, W, H, now, light = 1){ const dt = skT == null ? 0 : now - skT; skT = now; if (!WILD.on || dt < 0 || dt > 2) { SKEIN = null; return; } const r = Math.abs(M.geese || 0);
  if (!SKEIN){ if (!SEND && (!r || light < .5 || M.rain > .35 || M.fog > .5 || M.storm > .2 || Math.random() >= r*dt)) return; SEND = false; const far = r > .002, hd = (far ? (M.geese > 0 ? Math.PI : 0) : Math.random() < .5 ? Math.PI : 0) + R(-.42, .42), c = Math.cos(hd), s = Math.sin(hd)*.62, D = Math.max(W, H)*.62 + 60, o = R(-.12, .12)*W;
    SKEIN = {hd, n: far ? 11 + Math.floor(R(0, 9)) : 2 + Math.floor(R(0, 4)), arm: R(.45, .8), s: R(0, 9), sp: R(64, 78), x: W/2 - c*D - s*o - x0, y: H/2 - s*D + c*o - y0, x0, y0}; OVER.side = c > 0 ? -1 : 1; }
  const f = SKEIN, c = Math.cos(f.hd), s = Math.sin(f.hd)*.62; f.x += c*f.sp*dt + (x0 - f.x0)*.35; f.y += s*f.sp*dt + (y0 - f.y0)*.35; f.x0 = x0; f.y0 = y0;      // (nearer to us than the ground is, they slip across it a little as the view is dragged)
  const X = f.x + x0, Y = f.y + y0, len = f.n*13 + 60, left = c < 0;
  if ((X - c*len - W/2)*c + (Y - s*len - H/2)*s > Math.max(W, H)*.62 + 60 || Math.abs(X - W/2) > W*2 + 600 || Math.abs(Y - H/2) > H*2 + 600){ SKEIN = null; return; } OVER.at = now;
  /* a V with one arm longer, each bird off the wing of the one before, none quite in line, none beating quite with the next */
  for (const low of [true, false]) for (let i = 0; i < f.n; i++){ const k = i === 0 ? 0 : i % 3 === 2 ? (i + 1)/3 : i - Math.floor((i + 1)/3), side = i % 3 === 2 ? f.arm > .62 ? 1 : -1 : f.arm > .62 ? -1 : 1, e = h3(i, 5, f.s*97), e2 = h3(i, 9, f.s*97), w = side*k*(16.5 + Math.sin(k*1.1 + f.s)*2) + (e - .5)*6 + Math.sin(now*.6 + i*.9 + f.s)*2, d = k*(26 + e*4) + (e2 - .5)*6 + Math.sin(now*.45 + i*1.7)*2, x = X - c*d - s*w*.7, y = Y - s*d + Math.abs(c)*w;
    const b = (now*(2.3 + e*.4) + e2*7 + k*.13) % 1, wg = b < .22 ? 0 : b < .4 ? 1 : b < .55 ? 2 : b < .8 ? 3 : 2, tl = Math.max(-4, Math.min(4, Math.round(s/Math.max(.35, Math.abs(c))*10 + (e - .5)*2.2 + Math.sin(now*.8 + e2*9)*.6))), Z = low ? gooseShade(wg, tl) : goose(Math.floor(e2*5.99), wg, tl), zx = Math.round(low ? x + 40 : x), zy = Math.round(low ? y + 112 : y); if (zx < -30 || zx > W + 30 || zy < -30 || zy > H + 30) continue;
    g.globalAlpha = low ? .4*light : 1; if (left){ g.save(); g.translate(zx, zy); g.scale(-1, 1); g.drawImage(Z.c, -Z.ax, -Z.ay); g.restore(); } else g.drawImage(Z.c, zx - Z.ax, zy - Z.ay); }
  g.globalAlpha = 1; }
/* one sent now (tools, a camera's test) */
export const sendSkein = () => { SKEIN = null; SEND = true; };
