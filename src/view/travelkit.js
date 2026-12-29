/* Packs and bedrolls on the road (iq-m5-209; the user's answer (11) of 11 Nov: "draw packs and bedrolls on the Company's
   heroes while they travel: on the road, on the realm map's walkers and in road scenes. They come off in towns, the hall
   and dungeons"). View only: whether a hero is travelling is read from what is drawn, never from the sim.

   Where they are worn: a road scene of the Company's own (main.js sceneView marks the scene's run, markTravel; a place's
   own scene, a squad's or a lent hero's scene beyond the dungeon and the camp by the road are never marked) and the realm
   map's Company file and its lone travellers rejoining it (view/realmart.js person, opt.kit). Nowhere else: a contract's
   dungeon, a town, the Guild Quarter, the forward camp and the camp by the road leave the kit set down.

   What is worn, by calling (KIT_OF), four kinds, each with a bedroll:
     roll    the knight and the paladin: a thick blanket roll strapped across the shoulders over a leather satchel
     long    the ranger: a long canvas pack down the far side, clear of the bow and quiver, the roll strapped under it
     satchel the mage, the warlock and the cleric: a scroll case slung across the back, a satchel at the far hip on a
             strap across the body, a small roll across the shoulders
     ruck    the berserker, the rogue, the bard (and anyone else): a canvas rucksack with a leather flap, the roll on top
   Drawn on the rig in canvas like the epic kit (view/epickit.js) and the held lights (view/heldlight.js), in its own
   hue-shifted ramps (leather, canvas, wool; the pixel-world-design rules: banded light from the one upper-left light in
   screen space whichever way the hero faces, a lit top edge, a shaded right edge, a coloured outline beneath, no black):
   from the front (the figure faces the eye) the pack is drawn under the figure, a little higher for being behind it, so
   only the roll's ends beside the neck, a scroll case's cap or a long pack's top show, and the straps are drawn over the
   chest; from behind it is drawn whole over the figure, over a path's cape (a pack is worn over the cloak), clear of the
   head and of the weapon hand. The body's bob in the stride is followed (view/rig.js returns body). */

// ramps, light to dark (the last a coloured outline): warm in the light, cool in the shade
const LEATHER = ['#c08a52', '#94643a', '#6a4428', '#432a1e'], CANVAS = ['#d6c9a0', '#ae9f74', '#7f7254', '#4e4636'];
const WOOL = [['#c4785e', '#9a5442', '#6e3a34', '#46262a'], ['#a2aab4', '#78808e', '#555b6c', '#363a4a'], ['#9aa66c', '#727f4c', '#515c3a', '#33392a'], ['#c8b48a', '#9c8662', '#715e48', '#473a30']];
const BRASS = ['#f0d27a', '#b8913e', '#7a5a2a'], BUCKLE = '#d0d4da';
export const TK = {on: true};      // false: no kit drawn anywhere (before and after shots)
export const KIT_OF = {knight: 'roll', paladin: 'roll', ranger: 'long', mage: 'satchel', warlock: 'satchel', cleric: 'satchel', berserker: 'ruck', rogue: 'ruck', bard: 'ruck'};
export const KITS = ['roll', 'long', 'satchel', 'ruck'];
export const kitOf = cls => KIT_OF[cls] || 'ruck';
/* the realm map's walkers: the kind they wear, null with the kit turned off (TK.on, for before and after shots) */
export const mapKitOf = cls => TK.on ? kitOf(cls) : null;
const hashId = id => { const s = String(id == null ? '' : id); let h = 7; for (let i = 0; i < s.length; i++) h = (h*31 + s.charCodeAt(i)) >>> 0; return h; };
export const woolOf = id => WOOL[hashId(id) % WOOL.length];

