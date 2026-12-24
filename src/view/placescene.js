/* Places as scenes (iq-m5-185; agreed 25 Oct, "NPCs and interface scenes"): a shop, the tavern's recruits and a notice
   board drawn as small rooms at the top of their sheets, in the game's pixel style, instead of plain lists.
   - The shop: the keeper behind the counter (their bust, view/portrait.js; tap them to talk while the Company is in the
     town), wares on the shelves and the weapon rack, the pick of the shop on stands on the counter (sim/display.js
     notable). Tap a piece: its item card (view/itemcard.js) and the counter's row below for that piece (buy, or ASK one
     of the Company). More wares than the shelves hold: the next bay by the arrows on the wall.
   - The tavern: recruits sat at its tables by the fire, a mug each; tap one to see their bust and hire them below.
   - The board: a corkboard in a timber frame, notices pinned on it, each with a pin or a wax seal and a grade stamp; tap
     one to read it below (and, for work in the region, make it the Company's next stop).
   One light from the upper left; everything that stands has a shadow down to the right. Never scrolls: the scene is a
   fixed height that fits every phone. The layouts are pure (no drawing) so the policing checks them in Node. View only. */
import { liveDraw } from './framepace.js';      // something alive drawn: no quiet frame next (iq-m5-281)
import { blit, spr, META } from '../gfx/draw.js';
import { text as T, textWidth } from '../gfx/font.js';
import { itemIcon } from './gearart.js';
import { bust, folkSpec } from './portrait.js';
import { specOf } from './bustrig.js';
import { lookOf } from './herolook.js';
import { SCENE_H, shopLayout, placeWares, tavernLayout, boardLayout } from './scenelayout.js';
import { O as IO, at as ioAt, R as R2, ch as chIO, shade as shadeIO, roomLight, clipScene, ironRim, keeperPose, keeperWork, keeperSay, keeperSaid, firstSight, greetFor, lineFor, bubble, liftOf, pickGlow, wareShadow, dusk, lampGlow, lantern, candle as candleIO, flame, flicker, glow as glowIO, hs as hsIO, brassPager, shaft } from './interiors.js';      /* the shops' polish (14 Dec) */
import { shopKind, shopRoom, shopCounter, shopLive, shopLights, shopLamps, cat } from './shoprooms.js';
import { TAVERN_KINDS, BACK_Y, tavernPlan, tavernRoom, tavernFront, fireLive, smokeLive, recruitLife, patronOf, petSpot, hound, windowGlass } from './taverns.js';
export { SCENE_H, shopLayout, placeWares, tavernLayout, boardLayout };

export { SCENE_TIPS } from './scenetips.js';

/* ------------------------------------------------------------------ small helpers */
const hs = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
/* a scene draws at the offset (OX, OY) of its top-left, never under a canvas translate, so what it draws is where the UI
   audit reads it; the baked backgrounds draw at 0, 0 */
let OX = 0, OY = 0;
const at0 = (fn) => { const a = OX, b = OY; OX = 0; OY = 0; try { return fn(); } finally { OX = a; OY = b; } };
const rect = (g, c, x, y, w, h) => { if (w <= 0 || h <= 0) return; g.fillStyle = c; g.fillRect(Math.round(x + OX), Math.round(y + OY), Math.round(w), Math.round(h)); };
const TX = (g, s, x, y, c, al) => T(g, s, x + OX, y + OY, c, al);
const SH = 'rgba(20,16,34,.38)';
const mk = (w, h) => { const c = (typeof OffscreenCanvas !== 'undefined' && typeof document === 'undefined') ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; };
const BAKED = new Map();
function baked(key, w, h, paint){ let c = BAKED.get(key); if (c) return c; c = mk(w, h); paint(c.getContext('2d'), w, h); BAKED.set(key, c); if (BAKED.size > 24) BAKED.delete(BAKED.keys().next().value); return c; }
/* a plank or beam: lit top edge, body, dark underside, its shadow cast down-right on the wall */
function plank(g, x, y, w, h, R, shadow){ if (shadow) rect(g, SH, x + 2, y + h, w, shadow); rect(g, R[1], x, y, w, h); rect(g, R[0], x, y, w, 1); rect(g, R[2], x, y + h - 1, w, 1); }
const WOOD = ['#b88a5a', '#8a6038', '#5e3e22', '#3e2814'], DARKWOOD = ['#8a6444', '#64442c', '#46301e', '#2c1c12'], STONE = ['#a8a0a8', '#7e7682', '#5a5260', '#3a3442'];

