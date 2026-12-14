/* The scenes' layouts (iq-m5-185, places as scenes): where the wares, the seats and the notices go, as pure functions of
   the scene's width, so the policing checks them in Node (view/placescene.js draws them). */
const hs = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
export const SCENE_H = {shop: 150, tavern: 128, board: 124, counter: 128};      /* (taller rooms, the shops' polish of 14 Dec: the keeper stands clear below the shelves, the window has its wall) */
/* where the wares go: the rack (weapons and off-hand pieces), two shelves, and stands on the counter for the pick on show.
   Returns {rack, shelves, stands, keeper, counterY} with slot boxes relative to the scene's top-left */
export function shopLayout(w, pitch = 24){ /* (pitch: the shelves' slots apart; the shop passes a thumb's tap, iq-m5-215) */ const H = SCENE_H.shop, cy = H - 40, rack = [], shelves = [], stands = [];
  const rx0 = 8, rw = 30; for (let i = 0; i < 2; i++) rack.push({x: rx0 + 7, y: 16 + i*38, w: 18, h: 18});
  const sx0 = rx0 + rw + 12, sx1 = w - (w >= 260 ? 48 : 12),      /* (the window's wall at the right, view/shoprooms.js) */ n = Math.max(2, Math.floor((sx1 - sx0)/Math.max(24, pitch)));
  for (const sy of [22, 58]) for (let i = 0; i < n; i++) shelves.push({x: sx0 + 3 + i*Math.floor((sx1 - sx0)/n) + Math.floor((Math.floor((sx1 - sx0)/n) - 18)/2), y: sy, w: 18, h: 18});
  const kx = Math.round(w*.18) + 20; for (let i = 0; i < 2; i++) stands.push({x: w - 30 - i*30, y: cy - 22, w: 18, h: 18});
  return {H, rack, shelves, stands, keeper: {x: kx, y: cy - 34, w: 32, h: 36}, counterY: cy, sx0, sx1}; }
const isRack = it => it && (it.slot === 'weapon' || it.slot === 'offhand');
/* place the wares: the pick on show on the stands, weapons on the rack, the rest on the shelves; by page (the bay) */
export function placeWares(L, items, shows, page){ const showSet = new Set((shows || []).map(q => q.uid)), on = [], st = (shows || []).slice(0, L.stands.length);
  st.forEach((it, i) => on.push({it, box: L.stands[i], where: 'stand'}));
  const rest = items.filter(q => !showSet.has(q.uid) || st.indexOf(q) < 0 && !st.some(z => z.uid === q.uid)), rk = rest.filter(isRack), sh = rest.filter(q => !isRack(q));
  const per = L.shelves.length + L.rack.length, pages = Math.max(1, Math.ceil(rest.length/per)), p = Math.min(page || 0, pages - 1);
  // a bay: up to the rack's two weapons first, the shelves for the rest (weapons spill onto shelves when the rack is full)
  const order = rk.concat(sh), chunk = order.slice(p*per, (p + 1)*per), cr = chunk.filter(isRack).slice(0, L.rack.length), cs = chunk.filter(q => cr.indexOf(q) < 0);
  cr.forEach((it, i) => on.push({it, box: L.rack[i], where: 'rack'})); cs.forEach((it, i) => on.push({it, box: L.shelves[i], where: 'shelf'}));
  return {on, pages, page: p}; }
/* the tables and who sits where: up to three a bay, each at a table with a mug */
export function tavernLayout(w, n){ const H = SCENE_H.tavern, per = Math.max(1, Math.min(3, Math.floor((w - 20)/76))), seats = [], cols = Math.min(per, Math.max(1, n));
  const span = (w - 20)/cols; for (let i = 0; i < cols; i++){ const cx = Math.round(10 + span*(i + .5)); seats.push({x: cx - 16, y: 30, w: 32, h: 70, cx, ty: 82}); }
  return {H, per, seats}; }
/* notices on the cork: a grid by width with each note nudged by its id, never overlapping, never past the frame.
   notes: [{id, grade (number or null), seal ('red', 'gold', 'blue', null), big}] → boxes */
export function boardLayout(w, notes){ const H = SCENE_H.board, x0 = 12, y0 = 12, x1 = w - 12, y1 = H - 12, cols = Math.max(2, Math.min(4, Math.floor((x1 - x0)/62))), cw = Math.floor((x1 - x0)/cols), rows = 2, rh = Math.floor((y1 - y0)/rows);
  const per = cols*rows, boxes = []; notes.slice(0, per).forEach((n, i) => { const c = i % cols, r = (i/cols) | 0, hh = hs(n.id), nw = Math.min(cw - 8, 44 + (hh % 10)), nh = Math.min(rh - 8, 36 + ((hh >>> 5) % 8));
    const jx = (hh >>> 9) % Math.max(1, cw - nw - 4), jy = (hh >>> 13) % Math.max(1, rh - nh - 4); boxes.push({n, x: x0 + c*cw + 2 + jx, y: y0 + r*rh + 2 + jy, w: nw, h: nh}); });
  return {H, per, boxes}; }

/* every other counter (iq-m5-208, the user's answer of 11 Nov: the temple, the shrine, the apothecary, the stables, the
   smithy, the jeweller, the library): the keeper behind the counter at the left, and what the place offers set out to
   the right of them, each in its own spot with its label under it on the counter's face; a stall each at the stables.
   widths: each offer's least width (its label's, or the icon's); returns {H, cy, keeper, pages: [[{i, x, y, w, h}]]} */
export const COUNTER_KINDS = ['temple', 'shrine', 'apothecary', 'stables', 'smithy', 'jeweller', 'library'];
export function counterLayout(kind, w, widths){ const H = SCENE_H.counter, cy = H - 38, keeper = {x: 14, y: cy - 34, w: 32, h: 36}, x0 = 58, x1 = kind === 'stables' ? w - 8 : w - 40, pages = [];      // (the counter's own dressing at its right end: the votive stand, the mortar, the lamp)
  const n = (widths || []).length;
  if (kind === 'stables'){ const sw = 60, per = Math.max(1, Math.floor((x1 - x0)/sw));
    for (let i = 0; i < n; i++){ const p = (i/per) | 0, k = i % per; (pages[p] || (pages[p] = [])).push({i, x: x0 + k*sw + 4, y: cy - 46, w: sw - 8, h: 46}); } }
  else { let row = [], cx = x0; for (let i = 0; i < n; i++){ const ww = Math.min(x1 - x0, Math.max(36, widths[i]));      /* (36: a thumb's tap with its hit, iq-m5-215) */
      if (row.length && cx + ww > x1){ pages.push(row); row = []; cx = x0; } row.push({i, x: cx, y: cy - 20, w: ww, h: 20}); cx += ww + 6; }
    if (row.length) pages.push(row); }
  if (!pages.length) pages.push([]);
  return {H, cy, keeper, pages, x0, x1}; }
/* the stalls the stables have room for at this width (the dressing fills the ones with nothing for sale) */
export const stallCount = w => Math.max(1, Math.floor((w - 8 - 58)/60));