/* which runs are the Company's own road (set by main.js each frame a road scene is shown; a WeakMap, nothing on the run) */
const TRAVEL = new WeakMap();
export function markTravel(run, on){ if (run) TRAVEL.set(run, !!on); }
/* the heroes wearing the kit in what is drawn (a scene's frame is made from its run by Object.create, main.js sceneFrame):
   the run's own heroes when it is the Company's road, else null */
export function travellers(run){ for (let r = run, k = 0; r && k < 3; r = Object.getPrototypeOf(r), k++) if (TRAVEL.has(r)) return TRAVEL.get(r) ? r.heroes : null; return null; }
/* the policing's eyes: what was drawn, by place and kind (tools/police/packs209.mjs) */
export const PACK_LOG = {drawn: 0, kinds: {}, views: {}, ms: 0, at: null};      // (at: where the last was drawn, the world canvas's x, y and width, for the shots' crop)
const STATE = new WeakMap();      // each hero's last view and body offset, for the part drawn before the figure
export function noteView(e, RG){ if (!e || !RG) return; let s = STATE.get(e); if (!s){ s = {}; STATE.set(e, s); } s.view = RG.view; s.bx = RG.body ? RG.body[0] : 0; s.by = RG.body ? RG.body[1] : 0; s.ox = RG.x; s.oy = RG.y; }
export function wearsKit(e, H, run){ return !!(H && e && !e.downed && !e.asleep && !e.art && !e.hidden && e.cls && H.includes(e) && !(run && run.epicKit && (run.epicKit.rope || run.epicKit.fur))); }      /* (H: travellers(run); an epic's own pack, view/epickit.js, is not doubled) */

/* a painter in figure pixels: dx forward along the facing (fc), dy up from the body's origin; light by screen columns */
function painter(g, x0, y0, fc, s){
  const R = (sx, sy, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x0 + sx*s), Math.round(y0 + sy*s), Math.max(1, Math.round(w*s)), Math.max(1, Math.round(h*s))); };
  const L = (dx, w) => fc > 0 ? dx : -dx - w + 1;      // the screen column (from the origin) of a span's left end
  const P = {
    px: (dx, dy, c, w = 1, h = 1) => R(L(dx, w), dy, w, h, c),
    /* a box seen face on: lit top, the left in the light, the right third in shade, a coloured outline on the right and beneath */
    box(dx, dy, w, h, C){ const x = L(dx, w); R(x, dy, w, h, C[1]); R(x + Math.ceil(w*.66), dy + 1, w - Math.ceil(w*.66), h - 1, C[2]); R(x, dy, w - 1, 1, C[0]); R(x, dy + 1, 1, h - 2, C[2]); R(x + w - 1, dy, 1, h, C[3]); R(x, dy + h - 1, w, 1, C[3]); },
    /* a horizontal roll h rows thick: banded top to bottom, rounded ends, the lit end's spiral on the screen's left */
    roll(dx, dy, w, h, C, straps){ const x = L(dx, w); for (let r = 0; r < h; r++){ const c = C[Math.min(3, Math.round(r*3/(h - 1)))], cut = r === 0 || r === h - 1 ? 1 : 0; R(x + cut, dy + r, w - cut*2, 1, c); }
      if (h >= 3){ R(x, dy + 1, 1, h - 2, C[0]); R(x + 1, dy + Math.floor(h/2), 1, 1, C[2]); R(x + w - 1, dy + 1, 1, h - 2, C[3]); }
      for (const f of straps || []){ const sx = x + Math.round((w - 1)*f); R(sx, dy, 1, h, LEATHER[2]); R(sx, dy, 1, 1, LEATHER[1]); } },
    /* a strap or a case slung slantwise: from (ax, ay) to (bx, by) in figure pixels, w wide, lit on its upper edge */
    sling(ax, ay, bx, by, C, w = 1){ const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); for (let k = 0; k <= n; k++){ const dx = Math.round(ax + (bx - ax)*k/n), dy = Math.round(ay + (by - ay)*k/n);
      if (w > 1){ const x = L(dx, 2); R(x, dy, 1, 1, C[0]); R(x + 1, dy, 1, 1, C[2]); R(x, dy + 1, 2, 1, C[3]); } else P.px(dx, dy, C[2]); } }
  };
  return P;
}

