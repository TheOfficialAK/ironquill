/* The Guild Tourney's pictures (iq-m5-403; the user, 12 Dec: "need artwork on the UI how we send our heroes"):
   - (15 Dec, the owner: "no 2D like some previews ive seen before") the flat tiltyard, the flat oval arena and their live
     charges are gone: THE GUILD TOURNEY's head shows the tourney ground itself, drawn by the world view (main.js groundPic,
     view/tourneyground.js).
   - fourCards: the four who would ride (or ride), each a framed bust with name, calling, level and tourney record.
   - bracketArt: the eight guilds' shields in their seeded order, the bouts joined toward the cup, the winners' lines in
     gold and the «G»'s own path picked out.
   Every edge in the land is broken by noise and dithered into the next (the user, 11 Dec: "there should never be any
   environmental asset that is straight cut"); people, horses and banners are drawn whole over several cells, never one.
   Each picture is painted once into a small canvas and kept (a handful at most). View only. */
import { rng, hashSeed } from '../sim/rng.js';
import { heroPortrait, PORTRAIT_W, PORTRAIT_H } from './portrait.js';
import { text, textWidth } from '../gfx/font.js';
import { recordSeen } from '../sim/tourneyseen.js';      // a rider's record as it may be seen (15 Dec)

const CACHE = new Map(), CAP = 12;
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
const keep = (key, make) => { let c = CACHE.get(key); if (c) return c; c = make(); CACHE.set(key, c); if (CACHE.size > CAP) CACHE.delete(CACHE.keys().next().value); return c; };
const rgb = h => { h = String(h || '#888').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0])*t, a[1] + (b[1] - a[1])*t, a[2] + (b[2] - a[2])*t];
const shade = (a, k) => k < 0 ? mix(a, [10, 8, 18], -k) : mix(a, [255, 246, 220], k);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5)/16);

/* a little painter over an RGBA buffer: set, blend, dithered blend (so one colour gives way to the next in a soft scatter
   of pixels, never a ruled line) */
function painter(W, H){ const d = new Uint8ClampedArray(W*H*4);
  const P = {W, H, d,
    set(x, y, c, a = 1){ x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return; const i = (y*W + x)*4;
      if (a >= 1){ d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; return; }
      d[i] = d[i] + (c[0] - d[i])*a; d[i + 1] = d[i + 1] + (c[1] - d[i + 1])*a; d[i + 2] = d[i + 2] + (c[2] - d[i + 2])*a; d[i + 3] = Math.max(d[i + 3], 255*a); },
    dith(x, y, c, t){ if (t >= BAYER[(y & 3)*4 + (x & 3)]) P.set(x, y, c); },      /* t of the pixels in a 4 x 4 cell take c */
    get(x, y){ x = Math.max(0, Math.min(W - 1, x | 0)); y = Math.max(0, Math.min(H - 1, y | 0)); const i = (y*W + x)*4; return [d[i], d[i + 1], d[i + 2]]; },
    rect(x, y, w, h, c){ for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P.set(x + i, y + j, c); },
    ell(cx, cy, rx, ry, c, soft){ for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++){ const q = ((x + .5 - cx)/rx)**2 + ((y + .5 - cy)/ry)**2; if (q <= 1) P.set(x, y, c); else if (soft && q < 1.35) P.dith(x, y, c, (1.35 - q)/.35*.6); } },
    line(x0, y0, x1, y1, c){ const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let k = 0; k <= n; k++) P.set(Math.round(x0 + (x1 - x0)*k/n), Math.round(y0 + (y1 - y0)*k/n), c); },
    canvas(){ const c = mk(W, H), q = c.getContext('2d'), im = q.createImageData(W, H); im.data.set(d); q.putImageData(im, 0, 0); return c; }};
  return P; }

/* value noise along a line and over the plane, from the picture's seed */
function noise(seed){ const r = rng(seed), T = Array.from({length: 256}, () => r());
  const v1 = x => { const i = Math.floor(x), f = x - i, s = f*f*(3 - 2*f); return T[i & 255]*(1 - s) + T[(i + 1) & 255]*s; };
  const v2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, e = y - j, s = f*f*(3 - 2*f), t = e*e*(3 - 2*e), h = (a, b) => T[(a + T[b & 255]*255 | 0) & 255];
    return (h(i, j)*(1 - s) + h(i + 1, j)*s)*(1 - t) + (h(i, j + 1)*(1 - s) + h(i + 1, j + 1)*s)*t; };
  const f1 = (x, o = 3) => { let a = 0, w = .5, n = 0; for (let k = 0; k < o; k++){ a += v1(x*(1 << k) + k*17)*w; n += w; w /= 2; } return a/n; };
  const f2 = (x, y, o = 3) => { let a = 0, w = .5, n = 0; for (let k = 0; k < o; k++){ a += v2(x*(1 << k) + k*31, y*(1 << k) + k*7)*w; n += w; w /= 2; } return a/n; };
  return {v1, v2, f1, f2, r}; }

