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
  reindeer: {n: [9, 16], C: ['#cfc6ba', '#9c9088', '#665c58'], rump: '#f2ece2', pale: true, L: 8, D: 3, leg: 3, horn: 'rein', run: 13, on: ['tundra', 'rime', 'glass', 'pines']},
  goat: {n: [4, 9], C: ['#d2c8b4', '#a2947e', '#6a5e50'], rump: null, pale: true, L: 6, D: 3, leg: 2, horn: 'curl', run: 12.5, on: ['peaks', 'hills', 'ash']},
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

/* ---------------------------------------------------------------- the drawings: facing right (the map flips them). fr: 0 head up,
   1 grazing, 2 and 3 the two halves of a run, 4 lying, 5 a walk's other step. Each kind has its own back and belly line (SHAPE:
   the height of the back and the depth of the body, a figure a pixel from rump to shoulder), its own neck, head and horns */
const SHAPE = {
  deer: {top: '1000000001', deep: '3444333444', leg: 6, nk: [5, 3], hd: 4},
  reindeer: {top: '10000000011', deep: '34444444455', leg: 5, nk: [3, 3], hd: 5, ruff: '#e6ded2'},
  goat: {top: '10111100', deep: '34433444', leg: 5, nk: [3, 2], hd: 3},
  pony: {top: '100111100', deep: '344444455', leg: 6, nk: [4, 4], hd: 4},
  elk: {top: '221111100001', deep: '344444566665', leg: 7, nk: [2, 4], hd: 6},
  boar: {top: '3211000012', deep: '2444444543', leg: 4, nk: [0, 2], hd: 5},
};
export function beast(kind, v, fr, white){ const young = v % 5 === 4, male = v % 4 === 0 && !young; return memo(`~w${kind}${young ? 'y' : male ? 'm' : ''}${fr}${white ? 'w' : ''}`, () => {
  const K = KINDS[kind], C = K.C, F = SHAPE[kind], c = cv(40, 34), g = c.getContext('2d'), ay = 30, r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const lie = fr === 4, run = fr === 2 || fr === 3, cut = young ? 2 : 0, top = [...F.top].map(Number).slice(cut), deep = [...F.deep].map(q => +q - (young ? 1 : 0)).slice(cut), L = top.length, ax = 18, x0 = ax - (L >> 1), leg = F.leg - (young ? 1 : 0), y0 = ay - (lie ? 1 : leg) - 4 + (young ? 1 : 0) - (fr === 2 ? 1 : 0), x1 = x0 + L - 1;
  for (let i = 0; i < L; i++){ const y = y0 + top[i], d = deep[i], x = x0 + i; r(x, y, 1, d, C[1]); r(x, y, 1, 1, white ? '#eef2f8' : C[0]); if (d > 3) r(x, y + d - 1, 1, 1, C[2]); }
  if (K.rump){ r(x0, y0 + top[0], 1, 2, K.rump); if (kind === 'deer') r(x0 - 1, y0 + 1, 1, 2, K.rump); }
  if (kind === 'pony'){ r(x0 - 1, y0 + 1, 1, 1, '#d8c49a'); r(x0 - (run ? 3 : 2), y0 + (run ? 1 : 2), run ? 3 : 1, run ? 1 : 4, '#d8c49a'); }
  /* the neck and the head: up and looking, or down at the grass */
  const down = fr === 1, [nl, nw] = F.nk, ys = y0 + top[L - 1]; let hx, hy;
  if (down){ hx = x1 + 3; hy = ay - (kind === 'elk' || kind === 'boar' || kind === 'goat' ? 3 : 2); const n = hy - ys; for (let k = 0; k <= n; k++) r(x1 + Math.round(k/n*2) - (nw > 3 ? 1 : 0), ys + k, k < n*.6 ? nw - 1 : 2, 1, k < 2 ? C[0] : C[1]); }
  else { const up = lie ? Math.max(1, nl - 1) : run ? Math.max(0, nl - 2) : nl, fwd = run ? 3 : 1; hx = x1 + fwd; hy = ys - up; for (let k = 0; k <= up + 1; k++){ const x = x1 - (nw - 2) + Math.round((up + 1 - k)/(up + 1)*fwd); r(x, hy + k, nw - (k < 1 ? 1 : 0), 1, F.ruff && k > 0 ? F.ruff : C[1]); r(x, hy + k, 1, 1, C[0]); } }
  const hd = F.hd - (young ? 1 : 0); r(hx, hy, hd, 2, C[1]); r(hx, hy, hd - 1, 1, C[0]); if (kind === 'elk'){ r(hx + hd - 2, hy + 1, 2, 2, C[2]); r(hx + 1, hy + 2, 1, 2, C[2]); } if (kind === 'boar'){ r(hx, hy + 2, 2, 1, C[2]); r(hx + hd - 1, hy + 1, 1, 1, '#a08878'); } r(hx + hd - 1, hy + (down ? 0 : 1), 1, 1, '#2a1a10');
  /* the mane, the ears, the beard */
  if (kind === 'pony'){ const n = down ? ay - 3 - ys : nl + 1; for (let k = 0; k <= n; k++) r(down ? x1 + Math.round(k/n*2) - 2 : x1 - 2 + Math.round((n - k)/n*(run ? 3 : 1)), (down ? ys : hy - 1) + k, 1, 1, '#e6d6b0'); r(hx, hy - 1, 1, 1, '#e6d6b0'); }
  else if (kind === 'boar'){ for (let i = 2; i < L; i += 2) r(x0 + i, y0 + top[i] - 1, 1, 1, C[2]); r(hx, hy - 1, 1, 1, C[2]); }
  else { r(hx - 1, hy - (down ? 1 : 0), 1, 1, C[2]); if (kind === 'deer') r(hx - 1, hy - 1, 1, 1, C[1]); } if (kind === 'goat' && !young) r(hx + 1, hy + 2, 1, 1, '#efe6d2');
  outline(c, OUT);
  /* horns, tusks and the legs go on after the dark edge, so they stay fine and there is daylight between them */
  const H = kind === 'reindeer' ? '#a8865a' : '#e0d0ae', D = kind === 'reindeer' ? '#6e5638' : '#8a7452', P = (l, col = H) => { for (const [x, y] of l) r(hx + x, hy + y, 1, 1, col); }, back = run ? 1 : 0;
  if (kind === 'boar'){ if (!young) P([[hd - 2, 1], [hd - 2, 0]], '#f4ecd8'); }
  else if (kind === 'goat'){ if (!young) P(male ? [[1, -1], [0, -2], [0, -3], [-1, -4], [-2, -4], [-3, -3], [-3, -2]] : [[0, -1], [0, -2], [-1, -3]], '#5a4e42'); }
  else if (kind === 'reindeer' && !young){ P(male ? [[1, -1], [0, -2], [-1, -3], [-2, -4], [-2, -5], [-1, -6], [0, -7], [1, -8], [-3, -5], [2, -2], [3, -2], [0, -5], [2, -7]] : [[0, -1], [-1, -2], [-1, -3], [0, -4], [1, -4]]); if (male) P([[2, -1], [3, -4], [3, -5], [2, -6]], D); }
  else if (kind === 'deer' && male){ P([[1, -1], [0, -2], [0, -3], [-1, -4], [-1, -5], [0, -6], [2, -3], [3, -4], [-2, -6], [1, -5]]); P([[2, -1], [3, -2], [4, -3], [4, -5]], D); }
  else if (kind === 'elk' && male){ P([[1, -1], [0, -2], [-1, -2], [-2, -3], [-3, -3], [-4, -3], [-3, -4], [-4, -4], [-5, -4], [-5, -5], [-3, -5], [-6, -5]]); P([[2, -1], [3, -2], [4, -3], [5, -3], [4, -4], [5, -4], [6, -4], [4, -5], [6, -5], [7, -5]], D); }
  if (lie){ r(x0 + 1, ay - 1, 3, 1, C[2]); r(x1 - 2, ay - 1, 4, 1, C[2]); }
  else { const hip = x0 + 1, sh = x1 - 1, set = fr === 2 ? [[hip, -4, 1], [hip + 1, -3, 0], [sh, 3, 0], [sh + 1, 4, 1]] : fr === 3 ? [[hip + 1, 3, 1], [hip, 2, 0], [sh - 1, -2, 1], [sh, -3, 0]] : fr === 5 ? [[hip + 1, 2, 1], [hip, -1, 0], [sh - 1, -1, 1], [sh, 2, 0]] : [[hip + 2, 0, 1], [hip, 0, 0], [sh - 1, 0, 1], [sh + 1, 0, 0]];
    set.sort((a, b) => b[2] - a[2]); for (const [x, o, far] of set){ const i = Math.max(0, Math.min(L - 1, x - x0)), ty = y0 + top[i] + deep[i], n = ay - ty - (fr === 2 ? 1 : 0), hind = x < ax; for (let k = 0; k < n; k++){ const q = n > 1 ? k/(n - 1) : 1, bend = hind && !run && n > 3 && k > 0 && k < n - 1 ? -(k < n*.6 ? 1 : 0) : 0; r(x + Math.round(o*q) + bend, ty + k, !k && !far ? 2 : 1, 1, k === n - 1 ? '#1e1512' : far || K.pale ? C[2] : C[1]); } } }
  return SP(c, ax, ay); }); }
