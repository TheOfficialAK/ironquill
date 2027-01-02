/* A set's showpiece (the owner, 24 Dec: "can it also have a showpiece so we know what so great about the armour? text
   alone doesnt feel like its important"): the page of one set (row 'setshow' in view/sheets.js), opened from its quest,
   its dungeon, a piece's card and the forge: the suit turning on its stand (view/setmodel.js), the pieces the guild holds
   lit and the rest dark shapes, what the whole does, whom it suits and what it would change for them by the game's own
   numbers (sim/itemread.js numsOf). And its two moments: a piece found slides onto the stand, a whole set is put on by its
   wearer (showWatch, from main.js once a second; setMoment, from hud.js, over everything). A picture is cast a few
   milliseconds a frame and kept while it is looked at, then let go. View only but for one mark in the save, the moments
   already shown (g.sets.shown), so another device never shows them again. */
import { SETS, SET_POWERS, SET_IDS } from '../sim/setdata.js';
import { fixSets, gotOf, copiesOf, whereOf, setFor, wearersOf, setReading, twoWords, fourWords, wornBy, missingOf, whereFrom, SETQ } from '../sim/sets.js';
import { makeSetPiece, SLOTS } from '../sim/items.js';
import { the } from '../sim/words.js';
import { siteById } from '../sim/realm.js';
import { rng, hashSeed } from '../sim/rng.js';
import { numsOf } from '../sim/itemread.js';
import { whole as num } from '../sim/numfmt.js';
import { nine, blit } from '../gfx/draw.js';
import { text as T, textWidth, wrap } from '../gfx/font.js';
import { chip } from './header.js';
import { sheetHead } from './ironhead.js';
import { titled } from './sheets.js';
import { itemIcon } from './gearart.js';
import { liveDraw } from './framepace.js';
import { stillMotion } from './tapfeel.js';
import { lookOf } from './herolook.js';
import { onTrim } from './memtrim.js';
import { castSuit, laySuit, layGlow, rgbOf, DRESS, POWER } from './setmodel.js';

const CREAM = '#e6e8ec', DIM = '#c8ccd4', FAINT = '#a2a8b4', GOLD = '#f2c55e', GREEN = '#8fd46a', RED = '#ff9a7a';
const RAR = {leg: ['LEGENDARY', '#f39a48'], epi: ['EPIC', '#d08af0'], anc: ['ANCESTRAL', '#ffcf5a']}, NW = ['none', 'one', 'two', 'three', 'four', 'five'];
export const SHOW = {h: 292, first: 14, ms: 7, yaws: [0, -4, 4, -8, 8, -12, 12, -16, 16], idle: 4, piece: 5.5, whole: 9};
const rarOf = id => RAR[SETS[id].rar || 'leg'], bustOf = id => !SETS[id].armour, first = n => String(n || '').split(' ')[0];
/* known: a piece of it found once, its quest in the book, or its seal held; nothing else is ever shown (the forge's own rule) */
export const setKnown = (G, id) => { const S = fixSets(G); return !!SETS[id] && !!((S.got[id] || []).length || (S.q[id] && S.q[id].open != null) || S.seals[id]); };
export const heldOf = (G, id) => SETS[id].pieces.map((q, p) => p).filter(p => copiesOf(G, id, p) > 0);
export const openShow = (h, id, prev) => h.open({k: 'setshow', id, prev: prev === undefined ? h.modal : prev});

/* ------------------------------------------------------------------ the kept pictures: one suit at a time */
let KEPT = null;
const free = c => { if (c){ c.width = 0; c.height = 0; } };
function letGo(){ if (!KEPT) return; for (const f of Object.values(KEPT.f)) for (const c of [f.suit, f.shine, f.glow, f.piece]) free(c); free(KEPT.back); free(KEPT.halo); KEPT = null; }
onTrim('setshow', () => { if (KEPT && performance.now()/1000 - KEPT.at > SHOW.idle) letGo(); });
export function showTick(){ if (KEPT && performance.now()/1000 - KEPT.at > SHOW.idle) letGo(); }      // left behind: its pictures given back
function suitOf(key, o){ if (!KEPT || KEPT.key !== key){ const back = KEPT && KEPT.id === o.id ? [KEPT.back, KEPT.halo] : []; if (back.length){ KEPT.back = null; KEPT.halo = null; } letGo(); KEPT = {key, id: o.id, o, f: {}, n: 0, it: null, back: back[0] || null, halo: back[1] || null}; }
  const K = KEPT, t0 = performance.now(), yaws = o.yaws || SHOW.yaws; K.at = t0/1000; if (!backOf(K, Math.min(361, o.w - 8), SHOW.h, t0) || !haloOf(K)) return K;
  while (K.n < yaws.length && performance.now() - t0 < (K.n ? SHOW.ms : SHOW.first)){ if (!K.it) K.it = castSuit(o.id, {yaw: yaws[K.n], bust: bustOf(o.id) && !o.hero, hero: o.hero, pose: o.hero ? POWER : null, w: 240, h: SHOW.h, zoom: bustOf(o.id) && !o.hero ? 2.1 : o.hero ? 1.36 : 1.62, base: bustOf(o.id) && !o.hero ? -84 : o.hero ? 36 : 30});
    const r = K.it.next(); if (!r.done) continue; const B = r.value, F = {suit: laySuit(B, o.without != null ? new Set([...o.found].filter(p => p !== o.without)) : o.found), shine: layGlow(B, o.found, 1, [255, 255, 255]), glow: layGlow(B, o.found, 2, rgbOf((DRESS[o.id] || {c: []}).c[3] || '#ffffff'))};
    if (!o.hero){ const q = F.suit.getContext('2d'); q.globalCompositeOperation = 'destination-out'; for (let x = 0; x < 240; x += 2) for (let j = 0; j < 22; j += 2){ const a = (22 - j - 5 + 3.4*Math.sin(x*.09) + 2.2*Math.sin(x*.23 + 1) + 4*hash(x, j))/15; if (a > 0){ q.globalAlpha = Math.min(1, a); q.fillRect(x, SHOW.h - 2 - j, 2, 2); } } q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; }      /* (the stand's foot wears into the dark, never cut straight) */
    if (o.without != null){ F.piece = laySuit(B, new Set([o.without]), o.without); const b = [1e9, 1e9, 0, 0]; for (let q = 0; q < B.ids.length; q++) if (B.ids[q] === o.without){ const x = q % B.W, y = (q/B.W) | 0; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } F.box = b; }
    K.f[yaws[K.n]] = F; K.n++; K.it = null; }
  return K; }

