/* Every other counter as a place (iq-m5-208; the user's answer of 11 Nov: "Not actual cutscenes, just places that
   heroes can visit"; their rooms made each its own, the shops' polish of 14 Dec). After the shop, the tavern and the
   board (view/placescene.js), each counter a hero can walk up to is drawn as itself at the top of its sheet: the temple,
   the shrine, the apothecary, the stables, the smithy, the jeweller and the library, each its own room (view/
   counterrooms.js), the town's own (its stone, what stands where, its horses), lit by the hour and the weather through
   its window, the lamps and candles taking over after dark. The keeper stands behind the counter at the left, in their
   portrait (view/portrait.js), never still: their breath, their weight shifting, a glance away, their hands at their
   work (grinding, writing, polishing, a lens to a stone); they greet the Company by the hour, and say a word when an
   offer is picked, when something is bought and when they are tapped (view/interiors.js). What the place offers is set
   out to the right of them, each in its own spot with its label on the counter's face; the one picked lifts and glows.
   A tap on one brings its row to the counter below (the sheet, view/servicesheet.js). More than the counter holds: the
   brass arrows at the right. The scene's corners are cut and it sits in an iron rim. Never scrolls: a fixed height. The
   layout is pure (view/scenelayout.js counterLayout), so the policing checks it in Node. View only. */
import { liveDraw } from './framepace.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { blit } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { bust, folkSpec } from './portrait.js';
import { SCENE_H, counterLayout, stallCount, COUNTER_KINDS } from './scenelayout.js';
import { ICON } from './buildart.js';
import { identityOf, BOARDS } from '../world/identity.js';
import { placeById } from '../sim/world.js';
import { O, at, R, ch, hs, SH, glow, candle, roomLight, clipScene, ironRim, keeperPose, keeperWork, keeperSay, keeperSaid, firstSight, greetFor, lineFor,
  bubble, liftOf, pickGlow, wareShadow, dusk, lampGlow, shaft, brassPager } from './interiors.js';
import { ROOM, counterFront, horse, roomLive, roomLamps, onCounter, stainedShaft } from './counterrooms.js';
/* the town's own banner on the back wall beside the keeper (iq-m5-269, src/world/identity.js): the place's board colours
   for this counter, a device of its country (a port's anchor, the fen's eel, a mining town's picks, the Frostspine's
   antlers, the capital's crown, the lowland's sheaf, the weald's leaf), hung from a rod, its tails swallow-cut; baked
   with the room */
const FIT_DEVICE = {port: 'anchor', fen: 'eel', mine: 'picks', frost: 'antlers', capital: 'crown', lowland: 'sheaf', weald: 'leaf'};
function townBanner(g, seed, kind, cy){ const pid = String(seed || '').split(':')[0], P = placeById(pid === 'greywater' ? 'town' : pid), I = P && identityOf(P); if (!I) return;
  const S = I.shops[kind === 'smithy' ? 'smithy' : kind] || I.shops.apothecary, B = BOARDS[S.board] || BOARDS.oxblood, ic = ICON[FIT_DEVICE[I.fit]] || ICON.sheaf, x0 = 3, y0 = 6, Hh = Math.min(26, cy - 40);
  if (Hh < 14) return; ch(g, '#3a2414', x0 - 2, y0 - 2, 13, 2, 0); R(g, '#5a3a20', x0 - 1, y0 - 2, 11, 1); R(g, '#c08a2c', x0 - 2, y0 - 2, 1, 2); R(g, '#c08a2c', x0 + 10, y0 - 2, 1, 2);
  const lit = shadeHex(B[0], 1.2), dk = shadeHex(B[0], .7);
  for (let y = 0; y < Hh; y++){ const tail = y >= Hh - 4 ? y - (Hh - 4) : -1, run = (a, b) => { if (b < a) return; R(g, a === 0 ? lit : B[0], x0 + a, y0 + y, 1, 1); if (b > a + 1) R(g, B[0], x0 + a + 1, y0 + y, b - a - 1, 1); if (b > a) R(g, b === 8 ? dk : B[0], x0 + b, y0 + y, 1, 1); };      /* (drawlint: baked once a room; a row of the banner) */
    if (tail < 0) run(0, 8); else { run(0, 3 - tail); run(5 + tail, 8); } }
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) if (ic[j][i] === '#') R(g, B[1], x0 + 2 + i - (i > 4 ? 1 : 0), y0 + 5 + j, 1, 1);      /* (drawlint: baked once a room; the device) */
  R(g, 'rgba(20,16,34,.35)', x0 + 9, y0, 1, Hh - 3); }