/* a wolf: 0 stood, 1 head down (feeding), 2 and 3 running, 4 lying, 5 a trot's other step, 6 creeping, 7 and 8 the trail's
   trot with the head carried low, 9 looking round behind it. Greys and one near black, so each shows on snow */
const COATS = [['#aeaaa6', '#7c787c', '#45424a'], ['#8c867e', '#5e5854', '#342f32'], ['#c2bdb4', '#918b88', '#57525a'], ['#5c585e', '#3a363e', '#211e26']];
export function wolf(v, fr){ return memo(`~wf${v % 4}${fr}`, () => { const c = cv(30, 20), g = c.getContext('2d'), ax = 14, ay = 17, C = COATS[v % 4], r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const lie = fr === 4, low = fr === 6, run = fr === 2 || fr === 3, step = fr === 5 || fr === 8, trail = fr === 7 || fr === 8, lg = lie ? 1 : low ? 3 : 5, y0 = ay - lg - 3;
  /* the far legs, then the near: a pair at each end with daylight between them */
  const L = lie ? [] : fr === 2 ? [[-7, -1], [-5, 0], [6, -1], [4, 0]] : fr === 3 ? [[-2, 0], [-1, -1], [2, 0], [1, -1]] : step ? [[-4, 0], [-4, 0], [4, 0], [4, 0]] : trail || low ? [[-6, 0], [-3, 0], [2, 0], [6, 0]] : [[-5, 0], [-4, 0], [4, 0], [3, 0]];
  L.forEach(([x, u], i) => { const h = i < 2 ? -4 : 3; for (let k = 0; k < lg; k++) r(ax + Math.round(h + (x - h)*k/(lg - 1 || 1)), y0 + 3 + k + (k === lg - 1 ? u : 0), 1, 1, i % 2 ? C[1] : C[2]); });
  r(ax - 5, y0 + 1, 9, 2, C[1]); r(ax - 5, y0, 10, 1, C[0]); r(ax + 1, y0 + 1, 4, 2, C[1]); r(ax + 1, y0 + 3, 3, 1, C[1]); r(ax - 2, y0, 5, 1, C[2]); r(ax + 3, y0 + 2, 2, 1, C[0]);      // (dark over the back, deep in the chest, tucked up behind)
  if (run) r(ax - 9, y0, 4, 1, C[1]); else { r(ax - 6, y0 + 1, 1, 1, C[1]); r(ax - 7, y0 + 2, 1, 2, C[1]); r(ax - 8, y0 + (lie ? 3 : 4), 1, 1, C[2]); }
  if (fr === 9){ const hy = y0 - 3; r(ax + 4, hy + 1, 2, 3, C[1]); r(ax + 3, hy, 3, 2, C[1]); r(ax + 3, hy, 2, 1, C[0]); r(ax + 1, hy + 1, 2, 1, C[0]); r(ax, hy + 1, 1, 1, '#17121a'); r(ax + 3, hy - 1, 1, 1, C[2]); r(ax + 5, hy - 1, 1, 1, C[2]); }
  else { const hy = fr === 1 ? ay - 3 : low ? y0 + 1 : trail || run ? y0 - 1 : y0 - 3; for (let y = Math.min(hy + 1, y0 + 1); y <= Math.max(hy + 1, y0 + 1); y++) r(ax + 5, y, 2, 1, C[1]); r(ax + 6, hy, 3, 2, C[1]); r(ax + 7, hy + 1, 2, 1, C[0]); r(ax + 9, hy + 1, 2, 1, C[0]); r(ax + 11, hy + 1, 1, 1, '#17121a'); r(ax + 6, hy - 1, 1, 1, C[2]); }
  outline(c, '#1d1a24'); return SP(c, ax, ay); }); }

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