/* ------------------------------------------------------------------ the place it stands: a niche of coursed stone, the
   set's cloth hung behind, a pool of light on the floor; its edge wears away unevenly into the page, painted once */
const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0)/4294967296; };
function backOf(K, w, h, t0){ if (K.back) return K.back; if (!K.bk) K.bk = {y: 0, im: new ImageData(w, h)}; const Q = K.bk, im = Q.im, d = im.data, S = SETS[K.id], col = rgbOf(S.col || '#8090b0'), rar = rgbOf(rarOf(K.id)[1]), cx = w/2, fl = h - 58;      /* (painted a few rows a frame) */
  const wob = (a, s) => Math.sin(a*3.1 + s) + .6*Math.sin(a*7.3 + s*2) + .35*Math.sin(a*15.7 + s*3);
  for (; Q.y < h; Q.y++){ const y = Q.y; if (!(y & 3) && performance.now() - t0 > SHOW.first) return null; for (let x = 0; x < w; x++){ const X = x - cx, i = (y*w + x)*4; let r, gg, b, L;
    if (y < fl){ const cr = Math.floor(y/15), o = (cr % 2)*17, bx = Math.floor((x + o)/34), u = (x + o) % 34, v = y % 15, id = hash(bx, cr), arch = Math.hypot(X/104, Math.min(0, y - 92)/84);
      const inA = Math.abs(X) < 104 && (y > 92 || arch < 1), rim = !inA && (y > 92 ? Math.abs(X) < 117 : Math.hypot(X/117, (y - 92)/97) < 1);
      L = .15 + id*.05 + hash(x, y)*.02; if (u < 1 || v < 1) L *= .55; else if (v < 2 || u < 2) L += .035; if (inA) L = .085 + hash(bx + 9, cr)*.025 + (u < 1 || v < 1 ? -.03 : 0); if (rim){ const seg = Math.floor((y > 92 ? y/16 : (Math.atan2(X, 92 - y) + 9)*7)); L = .25 + hash(seg, 3)*.07; const sv = y > 92 ? y % 16 : ((Math.atan2(X, 92 - y) + 9)*7 % 1)*16; if (sv < 1.2) L *= .5; else if (sv < 2.6) L += .05; }
      r = L*225; gg = L*232; b = L*275; const lit = Math.max(0, 1 - Math.hypot(X/120, (y - 130)/125)); r += lit*lit*(rar[0]*.16 + 12); gg += lit*lit*(rar[1]*.16 + 9); b += lit*lit*(rar[2]*.14 + 8);
      const bw = 58 + 1.6*Math.sin(y*.13), tail = 205 + 12*Math.abs(X)/58 + 2*Math.sin(X*.4); if (inA && y > 22 && y < tail && Math.abs(X) < bw){ const f = .30 + .1*Math.sin(X*.2 + Math.sin(y*.03)) - Math.max(0, y - 150)*.0006, e = Math.abs(X) > bw - 5 && Math.abs(X) < bw - 2 || y > tail - 6 && y < tail - 3 || y < 25; const C = e ? [190, 148, 74] : col; r = C[0]*f*(e ? 1.5 : 1) + 6; gg = C[1]*f*(e ? 1.5 : 1) + 6; b = C[2]*f*(e ? 1.5 : 1) + 12; } }
    else { const z = (y - fl)/(h - fl), row = Math.floor(Math.sqrt(z)*5), k = 1 + z*1.4, u = (X/k + 400 + (row % 2)*18) % 36, edge = Math.abs(Math.sqrt(z)*5 - row) < .1; L = .15 + z*.05 + hash(Math.floor((X/k + 400 + (row % 2)*18)/36), row)*.05 - (u < 1.2 || edge ? .07 : 0); r = L*225; gg = L*228; b = L*268;
      const p = Math.max(0, 1 - Math.hypot(X/140, (y - h + 34)/34)), q = Math.floor(p*6)/6; r += q*(rar[0]*.2 + 16); gg += q*(rar[1]*.2 + 12); b += q*(rar[2]*.18 + 8); }
    const n = 13, st = v => Math.floor(v/n)*n + ((v % n)/n > hash(x*3, y*5) ? n : 0);      // few tones, one giving way to the next by grain
    const ex = Math.min(x, w - 1 - x) - 9 - 3.2*wob(y*.05, x < cx ? 1 : 4), ey = Math.min(y - 2, h - 1 - y) - 7 - 2.6*wob(x*.045, y < h/2 ? 2 : 6), e = Math.min(ex, ey), al = e > 14 ? 1 : e < -4 ? 0 : (e + 4)/18;
    d[i] = st(r); d[i + 1] = st(gg); d[i + 2] = st(b); d[i + 3] = al >= 1 ? 255 : (Math.floor(al*6 + hash(x, y))/6)*255; } }
  const c = K.back = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').putImageData(im, 0, 0); K.bk = null; return c; }      /* (drawlint: once a set, kept while its page is open) */
function haloOf(K){ if (K.halo) return K.halo; const c = K.halo = document.createElement('canvas'); c.width = 220; c.height = 220; const g = c.getContext('2d'), im = g.createImageData(220, 220), d = im.data, C = rgbOf(rarOf(K.id)[1]);      /* (drawlint: once a set) */
  for (let y = 0; y < 220; y++) for (let x = 0; x < 220; x++){ const X = x - 110, Y = y - 110, r = Math.hypot(X, Y)/110, a = Math.atan2(X, Y), k = Math.max(0, 1 - r)*(.7 + .3*Math.sin(a*9 + Math.sin(a*4)*2)*Math.min(1, r*2)), q = Math.floor(k*7 + hash(x, y)*.9)/7, i = (y*220 + x)*4; d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; d[i + 3] = q*150; }
  g.putImageData(im, 0, 0); return c; }
function candle(g, x, y, t, s){ g.fillStyle = '#8a7a5a'; g.fillRect(x - 4, y + 12, 9, 2); g.fillStyle = '#5a4c36'; g.fillRect(x - 3, y + 14, 7, 3); g.fillStyle = '#d8ccae'; g.fillRect(x - 2, y, 5, 12); g.fillStyle = '#a89a7a'; g.fillRect(x + 1, y + 1, 2, 11); const f = Math.sin(t*9 + s) + Math.sin(t*14.3 + s*2), hh = 6 + Math.round(f*.7), k = f > .6 ? 1 : 0; g.fillStyle = '#c85a1e'; g.fillRect(x - 1 + k, y - hh, 3, hh); g.fillStyle = '#ffb648'; g.fillRect(x - 1, y - hh + 2, 3, hh - 2); g.fillStyle = '#fff2c0'; g.fillRect(x, y - 3, 1, 3);
  g.save(); const ga = g.globalAlpha; g.globalCompositeOperation = 'lighter'; g.fillStyle = '#ffaa50'; for (const [r, a] of [[19, .035], [13, .05], [8, .07]]){ g.globalAlpha = ga*a*(1 + f*.12); g.beginPath(); g.ellipse(x + .5, y - 4, r, r, 0, 0, 7); g.fill(); } g.restore(); }

/* the suit in its place, alive: it turns a little each way as its pictures come, the light passes over the metal, what
   burns breathes, motes rise. lit 0 to 1 how strong the glow stands (the share of it held). Returns its picture's box */
function stage(g, K, x, y, w, t, o = {}){ const h = SHOW.h, k = o.lit == null ? 1 : o.lit, still = stillMotion(), gem = (DRESS[K.id] || {c: []}).c[3] || '#ffffff'; liveDraw();
  if (!K.back){ T(g, 'Lighting the candles...', x + w/2, y + h/2, FAINT, 'center'); return null; } g.drawImage(K.back, x, y); const cx = Math.round(x + w/2), X0 = cx - 120;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.18 + .5*k)*(.9 + .1*Math.sin(t*1.7)); g.drawImage(haloOf(K), cx - 110, y + 22); g.restore();
  const ys = Object.keys(K.f).map(Number); if (!ys.length){ T(g, 'Lighting the candles...', cx, y + h/2, FAINT, 'center'); candle(g, x + 42, y + h - 62, t, 1); candle(g, x + w - 43, y + h - 62, t, 4); return null; }
  const want = still || o.front ? 0 : Math.max(...ys)*Math.sin(t*.55), yaw = ys.reduce((a, b) => Math.abs(b - want) < Math.abs(a - want) ? b : a), F = K.f[yaw];
  g.drawImage(F.suit, X0, y);
  if (o.over) o.over(F, X0, y);
  g.save(); g.globalCompositeOperation = 'lighter'; if (F.glow && !o.dark){ g.globalAlpha = .15 + .13*Math.sin(t*2.3); g.drawImage(F.glow, X0, y); }
  const s = (t % 5.5)/1.7; if (s < 1 && !still && !o.dark){ g.globalAlpha = .34; for (let j = 0; j < h; j += 4){ const sx = Math.round(-60 + s*330 - j*.35), a = Math.max(0, sx), b = Math.min(240, sx + 15); if (b > a) g.drawImage(F.shine, a, j, b - a, 4, X0 + a, y + j, b - a, 4); } }
  g.restore();
  if (!still) for (let i = 0; i < 6 + 10*k; i++){ const p = (t*(.05 + hash(i, 7)*.05) + hash(i, 1)) % 1, mx = cx - 100 + hash(i, 2)*200 + 6*Math.sin(t*.8 + i), my = y + h - 40 - p*(h - 70); g.globalAlpha = Math.sin(p*Math.PI)*.7; g.fillStyle = i % 3 ? rarOf(K.id)[1] : gem; g.fillRect(Math.round(mx), Math.round(my), i % 4 ? 1 : 2, i % 4 ? 1 : 2); } g.globalAlpha = 1;
  candle(g, x + 42, y + h - 62, t, 1); candle(g, x + w - 43, y + h - 62, t, 4); return {x: X0, y, F}; }

