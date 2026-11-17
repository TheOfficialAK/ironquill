/* The treasure room filled by what it truly holds (iq-m5-311; the user, 17 Nov: "does it ever get filled? it looks barren
   half the time"). The hall view's own dressing (view/hallmap.js dress calls it after the rooms are furnished), read from
   the save (sim/vaultfill.js), never written to it: the raid's map is the sim's own (sim/hallgrid.js buildHall for a
   raid), built apart and untouched; here only the view's copy of the hall is dressed.
   Down in the treasure chamber: the safe reserve in sealed iron-bound coffers along the back wall, apart from the open
   gold heaped on pallets about the chamber's middle (the sim's own few heaps of gold read the same way: swept nearly bare
   when the purse is low, heaped high when it is full); chests stacked along the front wall by how much the stash holds;
   each locked piece in its cage of bars against the east wall, in its slot. Up in the treasure house: the stash's best on
   velvet stands along its back walls, and the raids' spoils (a rival's forced strongbox, sacks, their spears, their
   banners furled once the great hall's wall has no room for more). After a raid that took its share the open gold is
   lower (so fewer heaps), a chest stands broken open and coins lie dropped on the way out. Grander by tier: more of
   everything the room can hold, gold bars and gilt bands in the deepest vaults. Never past a walkway: the way in and the
   loot's own cell and its cross are kept clear, every cell that could be walked to before can still be walked to, and at
   most VD.share of the chamber's floor is dressed. Cosmetic only. */
import { vaultFill } from '../sim/vaultfill.js';
import { sellPrice } from '../sim/items.js';
import { placer } from '../world/place.js';
import { dayNo } from '../sim/realm.js';

/* the caps by the treasure room's level, 0 (a store room) to 5 (the deep vault) */
export const VD = {units: [6, 10, 14, 18, 24, 30], coffers: [0, 2, 4, 6, 9, 12], chests: [2, 3, 4, 6, 8, 10], stands: [1, 2, 2, 3, 4, 5], spoils: [1, 1, 2, 2, 3, 3], share: .42, stashPer: 6, spoilDays: 56};
const RAR = {rar: 0, epi: 1, leg: 2, anc: 3};
const kindOf = it => it.slot === 'weapon' ? 0 : it.slot === 'offhand' ? (/shield|buckler|kite|tower|heater/i.test(it.kind || it.name || '') ? 2 : 0) : /amulet|ring|trinket/.test(it.slot) ? 3 : 1;
const pieceV = it => kindOf(it) | ((RAR[it.rar] || 0) << 2);
/* the open gold in coin units (more gold, more coin: never fewer for more), the tier's cap */
export const coinUnits = (F) => F.f <= 0 ? 0 : Math.min(VD.units[F.t], Math.ceil(3 * Math.log2(1 + F.f)));
/* heaps of up to four units, the biggest first */
export function heapsOf(units){ const out = []; let u = units; while (u > 0){ const n = Math.min(4, u); out.push(n); u -= n; } return out; }
/* everything the dressing will show, as counts (pure; what the policing compares, and the dress key) */
export function vaultRead(g){
  const F = vaultFill(g), t = F.t, full = coinUnits(F), units = F.raided ? Math.max(0, full - Math.max(2, Math.ceil(full*.25))) : full, heaps = heapsOf(units);      // (a raid's share gone: gaps on the pallets for a day or two, whatever is left)
  const coffers = F.safe > 0 ? Math.ceil(VD.coffers[t] * F.reserve / F.safe) : 0;
  const stash = g.stash || [], locked = stash.filter(it => it.locked).slice(0, F.slots).map(pieceV);
  const best = stash.filter(it => !it.locked && RAR[it.rar] != null).sort((a, b) => sellPrice(b) - sellPrice(a) || (b.power || 0) - (a.power || 0)).slice(0, VD.stands[t]).map(pieceV);
  const chests = Math.min(VD.chests[t], Math.ceil(stash.length / VD.stashPer));
  const W = (g.realm && g.realm.war) || {}, d = dayNo(g), wins = (W.record || []).filter(e => e.kind === 'raid' && e.won && d - (e.day || 0) <= VD.spoilDays).length;
  const R = (g.realm && g.realm.raids) || {}, held = R.last && R.last.won && (R.last.gear || []).length && d - (R.last.day || 0) <= 14 ? 1 : 0, furled = Math.max(0, (W.banners || []).length - 4);
  const spoils = Math.min(VD.spoils[t], wins + held + (furled && !(wins + held) ? 1 : 0));
  return {t, units, heaps, coffers, locked, best, chests, spoils, furled, raided: F.raided, grand: t >= 4}; }