/* ------------------------------------------------------------------ the shop */
/* what fills a shelf where no ware stands: jars, folded cloth, a small crate, a coil of rope (seeded by the slot, so it
   stays put); things on a shelf stand on it with their shadow, lit from the left */
const CLOTH = [['#c8604a', '#a4442e', '#7a2e1e'], ['#5a7aa8', '#3e5a86', '#2a3e5e'], ['#a8a060', '#86803e', '#5e5a28'], ['#8a5a8a', '#6a3e6a', '#4a284a']];
function dressing(g, b, k){ const x = b.x, y = b.y + 18;
  rect(g, SH, x + 2, y - 1, 16, 2);
  switch (k % 4){
    case 0: for (const [dx, hh, c] of [[1, 9, ['#c8b8a0', '#a8987e', '#7e705a']], [8, 12, ['#8aa0a8', '#6a8088', '#4a5c62']]]){ rect(g, c[1], x + dx, y - hh, 6, hh); rect(g, c[0], x + dx, y - hh, 2, hh); rect(g, c[2], x + dx + 5, y - hh, 1, hh); rect(g, '#6a4a2a', x + dx + 1, y - hh - 2, 4, 2); } break;
    case 1: { const c = CLOTH[(k >>> 2) % 4]; for (let i = 0; i < 3; i++){ const cc = CLOTH[((k >>> 2) + i) % 4]; rect(g, cc[1], x + 1 + i, y - 4 - i*4, 15 - i*2, 4); rect(g, cc[0], x + 1 + i, y - 4 - i*4, 15 - i*2, 1); rect(g, cc[2], x + 15 - i, y - 4 - i*4, 1, 4); } void c; break; }
    case 2: rect(g, WOOD[1], x + 2, y - 11, 14, 11); rect(g, WOOD[0], x + 2, y - 11, 14, 2); rect(g, WOOD[2], x + 2, y - 6, 14, 1); rect(g, WOOD[3], x + 15, y - 11, 1, 11); rect(g, WOOD[3], x + 8, y - 9, 1, 9); break;
    default: rect(g, '#a88a5a', x + 3, y - 8, 12, 8); rect(g, '#c8aa7a', x + 3, y - 8, 12, 2); for (let i = 0; i < 3; i++) rect(g, '#7a603a', x + 4 + i*4, y - 6, 1, 5); rect(g, '#5e4a2a', x + 14, y - 8, 1, 8); } }
/* the shop scene at (x, y), w wide. o: {seed, items, shows, sel, page, keeper (a person), here, onPick(it), onPage(p),
   onKeeper(), deal ({n, what}: bumped by the sheet on a buy or a change of the basket, so the keeper answers it)}.
   Each kind of shop its own room (view/shoprooms.js), lit by the hour and the weather, its keeper alive behind the
   counter (view/interiors.js) */