/* ------------------------------------------------------------------ whom it suits, and what it would change, by the
   numbers the item card reads: the copies the guild holds as they are, the pieces it lacks as they would drop at the
   hero's level (the mean of five) */
export function suitsWhom(G, id){ const W = wearersOf(G, id), rest = Object.keys(G.heroes || {}).filter(n => !W.includes(n) && setFor(id, G.heroes[n])).sort((a, b) => (G.heroes[b].lv || 1) - (G.heroes[a].lv || 1) || (a < b ? -1 : 1)); return W.concat(rest).slice(0, 5); }
let CMP = {key: null, v: null};
export function wholeFor(G, id, name){ const h = G.heroes[name], S = SETS[id], g0 = h.gear || {}, key = [id, name, h.lv, SLOTS.map(sl => g0[sl] ? g0[sl].name + g0[sl].power + (g0[sl].gems || []).length : '').join('|'), heldOf(G, id).join(), (G.stash || []).length].join('/'); if (CMP.key === key) return CMP.v;
  const is = (it, p) => it && it.set && it.set.id === id && it.set.p === p, loose = (G.stash || []).concat(((G.company || {}).pack || {}).items || []), tries = 5, A = numsOf(Object.assign({name}, h), g0), B = {dps: 0, tough: 0, hps: 0}; let made = 0;
  for (let k = 0; k < tries; k++){ const g1 = Object.assign({}, g0), used = new Set(); S.pieces.forEach((q, p) => { const on = SLOTS.find(sl => is(g0[sl], p)); if (on) used.add(on); });
    S.pieces.forEach(([slot], p) => { if (SLOTS.some(sl => is(g0[sl], p))) return; let it = loose.find(q => is(q, p)); if (!it){ it = makeSetPiece(rng(hashSeed(`${id}:${p}:${k}`)), h.lv || 1, 0, id, p); if (!k) made++; } const sl = slot === 'ring' ? (used.has('ring') ? 'ring2' : 'ring') : slot; used.add(sl); g1[sl] = it; });
    const N = numsOf(Object.assign({name}, h), g1); for (const c of ['dps', 'tough', 'hps']) B[c] += (N[c] || 0)/tries; }
  CMP = {key, v: {A, B, made}}; return CMP.v; }

