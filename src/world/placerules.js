/* The atlas's placement rules applied (place2, 21 Dec; the user: "once we fix the logic on how things are placed, THEN
   we expand the world and the new assets, otherwise it'll be all over the place", and "All items": the rules hold for
   today's pieces as much as for new art). The placer (src/world/place.js) asks here, for a grid that names its zone
   (G.zone: 'dun', 'town', 'world'), whether a piece may stand at a spot by every rule of every atlas role it is
   (src/world/atlasrules.js pieceRules). No DOM, no random numbers.

   What refuses (the reason the placer gives):
   - 'anchor'   anchor wall: some cell of the footprint has a wall beside it; corner: walls on two sides that meet;
                centre: no cell of it against a wall (in a room wide enough to have a middle)
   - 'clearance' clear: the cells in front of it (by its turn) or all round it are open floor nobody stands on
   - 'away'     away: none of what it must keep from (a doorway, water, a thing of that role) within 2 cells
   - 'doorway'  nothing that stands (not flat) on a room's doorway cell unless the atlas says it belongs there (threshold)
   - 'split'    nothing that stands cuts a room's open floor in two (each part 3 cells or more): the room reads, and is
                walked, as one
   near, adjoin, face, group and zone are preferences the placing routines read (pieces offered in their order), and the
   checks report; they refuse nothing here, because what they name (a gathering point, a supply route) is not on a map. */
import { pieceRules, PIECES, rolesOf } from './atlasrules.js';
import { DIRS, footOf, frontOf, entry, blockOf } from './catalogue.js';

const FLATK = new Set(['decal', 'ground', 'wall']);
const COMPANY = /cookpot|^pot$|spit|fireirons|logbasket|firewood|kettle|hx_hearthstool|bucket|stool|chair|bench|settle|rug/;
/* seats and what a seat faces (as src/world/seats.js SEAT_LIKE and FOCUS read them; kept here so the sim need not load the
   view's seating): a seat faces open floor or what it is sat at, never the side of a lantern, a woodstack or a rack */
export const SEATY = /^(?!bld_).*((?<!work|oil)bench|stool|settle(?!r)|chair|pew|seat|f_log$|f_stump$)/;
export const FOCUSY = /^(f_table|f_desk|f_maptable|longtable|trestleboard|bx_pubtable|bx_servery|barcounter\d|feasttable\d|hightable\d|hx_messboard|f_hearth|f_stove|campfire|f_cookfire|firepit|fountain|fountain_small|fountain_grand|well|f_altar|cookpot|loom|spinwheel|.*table.*|.*desk.*|.*hearth.*|.*fire.*|.*altar.*|.*lectern.*|.*bucket.*|.*spa_.*)$/;      // (a sauna's bench faces its water bucket)
/* a thing that stands (takes a cell to the eye and the foot), as opposed to what lies flat or is walked over */
export const stands = id => { const e = entry(id); return !!e && !FLATK.has(e.k) && e.b !== 'walk'; };
/* what parts a room to the eye: it stands, and is neither growing (grass, a bush, a tree: the ground's own) nor a run built
   to part ground (a fence, a low wall, a hedge, a tilting rail: pens, yards and lists are parted on purpose) */
export const parts = id => { if (!stands(id)) return false; const e = entry(id); return e.g !== 'nature' && e.g !== 'wall' && !/fence|hedge|palisade|tiltrail|ropepost|^wall_|drystone|ashlarwall|basaltwall|flintwall|stonewall/.test(id); };
/* the catalogue pieces that are a term in a zone (a role the atlas names) */
const piecesOf = (term, zone) => { const out = []; for (const [id, Z] of Object.entries(PIECES)) if ((Z[zone] || []).includes(term)) out.push(id); return out; };
const TERM = new Map();
const termIds = (term, zone) => { const k = zone + '|' + term; let s = TERM.get(k); if (!s){ s = new Set(piecesOf(term, zone)); TERM.set(k, s); } return s; };