/* the four, each a framed bust with their name, calling and level and their record in the lists */
/* the queue's words on a card (iq-m5-404): where each of yours stands, short enough for the card, with its colour */
export const STATE_TAG = {'AT HIGHMOOR': ['THERE', '#f2c55e'], 'RIDING': ['RIDING', '#f2c55e'], 'HOME BOUND': ['HOME', '#a39cba'], 'FOLLOWS': ['LATER', '#ffb070'], 'AT THE HALL': ['HALL', '#8fd46a'],
  'ON THE JOURNEY': ['AWAY', '#ffb070'], 'MENDING': ['HURT', '#ffb070'], 'ON GUARD': ['GUARD', '#ffb070'], 'AWAY': ['AWAY', '#ffb070'], 'OUT OF THE LISTS': ['OUT', '#e06a6a'], 'GONE': ['GONE', '#6f6888']};
export const ROLE_TAG = {four: null, stand: 'IN FOR', follow: 'PICK', reserve: 'RES'};
export function fourCards(g, G, names, x, y, w, o = {}){ const n = Math.max(o.slots || 0, names.length), gap = 4, cw = Math.floor((w - gap*(n - 1))/Math.max(1, n)), tags = o.tags || null, ch = PORTRAIT_H + 38 + (tags ? 10 : 0), ours = (o.ours || ['#1e2a5a', '#e8b04a']);
  names.forEach((nm, i) => { const h = G.heroes[nm] || {name: nm, cls: 'knight', lv: 1}, cx = x + i*(cw + gap);
    g.fillStyle = '#1b1726'; g.fillRect(cx, y, cw, ch); g.fillStyle = ours[0]; g.fillRect(cx, y, cw, 2); g.fillStyle = ours[1]; g.fillRect(cx, y + 2, cw, 1);
    const tg = tags && tags[nm]; if (tg){ const [word, col] = STATE_TAG[tg.st] || [tg.st, '#a39cba'], role = ROLE_TAG[tg.role];      /* a ribbon in its state's colour under the guild's, and its words at the card's foot */
      g.fillStyle = col; g.fillRect(cx, y + 3, cw, 1); text(g, textWidth(word) <= cw - 4 ? word : word.slice(0, 4), cx + cw/2, y + PORTRAIT_H + 37, col, 'center'); }
    g.fillStyle = '#2a2438'; g.fillRect(cx + 1, y + ch - 1, cw - 2, 1);
    heroPortrait(g, h, null, cx + Math.floor((cw - PORTRAIT_W)/2), y + 4, 1, {t: o.t});
    const fitTo = (a, b) => textWidth(a) <= cw - 4 ? a : b, first = String(nm).split(' ')[0].toUpperCase(), R = G.heroes[nm] ? recordSeen(G, nm) : h.tourney;      /* (as it stood before the day until its show is over, 15 Dec) */
    text(g, fitTo(first, first.slice(0, Math.max(3, Math.floor((cw - 4)/6)))), cx + cw/2, y + PORTRAIT_H + 7, '#e8e2f2', 'center');
    text(g, fitTo(`${(h.cls || '').toUpperCase()} ${h.lv || 1}`, `LV ${h.lv || 1}`), cx + cw/2, y + PORTRAIT_H + 17, '#a39cba', 'center');
    if (R && R.bouts) text(g, fitTo(`${R.won} OF ${R.bouts}`, `${R.won}/${R.bouts}`), cx + cw/2, y + PORTRAIT_H + 27, R.cups ? '#f2c55e' : '#8fd46a', 'center');
    const role = tg && ROLE_TAG[tg.role]; if (role){ const rw = textWidth(role) + 4; if (rw <= cw){ g.fillStyle = 'rgba(16,12,26,.8)'; g.fillRect(cx + 1, y + 5, rw, 9); text(g, role, cx + 3, y + 6, '#e8e2f2'); } } });
  return ch; }

/* the bracket: eight shields down the two sides in their seeded order, the bouts joined toward the cup in the middle;
   order = [{name, cols, us} | null] x 8, rounds = [{round, a, b, winner}] as the sim keeps them, a bout not yet played
   before the crowd without its winner (sim/tourneyseen.js curSeen: the pairing only, 15 Dec) */