/* the kit's shapes by kind for a view; under: drawn before the figure (from the front: only what shows past the body is
   drawn, the roll's ends past the shoulders, a pack's top, a case's cap, a satchel at the hip) */
const CASE = ['#b0664a', '#84483a', '#5a3028', '#3a1e1c'];      // a scroll case's dark red leather
function shapes(P, kind, wool, view, under){
  if (kind === 'roll'){
    if (under){ P.roll(-6, -19, 15, 4, wool, [.15, .85]); return; }
    P.box(-2, -14, 7, 6, LEATHER); P.px(0, -14, LEATHER[3], 3, 1); P.px(1, -12, BUCKLE); P.px(1, -13, LEATHER[3]);
    P.roll(-4, -18, 11, 4, wool, [.2, .8]); return; }
  if (kind === 'ruck'){
    if (under){ P.box(-1, -20, 5, 2, LEATHER); P.roll(-5, -19, 13, 3, wool, [.2, .8]); return; }
    P.box(-2, -15, 7, 8, CANVAS); P.box(-2, -15, 7, 3, LEATHER); P.px(1, -12, BUCKLE); P.px(-2, -11, CANVAS[2], 1, 3);
    P.roll(-3, -18, 9, 3, wool, [.25, .75]); return; }
  if (kind === 'long'){
    if (under){ P.box(-6, -21, 5, 12, CANVAS); P.px(-6, -21, LEATHER[1], 4, 1); P.roll(-7, -10, 8, 3, wool, [.3]); return; }
    P.box(-5, -18, 5, 11, CANVAS); P.px(-5, -18, LEATHER[1], 4, 1); P.px(-3, -15, LEATHER[2], 1, 6); P.px(-3, -13, BUCKLE);
    P.roll(-6, -8, 8, 3, wool, [.3]); return; }
  // satchel: the small roll across the shoulders, the scroll case slung over it, the satchel at the far hip
  if (under){ P.roll(-6, -19, 15, 3, wool, [.5]); P.sling(-1, -12, 6, -21, CASE, 2); P.px(6, -22, BRASS[0], 2, 1); P.px(6, -21, BRASS[1], 2, 1); P.box(-7, -11, 4, 5, LEATHER); P.px(-7, -11, LEATHER[0], 3, 1); return; }
  P.roll(-3, -18, 9, 3, wool, [.5]);
  P.sling(-2, -8, 5, -18, CASE, 2); P.px(5, -19, BRASS[0], 2, 1); P.px(5, -18, BRASS[1], 2, 1); P.px(-2, -8, BRASS[1], 2, 1);
  P.box(-6, -11, 4, 5, LEATHER); P.px(-6, -11, LEATHER[0], 3, 1); P.px(-5, -9, BUCKLE);
}
/* from the front, over the chest: two shoulder straps, or one across the body to the hip */
function straps(P, kind){
  if (kind === 'roll' || kind === 'ruck'){ for (const x of [-2, 4]){ P.px(x, -17, LEATHER[1]); P.px(x, -16, LEATHER[2], 1, 4); } P.px(4, -14, BUCKLE); return; }
  P.sling(5, -17, -3, -9, LEATHER);
}

/* each part painted once into a small canvas by kind, roll, part, facing and scale, then laid with one drawImage a frame
   (a hero's kit is 30 to 56 fills; with no document, as in the policing's node checks, it is painted directly) */