/* G: the placer's grid; at(x, y) -> index or -1; open(i); used(i) (taken); ownerAt(i) -> the id standing there or null */
export function ruleBreak(G, H, id, x, y, w, h, v, faceDir){
  if (!G.zone) return null; const R = pieceRules(id, G.zone); const st = stands(id);
  const wallAt = (xx, yy) => { const i = H.at(xx, yy); return i < 0 || G.tiles[i] === 0; };
  const touches = (dx, dy) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const nx = xx + dx, ny = yy + dy; if (nx >= x && nx < x + w && ny >= y && ny < y + h) continue; if (wallAt(nx, ny)) return true; } return false; };
  for (const r of G.hardOnly ? [] : R){      // (G.hardOnly, place4: only a seat's front, a doorway and a whole room count)
    if (r.skip) continue;
    if (r.anchor === 'wall' && !(touches(0, -1) || touches(-1, 0) || touches(0, 1) || touches(1, 0))) return 'anchor';
    if (r.anchor === 'corner' && !((touches(0, -1) || touches(0, 1)) && (touches(-1, 0) || touches(1, 0)))) return 'anchor';
    if (r.anchor === 'centre' && H.roomW(x, y) >= w + 2 && (touches(0, -1) || touches(-1, 0) || touches(0, 1) || touches(1, 0))) return 'anchor';
    if (r.clear){ const free = (xx, yy) => { const i = H.at(xx, yy); if (i < 0 || !H.open(i)) return false; if (!H.taken(i)) return true; const o = H.ownerAt(i); return !!o && COMPANY.test(o); };      // (what is used with it may stand in its clearance: a cookpot at the hearth, the fire irons, a log basket)
      const n = r.clear.around | 0; if (n) for (let yy = y - n; yy < y + h + n; yy++) for (let xx = x - n; xx < x + w + n; xx++){ if (xx >= x && xx < x + w && yy >= y && yy < y + h) continue; const i = H.at(xx, yy); if (i < 0 || G.tiles[i] === 0) continue; if (!free(xx, yy)) return 'clearance'; }
      const f = r.clear.front | 0, fd = faceDir != null ? faceDir : frontOf(id, v); if (f && fd != null){ const [dx, dy] = DIRS[fd];
        for (let k = 1; k <= f; k++) for (let j = 0; j < (dx ? h : w); j++){ const xx = dx ? (dx > 0 ? x + w - 1 + k : x - k) : x + j, yy = dy ? (dy > 0 ? y + h - 1 + k : y - k) : y + j; if (!free(xx, yy)) return 'clearance'; } } }
    if (r.away) for (const term of r.away){ for (let yy = y - 2; yy < y + h + 2; yy++) for (let xx = x - 2; xx < x + w + 2; xx++){ const i = H.at(xx, yy); if (i < 0) continue;
        if (term === 'door' && H.door(i)) return 'away'; if (term === 'water' && G.tiles[i] === 2) return 'away';
        const o = H.ownerAt(i); if (o && o !== id && termIds(term, G.zone).has(o)) return 'away'; } } }
  // a seat faces open floor or what it is sat at; nothing that stands takes a seat's front (place3: settles faced a door lantern)
  if (st && H.faceAt){ const fd = faceDir != null ? faceDir : frontOf(id, v), mine = (xx, yy) => xx >= x && xx < x + w && yy >= y && yy < y + h;
    const blocks = o => o && stands(o) && !FOCUSY.test(o) && !SEATY.test(o);
    const log = /^logseat/.test(id), side = (xx, yy) => { const i = H.at(xx, yy); return i >= 0 && blocks(H.ownerAt(i)); };      // (a log is sat from either side, as the towns' check reads it: it faults only where both sides are taken, place5)
    if (SEATY.test(id) && fd != null){ const [dx, dy] = DIRS[fd];
      for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++){ const nx = xx + dx, ny = yy + dy; if (mine(nx, ny)) continue; if (side(nx, ny) && !(log && !mine(xx - dx, yy - dy) && !side(xx - dx, yy - dy))) return 'seat'; } }
    const nook = (xx, yy) => DIRS.every(([dx, dy]) => { const j = H.at(xx + dx, yy + dy); return j < 0 || G.tiles[j] === 0 || (G.block && G.block[j]) || (H.ownerAt(j) && stands(H.ownerAt(j))); });      // (a cell walled in on every side: nobody's way, a filler may stand there)
    if (!SEATY.test(id) && !FOCUSY.test(id) && !(w === 1 && h === 1 && nook(x, y))) for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) for (let d = 0; d < 4; d++){ const nx = xx - DIRS[d][0], ny = yy - DIRS[d][1]; if (mine(nx, ny)) continue;
      const i = H.at(nx, ny); if (i < 0) continue; const o = H.ownerAt(i); if (o && SEATY.test(o) && H.faceAt(i) === d && !(/^logseat/.test(o) && H.ownerAt(H.at(nx - DIRS[d][0], ny - DIRS[d][1])) !== o && !side(nx - DIRS[d][0], ny - DIRS[d][1]))) return 'seat'; } }
  if (st && (G.roomOf || G.roomAt)){
    const thr = R.some(r => r.anchor === 'threshold');
    if (!thr && parts(id)) for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (H.door(H.at(xx, yy))) return 'doorway';
    if ((parts(id) || G.block && blockOf(id) === 'solid') && H.splits(x, y, w, h, blockOf(id) === 'solid')) return 'split'; }
  return null; }