/* ------------------------------------------------------------------ the page */
export function setShowSheet(h, g, x, y, w, ht){ const G = h.guild, m = h.modal, id = m.id, S = SETS[id], B = [], t = performance.now()/1000;
  nine(g, 'slate', x, y, w, ht); const ttl = titled(S && setKnown(G, id) ? S.name.toUpperCase() : 'A SET', w - 20, textWidth); sheetHead(g, x, y, w, ttl); const end = () => h.hits.push({x, y, w, h: ht, fn: () => {}});
  if (!S || !setKnown(G, id)){ B.push(h.tb(g, 'The guild has not heard of this set yet.', x + 10, w - 20, FAINT)); h.pagedBlocks(g, 'setshow', B, x, y + 14, w, y + ht - 8); end(); return; }
  const [RN, RC] = rarOf(id), held = heldOf(G, id), np = S.pieces.length, all = held.length === np, sw = Math.min(361, w - 8);
  B.push({h: SHOW.h + 24, draw: by => { if (h._measuring) return; const y0 = by; by += 12; const K = suitOf(id + ':' + held.join(), {id, w: w, found: new Set(held)}), sx = Math.round(x + w/2 - sw/2); stage(g, K, sx, by, sw, t, {lit: held.length/np});
    const lab = `${RN} SET`, lw = textWidth(lab); T(g, lab, x + w/2, y0, RC, 'center'); g.fillStyle = RC; for (const s of [-1, 1]){ const a = Math.round(x + w/2 + s*(lw/2 + 6)); g.fillRect(s > 0 ? a : a - 22, y0 + 3, 22, 1); g.fillRect(s > 0 ? a + 24 : a - 26, y0 + 2, 2, 2); }
    T(g, all ? 'THE GUILD HOLDS IT WHOLE' : `${NW[held.length].toUpperCase()} OF ${NW[np].toUpperCase()} HELD`, x + w/2, by + SHOW.h - 1, all ? '#a8f0dc' : CREAM, 'center'); h.tipHit(sx + 60, by, sw - 120, SHOW.h, 'setShow'); }});
  // the pieces: their pictures and names: lit when held; dimmer in an amber frame when found before but not here now, with a
  // line on where it went; dark under a question mark when never found (sim/sets.js whereOf; the user, 1 Jan)
  const at = S.pieces.map((q, p) => whereOf(G, id, p));
  { const cw = Math.floor((w - 12)/np), N = S.pieces.map(q => wrap(q[1], cw - 4)), rows = Math.max(...N.map(l => l.length)), st = at.map(a => a && a.short);
    B.push({h: 24 + rows*10 + 12, draw: by => { S.pieces.forEach((q, p) => { const c = x + 6 + p*cw + cw/2, on = !at[p], seen = !on && at[p].k !== 'never', X = Math.round(c - 10); g.fillStyle = on ? RC : seen ? '#a8743c' : '#343a46'; g.fillRect(X, by, 20, 20); g.fillStyle = '#14161c'; g.fillRect(X + 1, by + 1, 18, 18); g.save(); g.globalAlpha = on ? 1 : seen ? .6 : .14; const ic = itemIcon({slot: q[0], kind: q[0], rar: S.rar || 'leg', set: {id, p}, ic: q[2]}); blit(g, ic, X + 2, by + 2); g.restore(); if (!on && !seen) T(g, '?', X + 10, by + 6, FAINT, 'center');
      N[p].forEach((l, i) => T(g, l, c, by + 23 + i*10, on ? CREAM : seen ? DIM : FAINT, 'center')); if (st[p]) T(g, st[p], c, by + 23 + N[p].length*10, seen ? '#ffb070' : FAINT, 'center'); h.tipHit(X - 4, by - 1, 28, 24, 'setHeld'); }); }}); }
  for (const a of at) if (a && a.say) B.push(h.tb(g, a.say, x + 10, w - 20, '#ffb070', 3, 'setHeld'));
  if (S.tale) B.push(h.tb(g, S.tale, x + 10, w - 20, FAINT, 5, 'iset:' + id));
  // what it does
  const P = SET_POWERS[S.power]; B.push(h.tb(g, `WHOLE, IT GIVES ${P[0].toUpperCase()}`, x + 10, w - 20, RC, 2, 'iset:' + id));
  const list = suitsWhom(G, id), who = m.who && list.includes(m.who) ? m.who : list[0];
  B.push(h.tb(g, who ? setReading(id, G.heroes[who], first(who)) : fourWords(id), x + 10, w - 20, CREAM, 3, 'itemSet')); B.push(h.tb(g, `Any two pieces: ${twoWords(id)}.`, x + 10, w - 20, DIM, 6, 'itemSet'));
  // whom it suits
  if (!who) B.push(h.tb(g, `${wornBy(id)} Nobody in the guild is, yet.`, x + 10, w - 20, FAINT, 4, 'wornBy'));
  else { B.push(h.tb(g, 'WHO IT SUITS', x + 10, w - 20, GOLD, 2, 'wornBy'));
    { const R = [[]]; let u = 0; for (const n of list){ const cw = textWidth(first(n).toUpperCase()) + 14; if (u + cw > w - 20){ R.push([]); u = 0; } R[R.length - 1].push([n, u]); u += cw + 6; } for (const r of R) B.push({h: 20, draw: by => { for (const [n, u0] of r){ chip(h, g, x + 10 + u0, by, first(n).toUpperCase(), () => { m.who = n; }, n === who ? GOLD : DIM); h.withTip('wornBy'); } }}); }
    const C = wholeFor(G, id, who), rowsC = [['Damage a second', 'dps'], ['Toughness', 'tough'], ['Healing a second', 'hps']].filter(([, k]) => C.A[k] > 0 || C.B[k] > 0), ch = k => C.A[k] > 0 ? C.B[k]/C.A[k] - 1 : 1, up = rowsC.some(([, k]) => ch(k) > .005), down = rowsC.some(([, k]) => ch(k) < -.005), about = C.made ? 'about ' : '';
    B.push({h: rowsC.length*11 + 4, draw: by => { rowsC.forEach(([l, k], i) => { const c = Math.round(ch(k)*100), Y = by + i*11; T(g, l, x + 12, Y, DIM); T(g, `${num(C.A[k])} now`, x + w - 158, Y, FAINT, 'right'); T(g, `${about}${num(C.B[k])}`, x + w - 68, Y, CREAM, 'right'); T(g, !C.A[k] ? 'new' : c > 0 ? `+${c}%` : c < 0 ? `-${-c}%` : 'the same', x + w - 12, Y, c > 0 ? GREEN : c < 0 ? RED : FAINT, 'right'); }); h.tipHit(x + 8, by - 2, w - 16, rowsC.length*11 + 2, 'setCompare'); }});
    B.push(h.tb(g, !up && down ? `As ${first(who)} stands today, the gear worn now is stronger.` : C.made ? `Against what ${first(who)} wears now. The pieces the guild lacks are reckoned as they drop at level ${G.heroes[who].lv || 1}.` : `Against what ${first(who)} wears now, with the pieces the guild holds.`, x + 10, w - 20, !up && down ? '#ffb070' : FAINT, 4, 'setCompare')); }
  // where the rest lies
  const Q = fixSets(G).q[id], site = siteById(S.quest), n = fixSets(G).seals[id] || 0;
  if (!all && Q && Q.open != null && site) B.push(h.tb(g, `${at.some(a => a && a.k === 'gone') ? 'What the guild lacks can be won' : 'The rest lies'} in ${the(site.name)}.${n ? ` ${n} of the ${SETQ.seals} seals that make a missing piece at the forge ${n === 1 ? 'is' : 'are'} held.` : ''}`, x + 10, w - 20, DIM, 2, 'setQuest'));
  else if (!all && !site) B.push(h.tb(g, whereFrom(id), x + 10, w - 20, DIM, 2, 'iset:' + id));
  else if (all && missingOf(G, id).length) B.push(h.tb(g, 'One whole suit is held. The quest goes on for another of the Company it suits.', x + 10, w - 20, DIM, 2, 'setCopies'));
  h.pagedBlocks(g, 'setshow', B, x, y + 14, w, y + ht - 8); end(); }