const RARE = new Set(['epic', 'leg', 'anc', 'myth', 'set']);
const DEALT = new Map();
export function shopScene(h, g, x, y, w, o){ liveDraw(); const pitch = h.thumb ? h.thumb() : 24, L = shopLayout(w, pitch), H = L.H, t = performance.now()/1000, kind = shopKind(o.seed), LT = roomLight(h.guild), key = 'shop:' + o.seed;
  const room = baked('shop:' + kind + ':' + w + ':' + o.seed, w, H, q => { const a = IO.x, b = IO.y; ioAt(0, 0); try { shopRoom(q, kind, w, H, L, o.seed); } finally { ioAt(a, b); } });
  const front = baked('shopc:' + kind + ':' + w + ':' + o.seed, w, H, q => { const a = IO.x, b = IO.y; ioAt(0, 0); try { shopCounter(q, kind, w, H, L, o.seed); } finally { ioAt(a, b); } });
  firstSight(key, greetFor(LT, o.seed));
  if (o.deal && o.deal.n !== DEALT.get(key)){ if (DEALT.has(key)) keeperSay(key, lineFor(o.deal.what || 'buy', kind, o.seed + o.deal.n)); DEALT.set(key, o.deal.n); }
  const said = keeperSaid(key), K = L.keeper, Pz = keeperPose(o.keeperId || o.seed, t, said && said.talk, kind === 'market' ? ['write', 'sort', 'count'] : kind === 'tradepost' ? ['write', 'count'] : kind === 'forge' ? ['polish', 'tend'] : ['polish', 'write']);
  g.save(); clipScene(g, x, y, w, H); g.drawImage(room, x, y); ioAt(x, y); OX = x; OY = y;
  shopLive(g, kind, w, H, L, LT, t, o.seed);
  const P = placeWares(L, o.items || [], o.shows || [], o.page);
  const ware = (it, b, stand) => { const u = liftOf(key, it.uid, o.sel), dy = -Math.round(u*3);
    if (stand){ shadeIO(g, b.x + 3, b.y + 18, 13, 2); chIO(g, WOOD[2], b.x + 3, b.y + 17, 13, 3, 1); R2(g, WOOD[0], b.x + 4, b.y + 17, 11, 1); R2(g, WOOD[1], b.x + 7, b.y + 14, 5, 3); }
    wareShadow(g, b.x, b.y, u); pickGlow(g, b.x, b.y + dy, u, it.rar, t);
    blit(g, itemIcon(it), OX + b.x + 1, OY + b.y + dy); if (it.rar && it.rar !== 'com'){ g.globalAlpha = .55 + .3*u; blit(g, 'sring_' + it.rar, OX + b.x - 1, OY + b.y - 1 + dy); g.globalAlpha = 1; } };
  { const used = new Set(P.on.map(q => q.box)); L.shelves.forEach((bx, i) => { if (!used.has(bx) && kind !== 'tradepost'){ const k = hs(o.seed + ':' + (o.page || 0) + ':' + i); if (k % 5 < 3) dressing(g, bx, (k >>> 3) + (kind === 'armoury' ? 2 : kind === 'forge' ? 3 : 0)); } }); }
  for (const q of P.on) if (q.where !== 'stand') ware(q.it, q.box);
  // the keeper behind the counter (their weight shifting, a glance away, their small work), then the counter over their
  // waist, their hands at the work on its top, then what stands on it
  bust(g, o.keeperSpec, o.keeperId, OX + K.x + Pz.dx, OY + K.y + Pz.dy, 1, {frame: false, expr: said ? said.mood : (o.keeperExpr || 'neutral'), talk: o.talk || (said && said.talk), dir: Pz.dir});
  g.drawImage(front, x, y); keeperWork(g, Pz, o.keeperSpec, K.x + 16 + Pz.dx, L.counterY, t);
  for (const q of P.on) if (q.where === 'stand') ware(q.it, q.box, true);
  const W = shopLights(g, kind, w, H, L, LT, t, o.seed);
  if (W) lantern(g, W.x + Math.round(W.w/2), W.y + W.h + 12, t, LT, o.seed + 'ln', 4);
  candleIO(g, Math.round(w*.5), L.counterY, t, o.seed + 'cd', 6);
  dusk(g, w, H, LT); for (const [lx, ly, lr, lc] of shopLamps(kind, w, L)) lampGlow(g, lx, ly, lr, LT, t, o.seed + lx, lc, kind === 'forge' && lr > 60 ? 1.6 : 1);
  if (said) bubble(g, K.x + 30 + Pz.dx, K.y + 10, Math.min(150, Math.round(w*.5)), said.txt, said.a, K.x + 22 + Pz.dx, K.y + 14, w);
  if (P.pages > 1) brassPager(g, w, H, P.page, P.pages);
  g.restore(); ioAt(0, 0); OX = 0; OY = 0; ironRim(g, x, y, w, H);
  // what can be tapped: each ware a thumb's tap round it (grown into the room between the slots, view/tapslop.js)
  const TW = Math.max(26, Math.min(pitch, 34)), TH = 30;
  for (const q of P.on){ const b = q.box; h.hits.push({x: x + b.x + 9 - TW/2, y: y + b.y + 9 - TH/2, w: TW, h: TH, fn: () => { o.onPick(q.it); if (o.sel !== q.it.uid) keeperSay(key, lineFor('pick', kind, q.it.uid, RARE.has(q.it.rar)), 'smile'); }, tip: {item: q.it}}); }
  h.hits.push({x: x + K.x, y: y + K.y, w: K.w, h: L.counterY - K.y, fn: () => { keeperSay(key, lineFor('keeper', kind, o.seed), 'neutral'); o.onKeeper && o.onKeeper(); }, tip: 'shopScene'});
  if (P.pages > 1){ const AT = Math.max(26, h.thumb ? h.thumb(0) : 26); h.hits.push({x: x + w - 40, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.min(P.pages - 1, P.page + 1))}); h.hits.push({x: x + w - 80, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.max(0, P.page - 1))}); }
  if (kind === 'market' && hs(o.seed + 'haspet') % 4 !== 0){ const sx = K.x + 42 + hs(o.seed + 'sk') % 10 + 4; h.hits.push({x: x + sx, y: y + L.counterY - 38, w: 30, h: 14, fn: () => keeperSay(key, 'That\'s Moss. She runs the place, really.', 'smile'), tip: 'shopPet'}); }      /* (a thumb's tap whatever fills the shelves over her, 429: 39 px of 40 between two wares) */
  h.hits.push({x, y, w, h: H, tip: 'shopScene'});
  return {H, P}; }
