// The Guild Quarter rework, part 2 (iq-m5-336b; the user, 26 Nov):
//   runs     no five identical pieces (the same model and the same look) in a straight row, side by side or a cell apart,
//            anywhere in the Quarter at any stage: beds, benches, shelves, fences, tables, lockers, piers and butts are
//            laid as runs, each piece told its place in it ("too many single cell designs simply copied across")
//   rugs     every carpet laid in the Quarter a clean rectangle ("carpets should not be such odd shapes like a spill")
//   braziers exactly two at the treasure house's door, one each side ("what's this about", of a cluster of them)
//   front    nothing of the trophy hall's hung on a front (cut-down) wall: every trophy on a back wall, the floor or the gallery
//   shards   every Hollow Rift's shard in the one shard case
// canary(): five identical fence pieces in a row, a carpet of two rects, three braziers and a trophy on the south wall
// must each be caught
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const NAME = 'the Quarter rework, part 2: runs, rugs, braziers, trophies (iq-m5-336b)', AT = 'src/view/hallmap.js';

/* the runs among a laid Quarter's pieces (pure: each {t, v, x, y}): five or more with the same model and look in a line,
   one or two cells apart */
export function runFaults(items, name){ const out = [], by = new Map();
  for (const q of items){ const k = q.t + '|' + (q.v || 0); if (!by.has(k)) by.set(k, []); by.get(k).push(q); }
  for (const [k, L] of by){ const S = new Set(L.map(q => q.x + ',' + q.y));
    for (const st of [1, 2]) for (const [dx, dy] of [[st, 0], [0, st]]) for (const q of L){ if (S.has((q.x - dx) + ',' + (q.y - dy))) continue; let n = 1; while (S.has((q.x + dx*n) + ',' + (q.y + dy*n))) n++;
      if (n >= 5) out.push(F('error', NAME, `${name}: ${n} identical ${k.split('|')[0]} in a row from (${q.x}, ${q.y}) ${dx ? 'along x' : 'along y'}, ${st === 1 ? 'side by side' : 'a cell apart'}: lay it as a run, each piece its own.`, AT)); } }
  return out; }
/* a laid Quarter's carpets (pure): each one rectangle */
export function rugFaults(carpets, name){ const out = []; for (const C of carpets || []) if (C.kind === 'rug' && (C.rects || []).length !== 1) out.push(F('error', NAME, `${name}: a carpet laid as ${(C.rects || []).length} pieces (an odd shape, like a spill) near (${Math.round(C.rects[0][0])}, ${Math.round(C.rects[0][1])}).`, 'src/view/carpet.js')); return out; }
/* the treasure house's braziers (pure: the props' positions and the building) */
export function brazierFaults(props, V, name){ if (!V) return []; const near = (props || []).filter(p => /brazier/.test(p.type) && p.x >= V.x - 4 && p.x < V.x + V.w + 4 && p.y >= V.y - 4 && p.y < V.y + V.h + 4 && !(p.x >= V.x && p.x < V.x + V.w && p.y >= V.y && p.y < V.y + V.h));
  return near.length === 2 || near.length === 0 ? [] : [F('error', NAME, `${name}: ${near.length} braziers stand about the treasure house's door (two, one each side, or none).`, 'src/view/quarterlights.js')]; }
/* the trophies placed (pure): none on a front wall, the shards together */
export function trophyFaults(T, name){ const out = [];
  for (const t of T || []){ if (t.side === 'S' || t.side === 'E' || t.rail) out.push(F('error', NAME, `${name}: "${t.name || t.look}" hangs on a front wall (${t.side || 'rail'}), out of the line of sight.`, 'src/view/trophyplace.js')); }
  const cases = (T || []).filter(t => (t.looks || [t.look]).includes('rift:shard')), shardCases = cases.filter(t => t.k === 'shards');
  if (cases.length && (shardCases.length !== 1 || cases.length !== 1)) out.push(F('error', NAME, `${name}: the Rifts' shards are spread over ${cases.length} places, not the one shard case.`, 'src/view/trophyplace.js'));
  return out; }

export async function check(){ const out = [], G = await imp('src/sim/guild.js'), H = await imp('src/sim/hall.js'), HM = await imp('src/view/hallmap.js'), TR = await imp('tools/trophy335lset.mjs'), RL = await imp('src/sim/realm.js'), CP = await imp('src/view/carpet.js');
  const now0 = Date.now; Date.now = () => 1.7e12; let n = 0;
  let seed = 3362; const rnd = () => (seed = (seed*16807) % 2147483647)/2147483647;
  const cases = [];
  for (const [rank, t] of [['E', 1], ['D', 2], ['C', 3], ['B', 4], ['A', 5], ['S', 5]]) cases.push({rank, rooms: t});
  for (let k = 0; k < 6; k++) cases.push({rank: ['D', 'C', 'B', 'A', 'S', 'S'][k], rooms: 'mix', proj: k % 2});
  try {
    for (const C of cases){ const g = G.newGuild(); g.realm.rank = C.rank; g.rank = C.rank;
      for (const id of Object.keys(H.ROOMS)) g.rooms[id] = C.rooms === 'mix' ? Math.floor(rnd()*(H.maxTier(id) + 1)) : Math.min(C.rooms, H.maxTier(id));
      if (C.proj){ const id = ['trophy', 'archive', 'chapel', 'vault', 'yard', 'maproom'][Math.floor(rnd()*6)]; if (g.rooms[id] < H.maxTier(id)) g.project = {room: id, tier: g.rooms[id] + 1, days: 4, done: 2}; }
      g.trophies = TR.makeTrophies(20 + Math.floor(rnd()*120), RL);
      const name = `the Quarter at rank ${C.rank} (${C.rooms === 'mix' ? JSON.stringify(g.rooms) : 'tier ' + C.rooms})`, hm = new HM.HallMap(); hm.sync(g, new Set()); n++;
      const d = hm.L.d, items = [];
      for (const p of d.props) if (!p.r3) items.push({t: p.type, v: p.v || 0, x: Math.floor(p.x), y: Math.floor(p.y)});
      for (const o of [...(hm.objs || []), ...(hm.r3 || [])]) items.push({t: o.type, v: o.v || 0, x: o.x, y: o.y});
      out.push(...runFaults(items, name), ...rugFaults(CP.carpetsOf(d, d.decals), name));
      out.push(...brazierFaults(d.props.map(p => ({type: p.type, x: Math.floor(p.x), y: Math.floor(p.y)})).concat((hm.objs || []).map(o => ({type: o.type, x: o.x, y: o.y}))), (hm.L.bld || []).find(b => b.id === 'vault' && b.state === 'built'), name));
      out.push(...trophyFaults(hm.trophySpots(), name)); } }
  finally { Date.now = now0; }
  out.push(F('info', NAME, `${n} Quarters laid and looked over: runs, rugs, the treasure house's braziers and the trophy hall.`, AT));
  return out; }

export async function canary(){
  const fence = [0, 1, 2, 3, 4].map(k => ({t: 'fence', v: 0, x: 10 + k, y: 5}));
  const a = runFaults(fence, 'a canary').length > 0, b = rugFaults([{kind: 'rug', rects: [[1, 1, 2, 1], [1, 2, 1, 1]]}], 'a canary').length > 0;
  const c = brazierFaults([{type: 'brazier', x: 9, y: 2}, {type: 'brazier', x: 9, y: 3}, {type: 'brazier', x: 9, y: 6}], {x: 2, y: 0, w: 6, h: 8}, 'a canary').length > 0;
  const e = trophyFaults([{name: 'A head', side: 'S'}], 'a canary').length > 0;
  return a && b && c && e; }