export class Wild {
  constructor(){ this.herds = new Map(); this.pack = null; this.air = []; this.fallen = []; this.t = 0; this.scan = 0; }
  spread(H, M, x, y, k = 1){ const n = H.an.length, w = 9 + Math.sqrt(n)*7*k; H.an.forEach((a, i) => { const q = i*2.4 + a.h*.9, d = w*Math.sqrt((i + .6)/n); let m = d; for (let t = 0; t < 4 && M.wet(x + Math.cos(q)*m, y + Math.sin(q)*m); t++) m *= .55; a.gx = x + Math.cos(q)*m; a.gy = y + Math.sin(q)*m; }); H.x = x; H.y = y; }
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
    if (P.st === 'trail'){ const d = this.lead(P, M, run, 5.6); this.file(P, run, 5.6, dt); if (d < 1.5){ P.st = 'stalk'; const a0 = Math.atan2(P.y - H.y, P.x - H.x); P.w.forEach((w, i) => { w.a = a0 + (i - (P.w.length - 1)/2)*.62; }); P.t = 40; } if (H.st === 'bolt') this.quit(M); }
    else if (P.st === 'stalk'){ let there = 0; const heads = H.an.filter(a => a.up && !a.down).length/H.an.length; for (const w of P.w){ const r = 20 + Math.sqrt(H.an.length)*3, d = run(w, H.x + Math.cos(w.a)*r, H.y + Math.sin(w.a)*r, heads > .7 ? .6 : 2.6); if (d < 2) there++; }
      /* seen: by daylight and by how many heads are up, less over snow for a pale pack; or all in their places */
      const eye = 8 + 7*heads + (M.night ? 0 : 5) - (P.pale && M.snow(lead.x, lead.y) ? 4 : 0); if (near < eye || there === P.w.length || P.t <= 0) this.rush(M); else if (H.st === 'bolt') this.quit(M); }
    else if (P.st === 'chase'){ const Q = P.prey, l = hyp(Q.vx, Q.vy) || 1; P.w.forEach((w, i) => { const f = i ? (i % 2 ? 1 : -1)*Math.ceil(i/2)*13*Math.min(1, Math.max(0, hyp(w.x - Q.x, w.y - Q.y) - 5)/14) : 0, on = i ? 9 : 2; run(w, Q.x - Q.vy/l*f + Q.vx/l*on, Q.y + Q.vx/l*f + Q.vy/l*on, 12.3*(M.snow(w.x, w.y) ? .94 : 1)*(1 - i*.012)); });
      if (P.w.some(w => hyp(w.x - Q.x, w.y - Q.y) < 2.4)){ H.an = H.an.filter(a => a !== Q); const f = {x: Q.x, y: Q.y, v: Q.v, kind: H.kind, vx: Q.vx, vy: Q.vy}; this.fallen.push(f); P.kill = f; f.crows = Array.from({length: 4 + Math.floor(Math.random()*4)}, (_, i) => ({a: R(0, 6.28), r: R(9, 17), d: R(5, 28), i})); P.st = 'feed'; P.t = R(.7, 1.3)*WILD.feed; P.w.forEach((w, i) => { w.a = i/P.w.length*6.28 + .5; }); } else if (P.t <= 0 || (!Q.go && P.t < WILD.stamina - 2)) this.quit(M); }
    else if (P.st === 'bay'){ P.w.forEach(w => { w.a += dt*(.16 + .1*Math.sin(this.t*.5)); run(w, H.x + Math.cos(w.a)*P.r, H.y + Math.sin(w.a)*P.r*.9, 5); }); for (const a of H.an){ const w = P.w.reduce((m, q) => hyp(q.x - a.x, q.y - a.y) < hyp(m.x - a.x, m.y - a.y) ? q : m); a.vx = w.x - a.x; a.vy = w.y - a.y; } if (P.t <= 0){ H.st = 'wary'; H.see = [lead.x, lead.y]; H.t = 5; this.quit(M); } }
    else if (P.st === 'feed'){ for (const [i, w] of P.w.entries()){ const d = run(w, P.kill.x + Math.cos(w.a)*6, P.kill.y + Math.sin(w.a)*5, 4); w.eat = d < 1 && Math.sin(this.t*.35 + i*1.7) > -.55; if (d < 1){ w.vx = P.kill.x - w.x; w.vy = P.kill.y - w.y; } } if (P.t <= 0) this.quit(M); }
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
    for (let n = 0; n < 14; n++){ const a = R(-1, 1)*(1 + n*.2), d = R(120, 180), x = H.x + Math.cos(a)*d, y = H.y - Math.sin(a)*d*.8, px = H.x + Math.cos(a)*50, py = H.y - Math.sin(a)*42;      // (the wind blows east: they come at a herd with it in their faces)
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
      if (dusk && M.sum < .55 && !count('star') && Math.random() < dt*WILD.star){ for (let n = 0; n < 8; n++){ const x = cx + R(-150, 150), y = cy + R(-120, 120), b = M.kind(x, y); if (b === 'marsh' || b === 'farm' || b === 'wood'){ A.push({k: 'star', x, y, n: MURMUR, s: R(0, 99), t: 0, life: R(55, 100), hd: 0}); break; } } } }
    for (const f of A){ f.t += dt; if (f.k === 'kite'){ f.hd += f.w*dt*.55; continue; } if (f.k === 'star'){ if (!f.wet) f.ground = f.ground || lie(f, M); if (f.ground && f.ground.next().done) f.ground = null; continue; } if (f.k === 'rooks'){ f.turn += (Math.random() - .5)*dt*1.2; f.turn *= 1 - dt*.6; f.hd += f.turn*dt; } else f.hd += Math.sin(f.t*.11 + f.s)*dt*.02; f.x += Math.cos(f.hd)*f.sp*dt; f.y += Math.sin(f.hd)*f.sp*dt; }
    this.air = A.filter(f => (f.life ? f.t < f.life : true) && hyp(f.x - cx, f.y - cy) < 620); }

  /* ---------------------------------------------------------------- drawn: the beasts among the travellers (put: the map's own way
     in, so a tree before one stands before it), a soft still shadow under each */
  draw(c, S, put, vw, vh, snowAt){ if (!WILD.on) return; const Z = []; const add = (x, y, o) => { const [sx, sy] = S(x, y); if (sx > -14 && sx < vw + 14 && sy > -4 && sy < vh + 20) Z.push({x: sx, y: sy, ...o}); };
    for (const f of this.fallen) add(f.x, f.y, {sp: beast(f.kind, f.v, 4), fl: f.vx - f.vy < 0, sw: 5});
    for (const H of this.herds.values()) if (H){ const [hx, hy] = S(H.x, H.y); if (hx < -160 || hx > vw + 160 || hy < -120 || hy > vh + 120) continue; for (const a of H.an){ const fast = a.go > 6 && a.wait <= 0, step = a.go || a.step, fr = a.down ? 4 : fast ? 2 + (Math.floor((a.od || 0)/4.5) & 1) : step && a.wait <= 0 ? (Math.floor((a.od || 0)/2.2) & 1 ? 5 : 0) : a.up ? 0 : 1; add(a.x, a.y, {sp: beast(H.kind, a.v, fr), fl: a.vx - a.vy < 0, sw: a.v % 5 === 4 ? 4 : 6, dust: fast && a}); } }
    if (this.pack) for (const w of this.pack.w){ const st = this.pack.st, fast = w.go > 9, fr = fast ? 2 + (Math.floor((w.od || 0)/3) & 1) : st === 'stalk' ? 6 : w.peek > 0 ? 9 : w.go ? (st === 'trail' || st === 'off' ? 7 : 0) + (Math.floor((w.od || 0)/1.9) & 1 ? (st === 'trail' || st === 'off' ? 1 : 5) : 0) : st === 'feed' && w.eat ? 1 : 0; add(w.x, w.y, {sp: wolf(w.v, fr), fl: w.vx - w.vy < 0, sw: 5, dust: fast && w}); }
    if (this.pack && this.pack.tr && snowAt) this.prints(c, S, snowAt);
    Z.sort((a, b) => a.y - b.y); for (const z of Z){ put(c, z.sp, z.x, z.y, z.fl, z.sw); if (z.dust){ const o = z.dust, d = z.fl ? 1 : -1, p = ((o.od || 0)/3.2) % 1; c.globalAlpha = .45*(1 - p); c.fillStyle = snowAt && snowAt(o.x, o.y) ? '#f4f8ff' : '#a89878'; c.fillRect(z.x + d*(5 + Math.round(p*3)), z.y - 1 - Math.round(p*2), 2, 1); c.fillRect(z.x + d*(4 + Math.round(p*4)), z.y, 1, 1); c.globalAlpha = 1; } } }
  /* the one line of prints they leave in snow */
  prints(c, S, snowAt){ const T = this.pack.tr; c.fillStyle = '#5c6c90'; let dry = false; for (let i = 2; i < T.length; i++){ if (i % 6 === 2) dry = !snowAt(T[i][0], T[i][1]); if (dry) continue; const [x, y] = S(T[i][0], T[i][1]); c.globalAlpha = .42*Math.min(1, (T.length - i)/12); c.fillRect(Math.round(x), Math.round(y) + (i & 1), 2, 1); } c.globalAlpha = 1; }
  /* the ravens a kill brings: round overhead, then down in ones and twos to hop about at its edge */
  ravens(c, S, now){ for (const f of this.fallen) if (f.crows){ f.at = f.at || this.t; const age = this.t - f.at, [X, Y] = S(f.x, f.y); for (const q of f.crows){ const k = Math.max(0, Math.min(1, (age - q.d)/3)), a = q.a + (1 - k)*age*.9, up = (1 - k)*34, hop = k >= 1 && Math.sin(now*.8 + q.i*2.3) > .8 ? Math.abs(Math.sin(now*9 + q.i))*2 : 0, x = Math.round(X + Math.cos(a)*(q.r + up*.5)), y = Math.round(Y + Math.sin(a)*(q.r + up*.4)*.55 - up - hop); if (age < q.d - 12) continue;
      if (k < 1) bird(c, x, y, Math.sin(now*8 + q.i) > 0 ? 1 : 0, false, f); else { c.globalAlpha = .3; c.fillStyle = '#000000'; c.fillRect(x - 1, Math.round(Y + Math.sin(a)*q.r*.55) + 1, 4, 1); c.globalAlpha = 1; c.fillStyle = '#17131f'; c.fillRect(x - 1, y - 1, 3, 2); c.fillRect(Math.sin(q.a*5 + Math.floor(now*.4 + q.i)) > 0 ? x + 2 : x - 2, y - 2 + (Math.sin(now*1.7 + q.i*3) > .4 ? 2 : 0), 1, 1); } } } }
  /* and what flies over it all, its shadow far below it on the land */
  sky(c, S, now, vw, vh, night){ if (!WILD.on) return; this.ravens(c, S, now); for (const f of this.air){ const [X, Y] = S(f.x, f.y), up = f.k === 'kite' ? 52 : 40; if (X < -140 || X > vw + 140 || Y < -120 || Y > vh + 160) continue;
      const hs = Math.atan2(Math.cos(f.hd) + Math.sin(f.hd), (Math.cos(f.hd) - Math.sin(f.hd))*2);      // (its heading as the map shows it)
      if (f.k === 'star'){ murmur(c, f, Math.round(X), Math.round(Y)); continue; } const sh = night ? 0 : .16; flock(f, hs, now, (x, y, w, big) => { if (sh){ c.fillStyle = '#0a0804'; c.globalAlpha = sh; c.fillRect(Math.round(X + x) + 12, Math.round(Y + y*.6), big ? 5 : 3, 1); c.globalAlpha = 1; } bird(c, Math.round(X + x), Math.round(Y + y) - up, w, big, f); }); } } }