/* the dress key: only what changes the dressing (a heap more or less, a piece locked, a raid's aftermath) */
export const vaultKey = g => { const V = vaultRead(g); return [V.t, V.units, V.coffers, V.locked.join('.'), V.best.join('.'), V.chests, V.spoils, V.furled, V.raided ? 1 : 0].join(','); };

/* the dressing. ctx from view/hallmap.js dress: {L, d, W, used, held, keep, objs, put}; returns the 3D things that stand on
   the sim's own gold heaps (drawn instead of their sprites), and records what it placed in `this.vaultDressed` */
export function dressVault(view, ctx){
  const g = view.g, { L, d, W, used, keep, objs, put } = ctx, out = [], placed = []; if (!g || !L) return out;
  const V = vaultRead(g), raid = d.raid || {}, zx = raid.zoneX, ch = L.rooms.chamber, house = L.rooms.vault;
  const heaps = V.heaps.slice(), grand = V.grand ? 8 : 0;
  // the sim's own heaps of gold read the purse: the biggest heaps first, swept pallets once it runs out
  const simGold = d.props.filter(p => p.type === 'f_gold' && !p.r3), inCh = p => ch && p.x >= ch.x && p.x < ch.x + ch.w && p.y >= ch.y && p.y < ch.y + ch.h;
  const level = heaps.length ? heaps[0] : 0;
  for (const p of simGold){ const x = Math.floor(p.x), y = Math.floor(p.y); p.r3 = true;
    const n = inCh(p) ? (heaps.length ? heaps.shift() : 0) : Math.max(0, Math.min(4, level - (out.length % 2)));      // (in the treasure house up top: the counting room's few heaps, as full as the purse)
    out.push({type: 'coinheap', v: n | (n ? grand : 0) | (((x*7 + y*3) & 3) << 4), x, y, w: 1, h: 1, from: p}); }
  // ---------------- down in the treasure chamber, through the placer in the vault level's own zone
  if (ch && zx != null){
    const pass = i => (d.tiles[i] === 1 || d.tiles[i] === 3) && !d.block[i], landing = raid.landing || [ch.x, ch.y];
    const reach = () => { const st = landing[1]*W + landing[0], seen = new Uint8Array(W*d.H), q = [st]; seen[st] = 1; let n = 0;
      while (q.length){ const i = q.pop(); n++; const x = i % W; for (const j of [i + 1, i - 1, i + W, i - W]){ if (j < 0 || j >= W*d.H || seen[j] || Math.abs(j % W - x) > 1 || j % W < zx || !pass(j)) continue; seen[j] = 1; q.push(j); } }
      return n; };
    const lx = Math.floor((raid.loot || [ch.x + ch.w/2])[0]), ly = Math.floor((raid.loot || [0, ch.y + ch.h/2])[1]);
    // kept clear: the column the way in opens on, the loot's cell and its cross (the raiders' last steps to it), the row from the door to it
    const clear = new Set(); for (let y = ch.y; y < ch.y + ch.h; y++) clear.add(y*W + ch.x); for (let x = ch.x; x <= lx + 1; x++) clear.add(ly*W + x);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) clear.add((ly + dy)*W + lx + dx);
    const PV = placer({W, H: d.H, tiles: d.tiles, used, block: d.block, keep, objs, props: d.props, decals: d.decals, view: 'hall', open: i => i % W >= zx && d.tiles[i] === 1 && !d.block[i] && !clear.has(i)});
    const cells = ch.w*ch.h, cap = Math.floor(cells*VD.share); let n0 = d.props.filter(p => inCh(p) && p.solid).length, base = reach();
    const putV = (type, x, y, v) => { if (n0 >= cap || x < ch.x || y < ch.y || x >= ch.x + ch.w || y >= ch.y + ch.h) return null; const o = PV.put(type, x, y, v); if (!o) return null;
      const n = reach(); if (n < base - o.w*o.h){ PV.undo(o); return null; } base = n; n0 += o.w*o.h; placed.push(o); return o; };
    // the safe reserve along the back wall, from the east end, four coffers to a stack: apart from the open gold
    let left = V.coffers; for (let x = ch.x + ch.w - 2; x > ch.x && left > 0; x--){ const k = Math.min(4, left); if (putV('reservecoffer', x, ch.y, k | grand)) left -= k; }
    // each locked piece in its cage against the east wall, in its slot
    let li = 0; for (let y = ch.y + 1; y < ch.y + ch.h - 1 && li < V.locked.length; y++) if (putV('lockcage', ch.x + ch.w - 1, y, V.locked[li])) li++;
    // chests stacked along the front wall, by how much the stash holds (the first broken open after a raid took its share)
    let cn = V.chests, first = true; for (let x = ch.x + ch.w - 1; x > ch.x && cn > 0; x--){ const k = Math.min(3, cn), v = k | (first && V.raided ? 4 : 0); if (putV('chestpile', x, ch.y + ch.h - 1, v)){ cn -= k; first = false; } }
    // the rest of the open gold in heaps round the loot's cell, the nearest first
    const ring = []; for (let y = ch.y + 1; y < ch.y + ch.h - 1; y++) for (let x = ch.x + 1; x < ch.x + ch.w - 1; x++) ring.push([x, y]);
    ring.sort((a, b) => Math.hypot(a[0] - lx, a[1] - ly) - Math.hypot(b[0] - lx, b[1] - ly) || a[1] - b[1] || a[0] - b[0]);
    for (const [x, y] of ring){ if (!heaps.length) break; if (putV('coinheap', x, y, heaps[0] | grand | (((x*7 + y*3) & 3) << 4))) heaps.shift(); }      // (each heap its own: the columns turned by its cell)
    // after a raid: coins dropped along the way out
    if (V.raided) for (let k = 0; k < 4; k++){ const x = ch.x + 1 + k, y = ly + (k % 2 ? 1 : -1); if (x < ch.x + ch.w && !d.block[y*W + x]) d.decals.push({c: x, r: y, type: 'd_coins'}); } }
  // ---------------- up in the treasure house: the stash's best on show and the raids' spoils, through the hall's own placer
  if (house && house.tier > 0 && put){ const b = house, ring = [];
    for (let x = b.x + 1; x < b.x + b.w - 1; x++) ring.push([x, b.y]); for (let y = b.y + 1; y < b.y + b.h - 1; y++) ring.push([b.x, y]);      // the two back walls
    let bi = 0; for (const [x, y] of ring){ if (bi >= V.best.length) break; const o = put('treasurestand', x, y, V.best[bi]); if (o){ bi++; placed.push(o); } }
    const front = []; for (let x = b.x + b.w - 2; x > b.x; x--) front.push([x, b.y + b.h - 1]); for (let y = b.y + b.h - 2; y > b.y; y--) front.push([b.x + b.w - 1, y]);
    let sp = V.spoils, fu = V.furled; for (const [x, y] of front){ if (sp <= 0) break; const nb = Math.min(3, fu), o = put('raidspoils', x, y, ((sp + x) & 3) | (nb << 2)); if (o){ sp--; fu -= nb; placed.push(o); } } }
  view.vaultDressed = {read: V, placed: placed.map(o => ({type: o.type, v: o.v, x: o.x, y: o.y})), heaps: out.map(o => ({x: o.x, y: o.y, v: o.v}))};
  return out; }