/* ------------------------------------------------------------------ the moments. The save marks what has been shown; a save
   without the mark (an older one, a new guild) takes all it holds as shown, so nothing floods in */
let PLAY = null;
const pendingOf = G => { const S = fixSets(G); if (!S.shown || !S.shown.p) S.shown = {p: JSON.parse(JSON.stringify(S.got)), w: Object.assign({}, S.whole || {})}; const D = S.shown, out = [];
  for (const k of Object.keys(S.whole || {})) if (!D.w[k]){ const i = k.lastIndexOf(':'); out.push({k: 'whole', who: k.slice(0, i), id: k.slice(i + 1), key: k}); }
  for (const id of SET_IDS) for (const p of S.got[id] || []) if (!(D.p[id] || []).includes(p)) out.push({k: 'piece', id, p}); return out; };
const mark = (G, L) => { const D = fixSets(G).shown; for (const q of L) if (q.k === 'whole') D.w[q.key] = 1; else (D.p[q.id] || (D.p[q.id] = [])).push(q.p); };
const SCENES = ['realm', 'hallmap', 'town', 'camp'], quiet = h => !h.catchUp && !h.deciding && !h.ask && !h.cardOpen && !h.note && !h.arriving && ['realm', 'hall', 'town', 'camp'].includes(h.mode) && (!h.modal || SCENES.includes(h.modal.k)) && !h.watchScene;
/* once a second (main.js lookTick): one moment for all that has come, the greatest of it (a whole set, then the rarest
   piece); the rest are named under it. busy: a fight, a raid or a scene on screen, the start page: it waits */