function shadeHex(h, k){ const n = parseInt(h.slice(1), 16); return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(c => Math.max(0, Math.min(255, Math.round(c*k))).toString(16).padStart(2, '0')).join(''); }
export { counterLayout, COUNTER_KINDS };

const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
const BAKED = new Map();
function baked(key, w, h, paint){ let c = BAKED.get(key); if (c) return c; c = mk(w, h); const a = O.x, b = O.y; at(0, 0); try { paint(c.getContext('2d')); } finally { at(a, b); } BAKED.set(key, c); if (BAKED.size > 24) BAKED.delete(BAKED.keys().next().value); return c; }

/* ------------------------------------------------------------------ what is offered: the icons */
const COATS = [['#a8784a', '#8a5a32', '#6a4222', '#3a2414'], ['#6a5a52', '#4e4038', '#362a24', '#1e1814'], ['#d8d0c4', '#b8ae9e', '#8e8474', '#5a5246'], ['#8a4a2a', '#6a3218', '#4a200e', '#2a1408']];
export function offerIcon(g, ic, x, y, t){ const k = ic.k, c = ic.col;
  if (k === 'item'){ blit(g, itemIcon(ic.item), O.x + x, O.y + y); if (ic.item.rar && ic.item.rar !== 'com'){ g.globalAlpha = .55; blit(g, 'sring_' + ic.item.rar, O.x + x - 2, O.y + y - 1); g.globalAlpha = 1; } return; }
  if (k === 'flask'){ ch(g, '#d8e0e0', x + 4, y + 7, 10, 9, 2); R(g, c || '#c84a4a', x + 5, y + 10, 8, 5); R(g, '#f0f6f6', x + 5, y + 8, 2, 6); ch(g, '#d8e0e0', x + 7, y + 3, 4, 4, 0); ch(g, '#8a6a4a', x + 7, y + 1, 4, 2, 0); R(g, '#7e8888', x + 13, y + 9, 1, 6); return; }
  if (k === 'vial'){ for (const ox of [3, 10]){ ch(g, '#d8e0e0', x + ox, y + 5, 5, 11, 1); R(g, c || '#5aa86a', x + ox, y + 9, 5, 6); R(g, '#f0f6f6', x + ox, y + 6, 1, 9); R(g, '#8a6a4a', x + ox + 1, y + 3, 3, 2); } return; }
  if (k === 'bandage'){ ch(g, '#e8e2d4', x + 3, y + 8, 10, 8, 2); R(g, '#fff8ec', x + 4, y + 8, 8, 2); R(g, '#bab2a2', x + 4, y + 15, 8, 1); R(g, '#bab2a2', x + 7, y + 9, 2, 6); ch(g, '#e8e2d4', x + 13, y + 13, 4, 3, 1); R(g, '#bab2a2', x + 16, y + 15, 1, 1); return; }
  if (k === 'basin'){ ch(g, '#a8a0a8', x + 2, y + 10, 15, 6, 2); R(g, '#7e7682', x + 4, y + 14, 11, 2); R(g, '#7ab0d8', x + 3, y + 10, 13, 2); R(g, '#c8e0f0', x + 4, y + 10, 4, 1); ch(g, '#f2eee4', x + 12, y + 8, 4, 6, 1); R(g, '#d8d2c4', x + 15, y + 9, 1, 5);
    candle(g, x + 1, y + 10, t || 0, 'basin' + x, 4); return; }
  if (k === 'gem'){ const C = c || '#e0505a'; ch(g, '#5a1a3a', x + 2, y + 13, 14, 3, 1); ch(g, C, x + 6, y + 5, 7, 8, 2); ch(g, C, x + 4, y + 7, 11, 4, 1); R(g, '#ffffff', x + 6, y + 6, 2, 2); R(g, 'rgba(255,255,255,.4)', x + 8, y + 7, 3, 1); R(g, 'rgba(0,0,0,.25)', x + 10, y + 9, 3, 3);
    if (Math.sin((t || 0)*3 + x) > .7){ R(g, '#ffffff', x + 13, y + 3, 1, 3); R(g, '#ffffff', x + 12, y + 4, 3, 1); } return; }
  if (k === 'book'){ const C = c || '#7a2a2a'; ch(g, '#5a4a3a', x + 2, y + 12, 14, 4, 1); R(g, '#7a6a4a', x + 3, y + 12, 12, 1); ch(g, C, x + 3, y + 5, 12, 8, 1); R(g, 'rgba(255,240,210,.25)', x + 4, y + 5, 10, 1); R(g, '#efe6d0', x + 14, y + 6, 1, 6); ch(g, '#e2b04a', x + 7, y + 7, 4, 4, 1); R(g, '#9a6a1c', x + 3, y + 9, 2, 1); return; }
  if (k === 'blessing'){ ch(g, '#e2b04a', x + 6, y + 4, 7, 7, 2); R(g, '#f8d880', x + 7, y + 4, 3, 3); for (let a = 0; a < 8; a++) R(g, '#c08a2c', x + 9 + Math.round(Math.cos(a*Math.PI/4)*6), y + 7 + Math.round(Math.sin(a*Math.PI/4)*6), 1, 1); ch(g, '#5a4a3a', x + 8, y + 12, 3, 4, 0); return; }
  // a plain mark: nothing on offer here (a still bowl)
  ch(g, '#7e7682', x + 4, y + 12, 10, 4, 1); R(g, '#a8a0a8', x + 5, y + 12, 8, 1); }