/* ------------------------------------------------------------------ the tavern, the inn, the longhouse */
/* o {kind (tavern, inn, longhouse), seed, recruits: [{key, name, cls}], sel, page, layers(p), onPick(p), onPage(p), deal
   ({n, what}: a count that goes up with each one hired), keeperSpec, keeperId, onKeeper()}: the room (view/taverns.js)
   with its keeper behind the bar, the desk or the mead table, never still, and the recruits at their tables, each
   breathing, glancing round and lifting their mug on their own beat; the one picked in a warm light */
export function tavernScene(h, g, x, y, w, o){ liveDraw(); const RC = o.recruits || [], L = tavernLayout(w, RC.length), H = L.H, t = performance.now()/1000, pages = Math.max(1, Math.ceil(RC.length/L.per)), p = Math.min(o.page || 0, pages - 1);
  const kind = TAVERN_KINDS.includes(o.kind) ? o.kind : 'tavern', seed = String(o.seed || 'tavern'), LT = roomLight(h.guild), key = 'tav:' + seed, Pn = tavernPlan(kind, w), K = Pn.keeper;
  const room = baked('tav:' + kind + ':' + w + ':' + seed, w, H, q => { const a = IO.x, b = IO.y; ioAt(0, 0); try { tavernRoom(q, kind, w, H, seed); } finally { ioAt(a, b); } });
  const front = baked('tavf:' + kind + ':' + w + ':' + seed, w, H, q => { const a = IO.x, b = IO.y; ioAt(0, 0); try { tavernFront(q, kind, w, H, seed); } finally { ioAt(a, b); } });
  const spec = o.keeperSpec || stallSpec(seed + ':bar'), kid = o.keeperId || seed + ':bar';
  firstSight(key, greetFor(LT, seed));
  if (o.deal && o.deal.n !== DEALT.get(key)){ if (DEALT.has(key)) keeperSay(key, lineFor(o.deal.what || 'buy', kind, seed + o.deal.n)); DEALT.set(key, o.deal.n); }
  const said = keeperSaid(key), Pz = keeperPose(kid, t, said && said.talk, kind === 'inn' ? ['write', 'count'] : kind === 'longhouse' ? ['tend', 'polish'] : ['polish', 'count']);
  g.save(); clipScene(g, x, y, w, H); g.drawImage(room, x, y); ioAt(x, y); OX = x; OY = y;
  if (Pn.win) windowGlass(g, Pn.win.x, Pn.win.y, Pn.win.w, Pn.win.h, LT, t, seed, [2, 2]);
  if (Pn.hearth.trench){ fireLive(g, Pn.hearth.x + 4, BACK_Y - 4, Pn.hearth.w - 8, t, seed, 10); smokeLive(g, Pn.hearth.x + Math.round(Pn.hearth.w/2), BACK_Y - 18, t, seed); }
  else fireLive(g, Pn.hearth.x + 10, BACK_Y - 1, Pn.hearth.w - 20, t, seed);
  // the keeper behind their bar, desk or table, their hands at their work on it, and what stands on it
  bust(g, spec, kid, OX + K.x + Pz.dx, OY + K.y + Pz.dy, 1, {frame: false, expr: said ? said.mood : 'neutral', talk: said && said.talk, dir: Pz.dir});
  g.drawImage(front, x, y); keeperWork(g, Pz, spec, K.x + 16 + Pz.dx, Pn.top, t); onBar(g, kind, Pn, t, seed);
  // the one standing about and the house's animal by the fire
  { const pa = patronOf(kind, w, seed), life = recruitLife(0, seed + 'pat', t); spr(g, pa.who, OX + pa.x, OY + pa.y + life.dy, (pa.face < 0) !== life.glance, 1);
    if (pa.mug){ const mx = pa.x + (pa.face < 0 ? -7 : 4), my = pa.y - 15 - Math.round(life.sip*9); chIO(g, '#a8a0a0', mx, my, 5, 5, 1); R2(g, '#f0e6c0', mx, my - 1, 5, 1); } }
  { const pet = petSpot(kind, w); if (pet.n === 'a_cat') cat(g, pet.x, pet.y, t, seed); else hound(g, pet.x, pet.y, t, seed); }
  const sat = RC.slice(p*L.per, (p + 1)*L.per);
  L.seats.forEach((s, i) => { const r = sat[i], on = r && o.sel === r.key;
    // the bench behind, the one sat there (their breath, a glance, their mug), the table over their legs
    shadeIO(g, s.cx - 22, s.ty - 7, 46, 2); chIO(g, DARKWOOD[1], s.cx - 24, s.ty - 10, 48, 3, 1); R2(g, DARKWOOD[0], s.cx - 23, s.ty - 10, 46, 1);
    const life = r ? recruitLife(i, r.key, t) : null;
    if (r){ if (on) glowIO(g, s.cx, s.ty - 12, 30, 'rgba(242,197,94,.32)');
      const lay = o.layers(r), flip = (i % 2 === 1) !== life.glance; for (const n of lay) if (META[n]) spr(g, n, OX + s.cx, OY + s.ty + 14 + life.dy, flip, 1);
      if (on){ const by = s.ty - 30 + Math.round(Math.sin(t*3)*1.5); for (let k = 0; k < 5; k++) R2(g, '#5a3e16', s.cx - 4 + k, by - 1 + k, 9 - 2*k, 1); for (let k = 0; k < 4; k++) R2(g, k ? '#f2c55e' : '#fff0b0', s.cx - 3 + k, by - 1 + k, 7 - 2*k, 1); } }      /* a brass pointer over the one picked */
    shadeIO(g, s.cx - 26, s.ty + 18, 56, 4); chIO(g, WOOD[1], s.cx - 28, s.ty, 56, 4, 1); R2(g, WOOD[0], s.cx - 27, s.ty, 54, 1); R2(g, WOOD[2], s.cx - 26, s.ty + 4, 52, 3); chIO(g, WOOD[3], s.cx - 24, s.ty + 7, 3, 12, 0); chIO(g, WOOD[3], s.cx + 21, s.ty + 7, 3, 12, 0);
    if (r){ const side = i % 2 ? -1 : 1, mx = s.cx + (side < 0 ? -12 : 8), lift = life.sip; if (lift > .05){ const hx = s.cx + side*6, hy = s.ty - 6 - Math.round(lift*10); chIO(g, '#a8a0a0', hx - 2, hy, 5, 5, 1); R2(g, '#f0e6c0', hx - 2, hy - 1, 5, 1); }
      else { chIO(g, '#a8a0a0', mx, s.ty - 5, 5, 5, 1); R2(g, '#f0e6c0', mx, s.ty - 6, 5, 1); R2(g, '#7e7682', mx + 5, s.ty - 4, 1, 3); } }
    else { chIO(g, '#7e7682', s.cx - 3, s.ty - 3, 6, 3, 1); }
    if (i === 1 || L.seats.length === 1) candleIO(g, s.cx + (r ? -2 : 6), s.ty, t, seed + 'tc' + i, 5); });
  // the light: the day through the window, then the dark, the fire's glow and the lanterns'
  if (Pn.win) shaft(g, Pn.win.x, Pn.win.x + Pn.win.w, Pn.win.y + Pn.win.h, H - 4, LT, t);
  const lamps = kind === 'longhouse' ? [] : [Math.round(w*(kind === 'inn' ? .44 : .66))]; for (const lx of lamps) lantern(g, lx, 14, t, LT, seed + 'lan' + lx, 8);
  dusk(g, w, H, LT);
  lampGlow(g, Pn.hearth.x + Pn.hearth.w/2, BACK_Y - 8, Pn.hearth.trench ? 90 : 70, LT, t, seed + 'fire', '255,150,70', 1.7);
  for (const lx of lamps) lampGlow(g, lx, 19, 34, LT, t, seed + 'lan' + lx);
  L.seats.forEach((s, i) => { if (i === 1 || L.seats.length === 1) lampGlow(g, s.cx, s.ty - 8, 20, LT, t, seed + 'tc' + i, '255,214,140', .8); });
  if (said) bubble(g, K.x + 30 + Pz.dx, K.y + 8, Math.min(150, Math.round(w*.5)), said.txt, said.a, K.x + 22 + Pz.dx, K.y + 12, w);
  if (pages > 1) brassPager(g, w, H, p, pages);
  g.restore(); ioAt(0, 0); OX = 0; OY = 0; ironRim(g, x, y, w, H);
  L.seats.forEach((s, i) => { const r = sat[i]; if (r) h.hits.push({x: x + s.cx - 18, y: y + s.ty - 46, w: 36, h: 66, fn: () => { if (o.sel !== r.key) keeperSay(key, lineFor('pick', kind, r.key), 'smile'); o.onPick(r); }, tip: 'tavernScene'}); });
  h.hits.push({x: x + K.x, y: y + K.y, w: K.w, h: Pn.top - K.y, fn: () => { keeperSay(key, lineFor('keeper', kind, seed + Math.floor(t/7)), 'neutral'); o.onKeeper && o.onKeeper(); }, tip: 'tavernKeeper'});
  { const pet = petSpot(kind, w); h.hits.push({x: x + pet.x - 8, y: y + pet.y - 16, w: 30, h: 20, fn: () => keeperSay(key, lineFor('pet', kind, seed + Math.floor(t/5)), 'smile'), tip: 'tavernHound'}); }
  if (pages > 1){ const AT = Math.max(26, h.thumb ? h.thumb(0) : 26); h.hits.push({x: x + w - 40, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.min(pages - 1, p + 1)), off: p >= pages - 1}); h.hits.push({x: x + w - 80, y: y + H - AT, w: 36, h: AT, fn: () => o.onPage(Math.max(0, p - 1)), off: p <= 0}); }
  h.hits.push({x, y, w, h: H, tip: 'tavernScene'});
  return {H, pages, page: p}; }