/* starlings at dusk: hundreds of them in one body that pours after its own head, broad where it is seen flat, thin and dark
   where it turns edge on, folding over itself as the way it flies folds; mirrored in the water below; and as the light goes
   drawn down out of the air into the reeds. All of it from where the head has been, a few sums a bird */
const MURMUR = 1100, GW = 44, GH = 34, GC = 8;
/* which of the ground under them is water (a few places looked at a frame), and where they will come down: reeds by its edge */
function* lie(f, M){ const w = new Uint8Array(GW*GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++){ const a = (i - GW/2 + .5)*GC, b = (j - 9 + .5)*GC; w[j*GW + i] = M.wet(f.x + b + a/2, f.y + b - a/2) ? 1 : 0; if (i % 15 === 14) yield; }
  let best = null, bd = 1e9; for (let j = 8; j < GH - 8; j++) for (let i = 9; i < GW - 9; i++){ const k = j*GW + i; if (w[k] || !(w[k - 1] || w[k + 1] || w[k + GW])) continue; const d = Math.abs(i - GW/2)*.6 + Math.abs(j - 14) + h3(i, j, f.s)*5; if (d < bd){ bd = d; best = [(i - GW/2 + .5)*GC, (j - 9 + .5)*GC]; } }
  f.land = best || [R(-40, 40), R(10, 50)]; f.wet = w; }