export function showWatch(h, G, busy){ if (!G || !G.realm) return; const L = pendingOf(G); if (!L.length || PLAY || busy || !quiet(h)) return;
  for (const q of L) if (!SETS[q.id] || (q.k === 'whole' ? !G.heroes[q.who] : copiesOf(G, q.id, q.p) < 1)) q.gone = true;      // (sold, stolen or its hero gone before it could be shown: marked, never played)
  const R = {anc: 3, leg: 2, epi: 1}, V = L.filter(q => !q.gone).sort((a, b) => (b.k === 'whole') - (a.k === 'whole') || R[SETS[b.id].rar || 'leg'] - R[SETS[a.id].rar || 'leg']); mark(G, L); if (!V.length) return;
  const M = V[0], rest = V.slice(1).filter(q => !(M.k === 'whole' && q.id === M.id)); if (M.k === 'whole'){ const H = G.heroes[M.who]; if (!H) return; M.hero = wearerSpec(M.who, H); M.words = setReading(M.id, H, first(M.who)); }
  PLAY = Object.assign(M, {t0: null, held: heldOf(G, M.id), rest: rest.map(q => q.k === 'whole' ? `${first(q.who)} is whole in ${SETS[q.id].name}` : SETS[q.id].pieces[q.p][1])}); }