/* what stands on the bar: a mug or two and a candle; the inn's ledger and bell; the longhouse's drinking horns */
function onBar(g, kind, P, t, seed){ const y = P.top, x1 = P.bar[1];
  if (kind === 'inn'){ chIO(g, '#efe6d0', x1 - 24, y - 3, 16, 3, 1); R2(g, '#c8bea8', x1 - 16, y - 3, 1, 3); R2(g, '#7a2a2a', x1 - 25, y - 1, 18, 1); chIO(g, '#c08a2c', x1 - 6, y - 4, 5, 4, 1); R2(g, '#f2c55e', x1 - 5, y - 4, 2, 1); R2(g, '#5a4a3a', x1 - 4, y - 6, 1, 2); return; }
  if (kind === 'longhouse'){ for (let i = 0; i < 2; i++){ const hx = x1 - 22 + i*10; R2(g, '#d8ccb0', hx, y - 3, 6, 2); R2(g, '#d8ccb0', hx + 5, y - 6, 2, 3); R2(g, '#8a6a3a', hx - 1, y - 3, 1, 2); } candleIO(g, 40, y, t, seed + 'bc', 5); return; }
  chIO(g, '#a8a0a0', x1 - 20, y - 6, 6, 6, 1); R2(g, '#f0e6c0', x1 - 20, y - 7, 6, 1); R2(g, '#7e7682', x1 - 14, y - 5, 1, 3); candleIO(g, x1 - 8, y, t, seed + 'bc', 5); }