const SP_N = 28, SPX = new Float32Array(SP_N + 1), SPY = new Float32Array(SP_N + 1), SNX = new Float32Array(SP_N + 1), SNY = new Float32Array(SP_N + 1), SE = new Float32Array(SP_N + 1);
const headAt = (t, s, o) => { o[0] = 88*Math.sin(t*.4 + s) + 30*Math.sin(t*.93 + s*2.1); o[1] = 34*Math.sin(t*.61 + s*1.3) + 15*Math.sin(t*1.21 + s*.7); };
const smoke = () => memo('~mur', () => { const c = cv(48, 48), g = c.getContext('2d'), q = g.createRadialGradient(24, 24, 2, 24, 24, 24); q.addColorStop(0, 'rgba(14,11,20,.95)'); q.addColorStop(.5, 'rgba(14,11,20,.6)'); q.addColorStop(1, 'rgba(14,11,20,0)'); g.fillStyle = q; g.fillRect(0, 0, 48, 48); return SP(c, 24, 24); });
export function murmur(c, f, X, Y){ const T = f.t, s = f.s, up = 46, o = [0, 0], q = [0, 0], land = f.land || [0, 40], down = f.life - 9.5;
  for (let i = 0; i <= SP_N; i++){ const u = i/SP_N, t = T - u*5.2; headAt(t, s, o); headAt(t - .12, s, q); const dx = o[0] - q[0], dy = (o[1] - q[1])*1.4, l = hyp(dx, dy) || 1, turn = Math.cos(u*3.4 - T*.62 + s), w = (8 + 28*Math.pow(Math.sin(Math.PI*Math.min(1, u*.94 + .05)), .7))*(1 + .3*Math.sin(t*.9 + u*4));
    SPX[i] = o[0]; SPY[i] = o[1]; SNX[i] = -dy/l*w*(.2 + .8*Math.abs(turn)); SNY[i] = dx/l*w*.72*(.2 + .8*Math.abs(turn)); SE[i] = Math.abs(turn); }
  const Z = smoke(), thick = Math.min(1, Math.max(0, (T - 4)/4))*Math.min(1, Math.max(0, (down + 4 - T)/3)); if (thick > 0) for (let i = 1; i < SP_N; i++){ const w = 7 + hyp(SNX[i], SNY[i]); c.globalAlpha = .05*thick; c.drawImage(Z.c, X + SPX[i] + 16 - w*1.1, Y + SPY[i]*.8 + 10 - w*.6, w*2.2, w*1.2); c.globalAlpha = Math.min(.29, 2/w + .06)*thick; c.drawImage(Z.c, X + SPX[i] - w*1.25, Y + SPY[i] - up - w*.95, w*2.5, w*1.9); }
  for (const mir of [true, false]){ if (mir && !f.wet) continue; let al = -1; c.fillStyle = mir ? '#101626' : '#0d0a12';
    for (let i = 0; i < f.n; i += mir ? 2 : 1){ const h1 = h3(i, 1, 7), h2 = h3(i, 2, 7), h4 = h3(i, 3, 7), u = Math.pow(h1, .92), z = u*SP_N, k = Math.min(SP_N - 1, z | 0), m = z - k, v = h2*2.1 - 1.05, e = SE[k] + (SE[k + 1] - SE[k])*m;
      let x = SPX[k] + (SPX[k + 1] - SPX[k])*m + (SNX[k] + (SNX[k + 1] - SNX[k])*m)*v + Math.sin(T*2.3 + i)*1.6, y = SPY[k] + (SPY[k + 1] - SPY[k])*m + (SNY[k] + (SNY[k + 1] - SNY[k])*m)*v + Math.cos(T*1.9 + i*1.7)*1.4, hi = up, a = 1;
      const inn = (T - h4*7 - (i % 3)*1.5)/3.2; if (inn <= 0) continue; if (inn < 1){ const g = (1 - inn)*(1 - inn), d = (i % 3)*2.1 + s; x += Math.cos(d)*210*g + (h2 - .5)*50*g; y += Math.sin(d)*110*g; a = Math.min(1, inn*2); }      // (coming in from all round, a band at a time)
      const out = (T - down - u*5.4 - h4*1.6)/1.7; if (out >= 1) continue; if (out > 0){ const g = out*out*(3 - 2*out), sw = Math.sin(out*6 + h2*6)*9*(1 - out); x += (land[0] + (h2 - .5)*30 - x)*g + sw; y += (land[1] + (h4 - .5)*9 - y)*g; hi = up*(1 - g); }
      const px = Math.round(x), py = Math.round(y);
      if (mir){ const ry = py + hi*.62 | 0, gi = Math.floor(px/GC + GW/2), gj = Math.floor(ry/GC + 9); if (gi < 0 || gj < 0 || gi >= GW || gj >= GH || !f.wet[gj*GW + gi]) continue; if (a !== al){ al = a; c.globalAlpha = .4*a; } c.fillRect(X + px, Y + ry, 2, 1); }
      else { const dark = e < .5 || Math.sin(u*11 - T*2.4 + v) > .45; if (a !== al) c.globalAlpha = al = a; c.fillRect(X + px, Y + py - Math.round(hi), i % (dark ? 2 : 3) === 0 ? 2 : 1, 1); } } }
  c.globalAlpha = 1; }