/* an offer's label on the counter's face: a dark plate with its corners cut, the picked one's words in gold */
function plate(g, txt, cx, py, on){ const lw = textWidth(txt); ch(g, on ? '#3a2a0e' : '#120e18', cx - Math.ceil(lw/2) - 3, py, lw + 6, 12, 2); ch(g, on ? '#4a3612' : '#2a2236', cx - Math.ceil(lw/2) - 2, py + 1, lw + 4, 10, 1); T(g, txt, cx + O.x, py + 2 + O.y, on ? '#f2c55e' : '#e8e2f2', 'center'); }

/* ------------------------------------------------------------------ the scene */
/* o: {kind, seed, offers: [{key, label, ic: {k, col, item, coat, mule}, tip}], sel, page, keeperSpec, keeperId, keeperExpr,
   talk, empty (words when nothing is on offer), deal ({n, what}: a count that goes up with each thing bought, and what it
   was: buy, basket, unbasket), onPick(offer), onPage(p), onKeeper()} → {H, pages, page} */
export const labelW = s => textWidth(String(s || '')) + 6;
const ACTS = {temple: ['write', 'tend'], shrine: ['tend'], apothecary: ['grind', 'write'], stables: ['tend', 'write'], smithy: ['polish', 'tend'], jeweller: ['lens', 'polish'], library: ['write', 'sort']};
const RARE = new Set(['rare', 'epic', 'leg', 'myth', 'legendary', 'mythic']);
const DEALT = new Map();
export function counterScene(h, g, x, y, w, o){ liveDraw(); const kind = COUNTER_KINDS.includes(o.kind) ? o.kind : 'apothecary', offers = o.offers || [], L = counterLayout(kind, w, offers.map(q => labelW(q.label))), H = L.H, cy = L.cy, t = performance.now()/1000;
  const pages = L.pages.length, p = Math.max(0, Math.min(o.page || 0, pages - 1)), here = L.pages[p], LT = roomLight(h.guild), key = 'ctr:' + kind + ':' + o.seed, n = stallCount(w);
  const room = baked('r:' + kind + ':' + w + ':' + o.seed, w, H, q => { ROOM[kind](q, w, H, cy, String(o.seed), n); townBanner(q, o.seed, kind, cy); });
  const front = baked('f:' + kind + ':' + w + ':' + o.seed, w, H, q => counterFront(q, kind, w, H, cy, String(o.seed)));
  firstSight(key, greetFor(LT, o.seed));
  if (o.deal && o.deal.n !== DEALT.get(key)){ if (DEALT.has(key)) keeperSay(key, lineFor(o.deal.what || 'buy', kind, o.seed + o.deal.n)); DEALT.set(key, o.deal.n); }
  const said = keeperSaid(key), K = L.keeper, Pz = keeperPose(o.keeperId || o.seed, t, said && said.talk, ACTS[kind]);
  const own = kind === 'stables' ? (() => { const used = new Set(here.map(s => Math.round((s.x - 62)/60))), a = []; for (let i = 0; i < n; i++) if (!used.has(i) && hs(o.seed + 'stall' + i) % 3) a.push(i); return a; })() : [];
  g.save(); clipScene(g, x, y, w, H); g.drawImage(room, x, y); at(x, y);
  const W = roomLive(g, kind, w, H, cy, LT, t, String(o.seed));
  // the stables' horses: the ostler's own in the stalls nobody is buying from, and the ones for sale (the picked one
  // in a warm light, its head up)
  if (kind === 'stables'){ for (const i of own) horse(g, 58 + i*60 + 16, cy - 22, COATS[hs(o.seed + 'coat' + i) % COATS.length], false, t, o.seed + 'own' + i);
    for (const s of here){ const q = offers[s.i], I = q.ic || {}, on = o.sel === q.key; if (on){ glow(g, s.x + 26, cy - 18, 30, 'rgba(242,197,94,.30)'); }
      horse(g, s.x + 12, cy - 22, I.coat || COATS[0], !!I.mule, on ? 0 : t, q.key + o.seed); } }
  bust(g, o.keeperSpec, o.keeperId, O.x + K.x + Pz.dx, O.y + K.y + Pz.dy, 1, {frame: false, expr: said ? said.mood : (o.keeperExpr || 'neutral'), talk: o.talk || (said && said.talk), dir: Pz.dir});
  g.drawImage(front, x, y); keeperWork(g, Pz, o.keeperSpec, K.x + 16 + Pz.dx, cy, t); onCounter(g, kind, w, cy, t, LT, String(o.seed));
  for (const s of here){ const q = offers[s.i], on = o.sel === q.key;
    if (kind !== 'stables'){ const ix = s.x + Math.round((s.w - 18)/2), u = liftOf(key, q.key, o.sel), dy = -Math.round(u*3), rar = q.ic && q.ic.item ? q.ic.item.rar : null;
      wareShadow(g, ix, s.y - 1, u); pickGlow(g, ix, s.y + dy, u, rar, t); offerIcon(g, q.ic || {}, ix, s.y + dy, t); }
    else if (on) R(g, '#f2c55e', s.x + 6, cy + 2, s.w - 4, 1);
    if (q.label && textWidth(q.label) + 4 <= s.w) plate(g, q.label, s.x + Math.round(s.w/2), cy + 7, on); }
  if (!offers.length && o.empty){ const lw = textWidth(o.empty), mx = Math.round((L.x0 + L.x1)/2); if (lw + 8 <= L.x1 - L.x0){ ch(g, '#120e18', mx - Math.ceil(lw/2) - 5, cy + 7, lw + 10, 12, 2); ch(g, '#2a2236', mx - Math.ceil(lw/2) - 4, cy + 8, lw + 8, 10, 1); T(g, o.empty, mx + O.x, cy + 9 + O.y, '#a39cba', 'center'); } }
  // the day's light from the window (coloured through the temple's glass), then the dark and the lamps after it
  if (W){ if (kind === 'temple') stainedShaft(g, W, cy, LT); else shaft(g, W.x, W.x + W.w, W.y + W.h, cy + 28, LT, t); }
  dusk(g, w, H, LT); for (const [lx, ly, lr, lc, lk] of roomLamps(kind, w, cy)) lampGlow(g, lx, ly, lr, LT, t, o.seed + kind + lx, lc, lk);
  if (said) bubble(g, K.x + 30 + Pz.dx, K.y + 8, Math.min(150, Math.round(w*.5)), said.txt, said.a, K.x + 22 + Pz.dx, K.y + 12, w);
  if (pages > 1) brassPager(g, w, H, p, pages);
  g.restore(); at(0, 0); ironRim(g, x, y, w, H);
  for (const i of own) h.hits.push({x: x + 58 + i*60 + 4, y: y + cy - 46, w: 52, h: 46, fn: () => keeperSay(key, lineFor('own', kind, o.seed + i), 'smile'), tip: 'stableOwn'});      /* (the ostler's own horses say so: a tap on one had fallen through to the scene, iq-m5-324) */
  for (const s of here){ const q = offers[s.i], hw = Math.max(s.w + 4, 36), rare = !!(q.ic && q.ic.item && RARE.has(q.ic.item.rar));
    h.hits.push({x: x + s.x + (s.w + 4 - hw)/2 - 2, w: hw, y: y + (kind === 'stables' ? s.y - 4 : s.y - 3), h: (kind === 'stables' ? s.h + 4 : s.h + 5) + 14, fn: () => { if (o.sel !== q.key) keeperSay(key, lineFor('pick', kind, q.key + o.seed, rare), 'smile'); o.onPick(q); }, tip: q.tip || kind + 'Scene'}); }
  h.hits.push({x: x + K.x, y: y + K.y, w: K.w, h: cy - K.y, fn: () => { keeperSay(key, lineFor('keeper', kind, o.seed + Math.floor(t/7)), 'neutral'); o.onKeeper && o.onKeeper(); }, tip: kind + 'Scene'});
  if (pages > 1){ const AT = 30; h.hits.push({x: x + w - 40, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.min(pages - 1, p + 1))}); h.hits.push({x: x + w - 80, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.max(0, p - 1))});      /* (36 wide and 30 tall each: 28 wide and then 20 tall tapped under 40 CSS px on the Pro Max, iq-m5-331) */ }
  h.hits.push({x, y, w, h: H, tip: kind + 'Scene'});
  return {H, pages, page: p}; }

/* who keeps a counter nobody in the town staffs (the view's own, by the place and the kind) */
const ROLE = {temple: 'priest', shrine: 'priest', apothecary: 'apothecary', stables: 'ostler', smithy: 'smith', jeweller: 'jeweller', library: 'scholar'};
const NAMES = ['Aldo Venn', 'Hesta Coop', 'Mott Brindle', 'Sela Wick', 'Duff Arrow', 'Nell Marrow', 'Ivo Tarn', 'Maud Pell'];
export function counterKeeperSpec(seed, kind, name){ const hh = hs(seed); return folkSpec({id: 'kp_' + seed, name: name || NAMES[hh % NAMES.length], role: ROLE[kind] || 'trader'}); }
/* the scene kind a service is drawn as */
export const SCENE_OF = {temple: 'temple', shrine: 'shrine', apothecary: 'apothecary', stables: 'stables', smithy: 'smithy', jeweller: 'jeweller', library: 'library'};
export { SCENE_H };