/* ------------------------------------------------------------------ the notice board */
function boardBack(g, w, H){ // the frame, then the cork in its tones
  rect(g, '#7a5a36', 6, 6, w - 12, H - 12); for (let j = 6; j < H - 6; j += 2) for (let i = 6; i < w - 6; i += 2){ const v = hs('cork' + ((i/2)|0) + ':' + ((j/2)|0)) % 9; if (v < 2) rect(g, '#8e6a42', i, j, 2, 2); else if (v < 4) rect(g, '#6a4c2c', i, j, 2, 2); else if (v === 4) rect(g, '#9c7a4c', i, j, 1, 1); }
  rect(g, 'rgba(255,236,200,.08)', 6, 6, Math.round((w - 12)*.5), Math.round((H - 12)*.5));
  plank(g, 0, 0, w, 6, WOOD); plank(g, 0, H - 6, w, 6, DARKWOOD); rect(g, WOOD[1], 0, 0, 6, H); rect(g, WOOD[0], 0, 0, 1, H); rect(g, DARKWOOD[1], w - 6, 0, 6, H); rect(g, DARKWOOD[3], w - 1, 0, 1, H);
  rect(g, 'rgba(20,16,34,.3)', 6, 6, w - 12, 2); rect(g, 'rgba(20,16,34,.3)', 6, 6, 2, H - 12);                   // the frame's shadow on the cork
  for (const [cx, cy] of [[3, 3], [w - 4, 3], [3, H - 4], [w - 4, H - 4]]){ rect(g, '#c8c0b0', cx - 1, cy - 1, 2, 2); } }
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
const SEAL = {red: ['#e8604c', '#b8302a', '#7a1a1a'], gold: ['#fff2b0', '#e2a83a', '#8a5a18'], blue: ['#8ab0e8', '#3a5aa8', '#22305a'], green: ['#9ad08a', '#3a7a3a', '#1e3e1e']};
function note(g, b, sel){ const n = b.n, hh = hs(n.id), paper = n.paper || ((hh % 3) ? ['#f2e8cc', '#e0d2ae', '#b8a882'] : ['#ece4d4', '#d8ccb4', '#aa9e86']);
  rect(g, SH, b.x + 2, b.y + 2, b.w, b.h);                                                  // its shadow on the cork
  rect(g, paper[1], b.x, b.y, b.w, b.h); rect(g, paper[0], b.x, b.y, b.w - 1, 1); rect(g, paper[0], b.x, b.y, 1, b.h - 1); rect(g, paper[2], b.x, b.y + b.h - 1, b.w, 1); rect(g, paper[2], b.x + b.w - 1, b.y, 1, b.h);
  if (hh % 4 === 0) rect(g, paper[2], b.x + b.w - 5, b.y + b.h - 5, 4, 4);                 // a dog-eared corner
  // the hand: a heading and lines of writing, each its own length
  rect(g, '#5a4a3a', b.x + 5, b.y + 8, Math.min(b.w - 12, 18 + (hh % 12)), 2);
  for (let i = 0; i < 3; i++){ const lw = b.w - 12 - ((hh >>> (i*3)) % 14); if (b.y + 15 + i*5 < b.y + b.h - 4) rect(g, '#8a7a66', b.x + 5, b.y + 15 + i*5, Math.max(8, lw), 1); }
  // the grade's stamp: an inked ring with its numeral, bottom right
  if (n.grade){ const sx = b.x + b.w - 14, sy = b.y + b.h - 13; g.strokeStyle = 'rgba(122,30,20,.85)'; g.lineWidth = 1; g.strokeRect(OX + sx + .5, OY + sy + .5, 11, 9); TX(g, ROMAN[n.grade] || String(n.grade), sx + 6, sy + 1, '#7a1e14', 'center'); }      /* (412: the stamp's ink a deeper red of the same hue, its numeral 6.5 to 1 on the paper, was #9a2a1e at under 4.5 in the board's light) */
  else if (n.mark) TX(g, n.mark, b.x + b.w - 7, b.y + b.h - 12, '#5a4a3a', 'center');
  // what holds it up: a wax seal at the top, or a pin
  const S = SEAL[n.seal]; if (S){ const cx = b.x + Math.round(b.w/2), cy = b.y + 2; rect(g, S[2], cx - 3, cy - 2, 7, 6); rect(g, S[1], cx - 3, cy - 3, 6, 6); rect(g, S[0], cx - 2, cy - 2, 2, 2); rect(g, S[2], cx + 1, cy + 3, 2, 3); }
  else { const px = b.x + Math.round(b.w/2), py = b.y + 1; rect(g, '#7a1a1a', px, py, 3, 3); rect(g, '#e85a4a', px, py, 2, 2); rect(g, SH, px + 2, py + 3, 2, 1); }
  if (sel){ g.strokeStyle = '#f2c55e'; g.lineWidth = 1; g.strokeRect(OX + b.x - 1.5, OY + b.y - 1.5, b.w + 3, b.h + 3); } }