const CACHE = new Map(), BOX = {w: 22, h: 22, ox: 11, oy: 24};
function lay(g, x0, y0, fc, sc, key, paint){
  if (typeof document === 'undefined' || !g.drawImage || sc !== Math.round(sc)){ paint(painter(g, x0, y0, fc, sc)); return; }
  let c = CACHE.get(key); if (!c){ c = document.createElement('canvas'); c.width = BOX.w*sc; c.height = BOX.h*sc; paint(painter(c.getContext('2d'), BOX.ox*sc, BOX.oy*sc, fc, sc)); if (CACHE.size > 400) CACHE.clear(); CACHE.set(key, c); }
  g.drawImage(c, x0 - BOX.ox*sc, y0 - BOX.oy*sc); }
/* sat down by the road with no seat there (a scene's own pose, sim/run.js keepPoses): on their own pack, set on the grass with
   its shadow; anyone met on the way has a bundle of their own. The pack is off their back meanwhile */
const SITS = new Set(['sit', 'warmsit', 'eatsit', 'sipsit', 'talksit']);
export const sitsOnPack = e => !!(e && e.pose && !e.seated && !e.art && !e.downed && e.anim && SITS.has(e.anim.work));
export function packSeat(g, e, bx, by, fc, sc){ const w = woolOf(e.name || e.id), k = sc || 1, C = (e.cls ? hashId(e.name || e.id) : hashId(e.id) + 1) % 2 ? CANVAS : LEATHER, x = Math.round(bx), y = Math.round(by);
  g.fillStyle = 'rgba(8,12,14,.34)'; g.beginPath(); g.ellipse(x + 2*k, y, 9*k, 3.2*k, 0, 0, 7); g.fill();
  lay(g, x, y + 3*k, fc, k, 'g' + WOOL.indexOf(w) + (C === CANVAS ? 1 : 0) + (fc > 0 ? 1 : 0) + k, P => { P.roll(-10, -11, 20, 5, w, [.12, .88]); P.box(-9, -8, 18, 6, C); P.px(-9, -8, C[0], 17, 1); P.px(-7, -8, LEATHER[3], 1, 6); P.px(6, -8, LEATHER[3], 1, 6); P.px(6, -5, BUCKLE); P.px(-7, -5, BUCKLE); }); }      /* (three rows down: the small canvas ends two rows over the feet) */
/* drawn before the figure: from the front, the pack behind the body (the last frame's view and bob) */
export function packUnder(g, e, bx, by, fc, sc){
  if (!TK.on || sitsOnPack(e)) return; const s = STATE.get(e); if (s && s.view === 'back') return; const t = performance.now(), kind = kitOf(e.cls), w = woolOf(e.name || e.id), k = sc || 1;
  lay(g, Math.round(bx) + (s ? s.bx : 0), Math.round(by) + (s ? s.by : 0), fc, k, 'u' + kind + WOOL.indexOf(w) + (fc > 0 ? 1 : 0) + k, P => shapes(P, kind, w, 'front', true));
  PACK_LOG.ms += performance.now() - t; }
/* drawn after the figure: from behind the whole kit, from the front its straps */
export function packOver(g, e, bx, by, fc, sc, RG){
  noteView(e, RG); if (!RG || RG.rot || sitsOnPack(e)) return; PACK_LOG.at = [RG.x, RG.y, g.canvas ? g.canvas.width : 0]; if (!TK.on) return; const t = performance.now(), kind = kitOf(e.cls), view = RG.view === 'back' ? 'back' : 'front', w = woolOf(e.name || e.id), k = sc || 1;
  lay(g, Math.round(RG.x + (RG.body ? RG.body[0] : 0)), Math.round(RG.y + (RG.body ? RG.body[1] : 0)), fc, k, (view === 'back' ? 'b' : 's') + kind + WOOL.indexOf(w) + (fc > 0 ? 1 : 0) + k, P => view === 'back' ? shapes(P, kind, w, 'back', false) : straps(P, kind));
  PACK_LOG.drawn++; PACK_LOG.kinds[kind] = (PACK_LOG.kinds[kind] || 0) + 1; PACK_LOG.views[view] = (PACK_LOG.views[view] || 0) + 1; PACK_LOG.ms += performance.now() - t; }