/* where each of a flight is about its middle, and how its wings are */
export function flock(f, hs, now, at){ const c = Math.cos(hs), s = Math.sin(hs);
  if (f.k === 'kite'){ const x = Math.cos(f.hd)*f.r*1.4, y = Math.sin(f.hd)*f.r*.7; at(x, y, Math.sin(now*.9) > .92 ? 1 : 0, true); return; }
  for (let i = 0; i < f.n; i++){ if (f.k === 'geese'){ const side = i % 2 ? 1 : -1, r = Math.ceil(i/2), short = side > 0 ? f.arm : 1, d = -r*6.5, w = side*r*3.6*short + Math.sin(now*.7 + i*.8 + f.s)*1.2; at(c*d - s*w, s*d*.7 + c*w*.8, Math.sin(now*7.5 - r*.8 + f.s) > 0 ? 1 : 0, true); }
    else { const q = i*2.399 + f.s, r = 5 + Math.sqrt(i)*7, bob = Math.sin(now*1.3 + i*2); at(Math.cos(q)*r - c*i*2 + bob*2, Math.sin(q)*r*.5 - s*i*1.4 + bob, Math.sin(now*(f.gull ? 5 : 8) + i*1.9) > 0 ? 1 : 0, f.gull); } } }
function bird(c, x, y, w, big, f){ const [body, wing] = f.k === 'geese' ? ['#4a423a', '#f0eadc'] : f.gull ? ['#ffffff', '#c2cad6'] : f.k === 'kite' ? ['#6a4a30', '#8a6440'] : ['#1a1420', '#2a2430']; c.fillStyle = wing; const r = big ? 3 : 2; if (w){ c.fillRect(x - r, y - 1, r, 1); c.fillRect(x + 1, y - 1, r, 1); if (big){ c.fillRect(x - r - 1, y - 2, 2, 1); c.fillRect(x + r, y - 2, 2, 1); } } else { c.fillRect(x - r, y, r, 1); c.fillRect(x + 1, y, r, 1); if (big){ c.fillRect(x - r, y + 1, 1, 1); c.fillRect(x + r, y + 1, 1, 1); } } c.fillStyle = body; c.fillRect(x, y - (big ? 1 : 0), 1, big ? 2 : 1); }