/* the board scene: o {notes, sel, page, onPick(n), onPage(p), empty (words when nothing is pinned)} */
export function boardScene(h, g, x, y, w, o){ liveDraw(); const N = o.notes || [], L0 = boardLayout(w, []), pages = Math.max(1, Math.ceil(N.length/Math.max(1, L0.per || boardLayout(w, [{id: 'a'}]).per))), per = boardLayout(w, N).per;
  const p = Math.min(o.page || 0, Math.max(0, Math.ceil(N.length/per) - 1)), L = boardLayout(w, N.slice(p*per)), H = L.H, np = Math.max(1, Math.ceil(N.length/per));
  g.save(); clipScene(g, x, y, w, H);      /* (its corners cut and an iron rim, as every place's scene: the shops' polish) */
  g.drawImage(at0(() => baked('board:' + w, w, H, q => boardBack(q, w, H))), x, y); OX = x; OY = y; ioAt(x, y);
  for (const b of L.boxes) note(g, b, o.sel === b.n.id);
  if (!N.length && o.empty){ rect(g, 'rgba(20,16,34,.4)', 12, H/2 - 8, w - 24, 16); TX(g, o.empty, w/2, H/2 - 4, '#e8e2f2', 'center'); }
  if (np > 1){ rect(g, '#3a2c1e', w - 44, H - 13, 36, 11); TX(g, `${p + 1} / ${np}  >`, w - 26, H - 12, '#f2c55e', 'center'); }
  { const LT = roomLight(h.guild); dusk(g, w, H, LT); if (LT.lamps) lampGlow(g, Math.round(w/2), 6, Math.round(w*.45), LT, performance.now()/1000, 'board', '255,206,130', 1.2); }
  g.restore(); ioAt(0, 0); OX = 0; OY = 0; ironRim(g, x, y, w, H);
  for (const b of L.boxes) h.hits.push({x: x + b.x - 2, y: y + b.y - 3, w: b.w + 4, h: b.h + 5, fn: () => o.onPick(b.n), tip: b.n.tip || 'boardScene'});
  if (np > 1) h.hits.push({x: x + w - 46, y: y + H - 15, w: 40, h: 15, fn: () => o.onPage((p + 1) % np)});
  h.hits.push({x, y, w, h: H, tip: 'boardScene'});
  void pages; return {H, pages: np, page: p}; }

/* a keeper for a shop nobody staffs (the view's own, by the place and the counter) */
export function stallSpec(seed){ const hh = hs(seed), names = ['Alda Venn', 'Harl Coop', 'Mott Brindle', 'Sela Wick', 'Duff Arrow', 'Nell Marrow'];
  return folkSpec({id: 'kp_' + seed, name: names[hh % names.length], role: 'trader'}); }
export { specOf, lookOf };