const CLOTH = {knight: '#4a5470', paladin: '#8a7440', ranger: '#3e5236', mage: '#3c4680', cleric: '#8a8478', berserker: '#6a3a30', rogue: '#34343e', warlock: '#4a3060', bard: '#7a4048'};
export const wearerSpec = (name, H) => { const L = lookOf(name, H.cls), W = (H.gear || {}).weapon; return {tone: L.tone, hair: L.col, beard: !!L.beard, arm: (W && W.kind) || 'staff', cloth: CLOTH[H.cls]}; };
export const momentOn = () => !!PLAY, momentNow = () => PLAY;
export const playMoment = M => { PLAY = M; };      // (tools and checks)
/* what a power looks like, large: an art of its own by the power's look, in the set's gem and trim */
function burst(g, look, cx, cy, t, id){ const D = (DRESS[id] || {c: []}).c, A = D[3] || '#ffffff', Bc = D[1] || GOLD, P = (x, y, s, c, a) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), s, s); };
  /* a curtain of light: columns on an ellipse, each its own height and strength, brightest where they stand on the floor */
  const curtain = (r, hh, a, front) => { const n = Math.round(r*2.2); for (let i = 0; i < n; i++){ const q = i/n*6.283, z = Math.sin(q); if ((z > 0) !== front) continue; const x = cx + Math.cos(q)*r, y = cy + 104 + z*r*.3, k = .45 + .55*Math.sin(q*5 + t*2.2)*Math.sin(q*3 - t*1.3), H1 = hh*(.55 + .45*hash(i, 11))*(.8 + .2*Math.sin(t*3 + i)); g.fillStyle = i % 4 ? A : Bc; for (let s = 0; s < 5; s++){ g.globalAlpha = Math.max(0, a*(.35 + .65*k)*(1 - s/5)*.34); g.fillRect(Math.round(x), Math.round(y - H1*(s + 1)/5), 2, Math.ceil(H1/5)); } } };
  /* a stroke of light with a body: broad and faint outside, narrow and bright within */
  const stroke = (pts, a, w) => { for (const [k, c, q] of [[w*2.6, Bc, .16], [w*1.5, A, .34], [w*.7, '#fffaf0', .8]]){ g.fillStyle = c; for (const [x, y, f] of pts){ const d = Math.max(1, Math.round(k*f)); g.globalAlpha = Math.max(0, Math.min(1, a*q)); g.fillRect(Math.round(x - d/2), Math.round(y - d/2), d, d); } } };
  const oval = (r, ry, yy, n) => Array.from({length: n}, (_, i) => { const q = i/n*6.283; return [cx + Math.cos(q)*r, cy + yy + Math.sin(q)*ry, .75 + .5*Math.sin(q*6 + t*4)]; });
  g.save(); g.globalCompositeOperation = 'lighter'; const e = Math.min(1, t*1.6), out = Math.max(0, 1 - t/1.2), r0 = 24 + 118*(1 - out*out);
  if (out > 0) stroke(oval(r0, r0*.3, 104, Math.round(r0*3)), out, 5);
  const rise = ['flame', 'star', 'spark', 'mend', 'candle', 'frost', 'aurora'].includes(look), hold = ['wall', 'bell', 'banner', 'horn'].includes(look), cut = ['blood', 'crack', 'fang', 'line'].includes(look);
  curtain(rise ? 74 : hold ? 98 : 62, rise ? 96 : hold ? 150 : 46, e, true);
  if (rise) for (let i = 0; i < 110; i++){ const p = (t*(.35 + hash(i, 4)*.5) + hash(i, 5)) % 1, s = (hash(i, 6) - .5)*2, x = cx + s*(80 - (look === 'flame' ? p*46 : -p*20)) + 5*Math.sin(t*5 + i), y = cy + 104 - p*(look === 'frost' ? 130 : 200), a = e*Math.sin(p*3.14); P(x - 1, y - 1, p < .4 ? 5 : 4, Bc, a*.3); P(x, y, p < .4 ? 3 : 2, i % 3 ? A : '#fff6e0', a); if (look === 'star' && i % 7 === 0) for (const [X, Y] of [[-4, 1], [5, 1], [1, -4], [1, 5]]) P(x + X, y + Y, 1, A, a); }
  else if (hold){ for (let k = 0; k < 2; k++){ const p = (t*.5 + k/2) % 1, r = 30 + p*108; stroke(oval(r, r*.3, 104, Math.round(r*2.4)), e*(1 - p)*.8, 3); } const D2 = []; for (let i = 0; i <= 150; i++){ const q = 3.1416 + i/150*3.1416; D2.push([cx + Math.cos(q)*108, cy + 72 + Math.sin(q)*150, .7 + .4*Math.sin(i*.17 + t*4)]); } stroke(D2, e*(.55 + .15*Math.sin(t*3)), 3); }
  else if (cut) for (let k = 0; k < 3; k++){ const p = (t*.9 + k*.33) % 1, a0 = -2.6 + k*.5, L = []; for (let i = 0; i < 90; i++){ const u = i/90, q = a0 + u*2.5*Math.min(1, p*2.2), r = 98 + k*9 + Math.sin(u*3.14)*9; L.push([cx + Math.cos(q)*r, cy + 6 + Math.sin(q)*r*.86, .15 + 1.5*Math.sin(u*3.14)]); } stroke(L, e*(1 - p), 3.4); }
  else for (let k = 0; k < 3; k++){ const L = [], r = 64 + k*17; for (let i = 0; i < 46; i++){ const q = t*(1.5 - k*.3) + k*2.1 - i*.05, z = Math.sin(q); if (z < 0 && Math.abs(Math.cos(q)*r) < 40) continue; L.push([cx + Math.cos(q)*r, cy + 62 - k*62 + z*r*.26 + (look === 'roots' ? 14*Math.sin(i*.3 + t) : 0), 1.6*Math.sin(Math.min(1, (i + 1)/18)*1.57)*(1 - i/46) + .12]); } stroke(L, e*.9, 4); }
  g.restore(); g.globalAlpha = 1; }
const ease = v => { v = Math.max(0, Math.min(1, v)); return v*v*(3 - 2*v); };
/* the moment over everything (hud.js, last): the screen darkened, the stand, the piece coming to its place, or the wearer;
   a tap ends it, else it ends by itself */