/* ---------------------------------------------------------------- over the scenes: a skein going over the hall, a town, a
   road. We look down on them as on the roofs, and their shadows run along the ground well below. (x0, y0) where the ground
   lies on the screen, so a drag of the view leaves them on their way; M.geese how likely, and which way they are bound */
/* one goose from above, near to us: heading a (sixteen ways), wings w: 0 up, 1 out, 2 down. Cooler and paler than what
   stands on the ground, as a thing in the air between is */
const goose = (a, w) => memo(`~gn${a}${w}`, () => { const c = cv(63, 63), g = c.getContext('2d'), q = a/16*6.283, ux = Math.cos(q)*1.5, uy = Math.sin(q)*.99, px = -Math.sin(q)*1.5, py = Math.cos(q)*.99, SPAN = [11, 14.5, 12.5][w], UP = [-11, -1, 6][w];
  const dot = (u, v, z, col) => { g.fillStyle = col; g.fillRect(Math.round(31 + ux*u + px*v), Math.round(31 + uy*u + py*v + z), 1, 1); };
  for (const s of [-1, 1]) for (let v = 1; v <= SPAN; v += .3){ const k = v/SPAN, lead = 3 + Math.sin(k*2.4)*1.6 - k*k*4.5, chord = 5.6*(1 - k*k*.72), z = UP*Math.pow(k, 1.4); for (let t = 0; t <= 1; t += .08) dot(lead - chord*t, v*s, z, k > .84 ? '#3c3a48' : t > .68 ? '#4a4856' : t > .56 ? '#dfe3ea' : t < .14 ? '#c4c2c6' : s < 0 ? '#a39ea2' : '#8d888e'); }
  for (let u = -6; u <= 4.5; u += .28) for (let v = -1.9; v <= 1.9; v += .28) if (Math.abs(v) < 2.1 - Math.abs(u + 1)*.24) dot(u, v, 0, v < -.5 ? '#c3b9b2' : '#9a9092');
  for (let v = -1.4; v <= 1.4; v += .28){ dot(-6, v, 0, '#fbfaf6'); dot(-6.7, v*.8, 0, '#fbfaf6'); } for (let u = 4; u <= 13; u += .28){ const k = u > 11 ? 1 : .55; for (let v = -k; v <= k; v += .28) dot(u, v, 0, '#2a2832'); } dot(11.3, .9, 0, '#fbfaf6'); dot(11.3, -.9, 0, '#fbfaf6'); dot(13.8, 0, 0, '#d2924a');
  outline(c, '#4b4858'); return SP(c, 31, 31); });