export function bracketArt(W, H, order, rounds, o = {}){ W = Math.round(W); H = Math.round(H);
  const key = ['brk', W, H, JSON.stringify(order || []), JSON.stringify((rounds || []).map(q => [q.round, q.winner]))].join(':');
  return keep(key, () => { const P = painter(W, H), N = noise(hashSeed('bracket', W, H)), gold = [232, 196, 90], dim = [72, 64, 92], us = [150, 210, 255];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P.set(x, y, mix([26, 22, 38], [36, 30, 52], N.f2(x/14, y/10, 3)));
    const E = (order || []).slice(0, 8); while (E.length < 8) E.push(null);
    const won = new Set(); const winOf = (ri, a, b) => { const q = (rounds || []).find(z => z.round === ri && ((z.a === a && z.b === b) || (z.a === b && z.b === a))); return q ? (q.winner || '?') : null; };      /* ('?': a bout not yet played before the crowd, its winner not told, 15 Dec) */
    // the shields: four a side, each split in its guild's two colours with a gold rim
    const sh = 9, rowH = (H - 6)/4, slots = []; for (let i = 0; i < 8; i++){ const left = i < 4, row = i % 4, cx = left ? 7 : W - 8, cy = Math.round(3 + rowH*row + rowH/2);
      const e = E[i]; slots.push({x: cx, y: cy, name: e ? e.name : null, us: e && e.us});
      if (!e){ P.ell(cx, cy, 3, 3, dim, false); continue; }
      const c1 = rgb(e.cols[0]), c2 = rgb(e.cols[1] || e.cols[0]);
      for (let j = 0; j < sh; j++){ const half = j < sh - 3 ? 4 : 4 - (j - (sh - 4)); for (let k = -half; k <= half; k++){ const edge = Math.abs(k) === half || j === 0; P.set(cx + k, cy - 4 + j, edge ? (e.us ? us : gold) : shade(k < 0 ? c1 : c2, j < 2 ? .15 : -.05*j/sh)); } } }
    // the bouts: each pair joined, the winner's half in gold (the «G»'s in pale blue), toward the cup
    let cur = slots.map(s => ({x: s.x, y: s.y, name: s.name, us: s.us}));
    for (let ri = 0; ri < 3 && cur.length > 1; ri++){ const next = [];
      for (let i = 0; i < cur.length; i += 2){ const a = cur[i], b = cur[i + 1], left = a.x < W/2, step = (W/2 - 14)/3, nx = left ? Math.round(14 + step*(ri + 1)) : Math.round(W - 15 - step*(ri + 1)), ny = Math.round((a.y + b.y)/2);
        const w = a.name === '?' || b.name === '?' ? '?' : a.name && b.name ? (winOf(ri, a.name, b.name) || '?') : (a.name || b.name), lineTo = (p, c) => { const sx = p.x + (left ? 5 : -5); P.line(sx, p.y, nx, p.y, c); P.line(nx, p.y, nx, ny, c); };
        for (const p of [a, b]){ const isW = w && w !== '?' && p.name === w; lineTo(p, isW ? (p.us ? us : gold) : dim); }
        next.push({x: nx, y: ny, name: w, us: (a.name === w && a.us) || (b.name === w && b.us)}); }
      cur = next; }
    // the final: the two halves meet at the cup
    { const cx = Math.round(W/2), cy = Math.round(H/2), champ = (rounds || []).find(q => q.round === 2);
      if (cur.length === 2){ for (const p of cur){ const isW = champ && champ.winner && p.name === champ.winner; P.line(p.x, p.y, cx + (p.x < cx ? -6 : 6), cy, isW ? (p.us ? us : gold) : dim); } }
      // the cup: a gold bowl on a stem, lit from the left, a soft glow when it is won
      if (champ && champ.winner) for (let y = -12; y <= 12; y++) for (let x = -12; x <= 12; x++){ const q = (x*x + y*y)/144; if (q < 1) P.dith(cx + x, cy + y, gold, (1 - q)*.35); }
      for (let j = 0; j < 6; j++){ const half = 4 - Math.floor(j/2); for (let k = -half; k <= half; k++) P.set(cx + k, cy - 6 + j, shade(gold, k < 0 ? .25 : -.15 - j*.03)); }
      P.set(cx - 5, cy - 5, gold); P.set(cx + 5, cy - 5, gold); P.set(cx - 5, cy - 4, shade(gold, -.2)); P.set(cx + 5, cy - 4, shade(gold, -.2));
      for (let j = 0; j < 3; j++) P.set(cx, cy + j, shade(gold, -.1)); for (let k = -3; k <= 3; k++) P.set(cx + k, cy + 3, shade(gold, k < 0 ? .1 : -.25)); }
    return P.canvas(); }); }