export function setMoment(h, g, W, H, top){ const M = PLAY; if (!M) return; const now = performance.now()/1000, G = h.guild, S = SETS[M.id], [RN, RC] = rarOf(M.id), wh = M.k === 'whole';
  if (h.catchUp || h.ask || h.deciding || !G || (h.modal && !SCENES.includes(h.modal.k))){ if (M.t0 != null) PLAY = null; return; }      // (something that needs an answer, or a page opened since, comes first)
  const K = suitOf(`m:${M.id}:${M.k}:${M.p}:${M.who}`, wh ? {id: M.id, w: W, found: new Set(S.pieces.map((q, p) => p)), hero: M.hero, yaws: [-6]} : {id: M.id, w: W, found: new Set(M.held), without: M.p, yaws: [0]});
  if (!K.n) return; if (M.t0 == null) M.t0 = now;      // (nothing is shown until its picture is ready)
  const t = M.at != null ? M.at : now - M.t0, D = wh ? SHOW.whole : SHOW.piece, a = Math.min(ease(t/.35), 1 - ease((t - D + .4)/.4)); if (t > D){ PLAY = null; return; } liveDraw();
  const AU = globalThis.__IQ_AUDIT; if (AU){ AU.texts.length = 0; AU.boxes.length = 0; if (AU.fills) AU.fills.length = 0; }
  g.save(); g.globalAlpha = a*.88; g.fillStyle = '#07070c'; g.fillRect(0, 0, W, H); g.globalAlpha = a; const sw = Math.min(361, W - 8), x = Math.round((W - sw)/2), y = Math.max((top || 0) + 60, Math.round(H*.44 - SHOW.h/2)), cx = W/2, still = stillMotion();
  if (wh){ stage(g, K, x, y, sw, now, {front: true, lit: 1}); if (t > .8 && !still){ g.save(); burst(g, S_LOOK(S), Math.round(cx), y + 130, t - .8, M.id); g.restore(); g.globalAlpha = a; } }
  else { const u = still ? 1 : ease((t - .7)/.9), hit = t - 1.6; stage(g, K, x, y, sw, now, {front: true, lit: M.held.length/S.pieces.length, dark: hit < 0, over: (F, X0, Y0) => { if (!F.piece || F.box[0] > F.box[2]) return; const [bx, by, ex, ey] = F.box, bw = ex - bx + 1, bh = ey - by + 1, dx = (1 - u)*(120 - (bx + ex)/2), dy = (1 - u)*(96 - (by + ey)/2) - Math.sin(u*Math.PI)*16, z = 1 + (1 - u)*.6, px = X0 + bx + dx - bw*(z - 1)/2, py = Y0 + by + dy - bh*(z - 1)/2 + (u < .02 ? 2*Math.sin(now*3) : 0);
      g.drawImage(F.piece, bx, by, bw, bh, Math.round(px), Math.round(py), Math.round(bw*z), Math.round(bh*z));
      if (hit > 0 && hit < .9 && !still){ g.save(); g.globalCompositeOperation = 'lighter'; const mx = X0 + (bx + ex)/2, my = Y0 + (by + ey)/2; for (let i = 0; i < 40; i++){ const q = i*2.4, r = (18 + 60*hash(i, 8))*ease(hit*1.3); g.globalAlpha = a*(1 - hit/.9); g.fillStyle = i % 3 ? RC : '#fff4d0'; g.fillRect(Math.round(mx + Math.cos(q)*r), Math.round(my + Math.sin(q)*r*.8 + hit*hit*14), i % 4 ? 2 : 3, i % 4 ? 2 : 3); } g.restore(); g.globalAlpha = a; } }}); }
  const n = M.held.length, head = wh ? `${first(M.who).toUpperCase()} IS WHOLE IN` : `A PIECE OF ${/^(A|AN) /.test(S.name) ? 'A SET' : 'A SET'}`; let ty = y - 34; T(g, `${RN} SET`, cx, ty, RC, 'center'); T(g, wh ? S.name.toUpperCase() : S.pieces[M.p][1].toUpperCase(), cx, ty + 14, CREAM, 'center');
  ty = y + SHOW.h + 8; const P = SET_POWERS[S.power], L = wh ? [[`${M.who} wears the whole of it.`, CREAM], [P[0], RC], [M.words, DIM]] : [[`${n === S.pieces.length ? 'The last piece' : `The ${['first', 'second', 'third', 'fourth', 'fifth'][Math.max(0, n - 1)]} piece the guild holds`} of ${S.name}.`, CREAM], [n === S.pieces.length ? 'The guild holds it whole.' : `${NW[S.pieces.length - n][0].toUpperCase() + NW[S.pieces.length - n].slice(1)} still to find.`, n === S.pieces.length ? '#a8f0dc' : DIM]];
  if (M.rest && M.rest.length) L.push([`Found too: ${M.rest.slice(0, 3).join(', ')}${M.rest.length > 3 ? ` and ${M.rest.length - 3} more` : ''}.`, DIM]);
  for (const [s, c] of L){ for (const l of wrap(s, W - 60)){ T(g, l, cx, ty, c, 'center'); ty += 11; } ty += 3; }
  h.hits = []; const BW = 96, bx = Math.round(cx - BW - 4), seen = () => { PLAY = null; };
  for (const [i, lb, fn] of [[0, 'SEE THE SET', () => { seen(); openShow(h, M.id, h.modal && h.modal.k !== 'setshow' ? h.modal : null); }], [1, 'CLOSE', seen]]){ const X = bx + i*(BW + 8); nine(g, 'plate', X, ty + 6, BW, 20, 4); T(g, lb, X + BW/2, ty + 13, i ? DIM : GOLD, 'center'); h.hits.push({x: X, y: ty + 2, w: BW, h: 28, fn}); }
  h.hits.push({x: 0, y: 0, w: W, h: H, bg: true, fn: seen}); g.restore(); }
const S_LOOK = S => { const P = SET_POWERS[S.power]; return P[9] || P[P.length - 1]; };
/* its tips (view/tips.js) */
export const SHOW_TIPS = {
  setShow: {title: 'The showpiece', what: 'The whole suit on its stand: the pieces the guild holds are lit, the rest are dark shapes.', forWhat: 'It shows what the set is, what it does whole and whom it would suit.', how: 'Open it from the set\'s quest, its dungeon, a piece\'s card or the forge, once the guild knows of the set.'},
  setCompare: {title: 'With the whole set', what: 'The hero\'s damage, toughness and healing a second as they stand now, and with the whole set on in place of what those slots wear.', forWhat: 'It says honestly whether the set would better this hero today.', how: 'Pieces the guild holds count as they are; those it lacks as they drop at the hero\'s level, the mean of five. The set\'s power is reckoned in as a piece\'s card reckons it, roughly; what it does for the others of the party is not in these numbers.'}};