/* its shadow, a soft still shape a long way under it */
const gooseShade = a => memo(`~gz${a}`, () => { const c = cv(43, 35), g = c.getContext('2d'), q = a/16*6.283, ux = Math.cos(q), uy = Math.sin(q)*.6, px = -Math.sin(q), py = Math.cos(q)*.6; g.fillStyle = 'rgba(12,10,22,.055)';
  for (let k = 5; k > 0; k--) for (let v = -13; v <= 13; v += 2){ const u = 2 - Math.abs(v)*.22; g.beginPath(); g.ellipse(21 + ux*u + px*v, 17 + uy*u + py*v, k*.85, k*.6, 0, 0, 7); g.fill(); } for (let u = -7; u <= 9; u += 2){ g.beginPath(); g.ellipse(21 + ux*u, 17 + uy*u, 3, 2, 0, 0, 7); g.fill(); } return SP(c, 21, 17); });
let SKEIN = null, skT = null, SEND = false;
export function skeins(g, M, x0, y0, W, H, now, light = 1){ const dt = skT == null ? 0 : now - skT; skT = now; if (!WILD.on || dt < 0 || dt > 2) { SKEIN = null; return; } const r = Math.abs(M.geese || 0);
  if (!SKEIN){ if (!SEND && (!r || M.rain > .35 || M.fog > .5 || M.storm > .2 || Math.random() >= r*dt)) return; SEND = false; const far = r > .002, hd = far ? (M.geese > 0 ? 2.68 : -.46) + R(-.35, .35) : R(0, 6.283), c = Math.cos(hd), s = Math.sin(hd)*.62, D = Math.max(W, H)*.62 + 60, o = R(-.12, .12)*W;
    SKEIN = {hd, n: far ? 9 + Math.floor(R(0, 9)) : 2 + Math.floor(R(0, 4)), arm: R(.45, .8), s: R(0, 9), sp: R(64, 78), x: W/2 - c*D - s*o - x0, y: H/2 - s*D + c*o - y0, x0, y0}; OVER.side = c > 0 ? -1 : 1; }
  const f = SKEIN, c = Math.cos(f.hd), s = Math.sin(f.hd)*.62; f.x += c*f.sp*dt + (x0 - f.x0)*.35; f.y += s*f.sp*dt + (y0 - f.y0)*.35; f.x0 = x0; f.y0 = y0;      // (nearer to us than the ground is, they slip across it a little as the view is dragged)
  const X = f.x + x0, Y = f.y + y0, len = f.n*18 + 60, a = ((Math.round(f.hd/6.283*16) % 16) + 16) % 16;
  if ((X - c*len - W/2)*c + (Y - s*len - H/2)*s > Math.max(W, H)*.62 + 60 || Math.abs(X - W/2) > W*2 + 600 || Math.abs(Y - H/2) > H*2 + 600){ SKEIN = null; return; } OVER.at = now;
  for (const low of [true, false]) for (let i = 0; i < f.n; i++){ const side = i % 2 ? 1 : -1, k = Math.ceil(i/2), e = h3(i, 5, f.s*97), e2 = h3(i, 9, f.s*97), w = side*k*(31 + e*9)*(side > 0 ? f.arm + .25 : 1) + Math.sin(now*.6 + i*.9 + f.s)*4, d = k*(31 + side*3) + (e2 - .5)*18 + Math.sin(now*.45 + i*1.7)*3, x = X - c*d - s*w*1.3, y = Y - s*d + c*w*.62;
    if (low){ const Z = gooseShade(a), zx = x + 74, zy = y + 172; if (zx < -30 || zx > W + 30 || zy < -30 || zy > H + 30) continue; g.globalAlpha = light; g.drawImage(Z.c, Math.round(zx) - 21, Math.round(zy) - 17); continue; }
    if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue; const b = (now*(2.5 + e*.5) + e2*7) % 1, G = goose(a, b < .3 ? 0 : b < .5 ? 1 : b < .8 ? 2 : 1); g.globalAlpha = 1; g.drawImage(G.c, Math.round(x) - 31, Math.round(y) - 31); }
  g.globalAlpha = 1; }
/* one sent now (tools, a camera's test) */
export const sendSkein = () => { SKEIN = null; SEND = true; };