/* the helpers a grid gives the rules, made once per placer */
export function ruleHelpers(G, at, open, taken, ownerAt){
  const W = G.W, RO = G.roomAt || (G.roomOf ? i => G.roomOf[i] : () => null), none = r => r == null || r === -1, inRoom = (i, r) => i >= 0 && RO(i) === r;      // (G.roomAt: a grid whose rooms are still being laid, sim/hallgrid.js)
  const door = i => { if (i < 0 || !open(i)) return false; const r = RO(i); if (none(r)) return false; const x = i % W, y = (i - x)/W;
    const wallXY = (xx, yy) => { const k = at(xx, yy); return k < 0 || G.tiles[k] === 0; };
    for (const [dx, dy] of DIRS){ const j = at(x + dx, y + dy); if (j < 0 || !open(j) || RO(j) === r) continue;
      if (wallXY(x + dx + dy, y + dy + dx) && wallXY(x + dx - dy, y + dy - dx)) return true; } return false; };      // (a way in through a wall: the cell beyond has wall either side; an open square's edge is no doorway)
  const roomW = (x, y) => { const i = at(x, y); if (i < 0 || none(RO(i))) return 99; const r = RO(i); let a = 0, b = 0;
    for (let xx = x; at(xx, y) >= 0 && inRoom(at(xx, y), r); xx++) a++; for (let xx = x - 1; at(xx, y) >= 0 && inRoom(at(xx, y), r); xx--) a++;
    for (let yy = y; at(x, yy) >= 0 && inRoom(at(x, yy), r); yy++) b++; for (let yy = y - 1; at(x, yy) >= 0 && inRoom(at(x, yy), r); yy--) b++; return Math.min(a, b); };
  /* would standing w x h at (x, y) cut its room's open floor in two, each part 3 cells or more? Read over the room's box only */
  const splits = (x, y, w, h, solid) => { const i0 = at(x, y); if (i0 < 0 || none(RO(i0))) return false; const r = RO(i0), box = G.roomBox ? G.roomBox(r) : null;
    const X0 = box ? box.x - 1 : Math.max(0, x - 14), Y0 = box ? box.y - 1 : Math.max(0, y - 14), X1 = box ? box.x + box.w : Math.min(W - 1, x + w + 13), Y1 = box ? box.y + box.h : Math.min(G.H - 1, y + h + 13);
    const count = put => { const mine = (xx, yy) => put && xx >= x && xx < x + w && yy >= y && yy < y + h;
      const free = (xx, yy) => { if (xx < X0 || yy < Y0 || xx > X1 || yy > Y1 || mine(xx, yy)) return false; const i = at(xx, yy); if (i < 0 || !inRoom(i, r) || !open(i)) return false; const o = ownerAt(i); return o ? !parts(o) : !(G.block && G.block[i]); };      // (a cell blocked by a run or the ground's own growth is not counted: pens and lists are parted on purpose)      // (by what stands, as the eye reads the room: not the cells a routine merely keeps)
      const seen = new Set(); let big = 0;
      for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++){ const k = yy*W + xx; if (seen.has(k) || !free(xx, yy)) continue; let n = 0; const q = [[xx, yy]]; seen.add(k);
        while (q.length){ const [a, b] = q.pop(); n++; for (const [dx, dy] of DIRS){ const nx = a + dx, ny = b + dy, kk = ny*W + nx; if (!seen.has(kk) && free(nx, ny)){ seen.add(kk); q.push([nx, ny]); } } }
        if (n >= 4) big++; }
      return big; };
    /* a solid one never shuts off a single cell of its room from the rest (the foot's way, by what blocks alone) */
    const shut = put => { const mine = (xx, yy) => put && xx >= x && xx < x + w && yy >= y && yy < y + h;
      const free = (xx, yy) => { if (xx < X0 || yy < Y0 || xx > X1 || yy > Y1 || mine(xx, yy)) return false; const i = at(xx, yy); return i >= 0 && inRoom(i, r) && open(i) && !(G.block && G.block[i]); };
      const seen = new Set(); let n = 0; for (let yy = Y0; yy <= Y1; yy++) for (let xx = X0; xx <= X1; xx++){ const k = yy*W + xx; if (seen.has(k) || !free(xx, yy)) continue; n++; const q = [[xx, yy]]; seen.add(k);
        while (q.length){ const [a, b] = q.pop(); for (const [dx, dy] of DIRS){ const nx = a + dx, ny = b + dy, kk = ny*W + nx; if (!seen.has(kk) && free(nx, ny)){ seen.add(kk); q.push([nx, ny]); } } } } return n; };
    const parted = count(true); return parted > 1 && parted > count(false) || (solid && shut(true) > shut(false)); };      // (parts of 4 cells or more: a corner nook of three behind a chest is a nook, not a room cut in two)      // (a room already in parts is not made worse; a piece that would part it again is refused)
  const faceAt = i => G.ownFace ? G.ownFace.get(i) : undefined;
  return {at, open, taken, ownerAt, door, roomW, splits, faceAt}; }

export { rolesOf };
/* does the atlas set this piece against a wall in this zone (a layout that offers it floor cells should offer wall cells) */
export const wantsWall = (id, zone) => pieceRules(id, zone).some(r => r.anchor === 'wall' || r.anchor === 'corner');