/* the realm map's walkers (view/realmart.js person, opt.kit), at the map's scale (a person nine pixels tall): R is the
   sprite's painter, face r (side), f (towards the eye) or b (away), ax/Y the figure's foot and waist rows; behind: the
   side view's part drawn before the body */
export function mapKit(R, kind, face, ax, Y, behind){
  const W = WOOL[0], C = kind === 'satchel' ? LEATHER : CANVAS;
  if (face === 'r'){ if (!behind) return;
    if (kind === 'long'){ R(ax - 3, Y - 8, 2, 5, C[1]); R(ax - 3, Y - 8, 2, 1, C[0]); R(ax - 4, Y - 4, 2, 1, W[1]); return; }
    R(ax - 3, Y - 7, 2, 3, C[1]); R(ax - 3, Y - 7, 2, 1, C[0]); R(ax - 3, Y - 4, 2, 1, C[2]); R(ax - 4, Y - 8, 3, 1, W[1]); R(ax - 4, Y - 8, 1, 1, W[0]); return; }
  if (face === 'f'){ if (!behind) return; R(ax - 2, Y - 7, 1, 1, W[0]); R(ax + 2, Y - 7, 1, 1, W[2]); return; }
  if (behind) return;
  if (kind === 'long'){ R(ax - 1, Y - 7, 2, 5, C[1]); R(ax - 1, Y - 7, 2, 1, C[0]); return; }
  R(ax - 1, Y - 6, 3, 3, C[1]); R(ax - 1, Y - 6, 3, 1, C[0]); R(ax + 1, Y - 5, 1, 2, C[2]); R(ax - 2, Y - 7, 5, 1, W[1]); R(ax - 2, Y - 7, 1, 1, W[0]); R(ax + 2, Y - 7, 1, 1, W[2]);
}

/* a squad's captain (iq-m5-324a, the user): a crimson sash from the shoulder to the far hip and a plume at the crown, seen
   from the front and from behind, drawn over the figure wherever a hero is drawn (the Quarter, towns, scenes, dungeons);
   whose: the names main.js keeps in globalThis.__IQ_CAPTAINS (sim/muster.js captainsOf). View only */
export const CAP_LOG = globalThis.__IQ_CAPLOG = {n: 0, drawn: 0};      // (the policing's eyes)
const SASH = ['#f08a7a', '#c83c3c', '#8c2228', '#561418'], PLUME = ['#fff4e0', '#e85050', '#a82a30'];
export const isCaptain = e => { const C = globalThis.__IQ_CAPTAINS; return !!(C && e && e.name && !e.downed && !e.asleep && !e.art && !e.hidden && C.has(e.name)); };
export function captainOver(g, e, RG, fc, sc){ CAP_LOG.n++; if (!RG || RG.rot) return; CAP_LOG.drawn++; const view = RG.view === 'back' ? 'back' : 'front', k = sc || 1;
  lay(g, Math.round(RG.x + (RG.body ? RG.body[0] : 0)), Math.round(RG.y + (RG.body ? RG.body[1] : 0)), fc, k, 'cap' + view + (fc > 0 ? 1 : 0) + k, P => {
    if (view === 'back') P.sling(-4, -17, 4, -9, SASH, 2); else { P.sling(4, -17, -3, -9, SASH, 2); P.px(-4, -9, SASH[1], 2, 2); P.px(-4, -9, SASH[0]); }      // the sash, its knot at the hip
    const hx = view === 'back' ? 0 : -1; P.px(hx, -28, PLUME[1], 2, 2); P.px(hx - 1, -30, PLUME[1], 2, 2); P.px(hx - 2, -31, PLUME[2], 2, 1); P.px(hx - 3, -31, PLUME[0]); P.px(hx, -28, PLUME[0]); }); }      // the plume, swept back
