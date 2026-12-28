// The high dungeons on today's map (Dec 2026, src/sim/highdungeons.js; the plan world-growth/high-dungeons.md):
//   data  every rank from C to S opens at least one of them near the hall; nothing at all is said of one before it is
//         charted, no rumour either (a rumour gives its name away); no two alike (name, story, master, title); each on a
//         spur of its own, dry and clear of every other dungeon and sight; a door won through gives its key once, and only its own;
//         each a floor deeper than its grade with foes that think above it (the owner: "interesting battles").
// The canary hands judge() a dungeon known at rank D, two under one title and a pair on one spot.
import path from 'path';
import { ROOT, F } from './lib.mjs';
const imp = f => import(path.join(ROOT, f)), AT = 'src/sim/highdungeons.js';
const NEAR = 400, GAP = 48;
/* what is wrong in a set of facts (pure: the check and the canary share it) */
export function judge(o){ const out = [];
  for (const [rank, id] of o.early || []) out.push(`${id} is known at rank ${rank}, before its time.`);
  for (const r of ['C', 'B', 'A', 'S']) if (!(o.near || []).includes(r)) out.push(`No high dungeon opens near the hall at rank ${r}.`);
  const seen = {}; for (const [k, v, id] of o.own || []){ const q = k + '|' + v; if (seen[q]) out.push(`${id} and ${seen[q]} share the ${k} "${v}".`); seen[q] = id; }
  for (const [a, b, d] of o.gaps || []) if (d < GAP) out.push(`${a} stands ${Math.round(d)} from ${b}.`);
  for (const w of o.wet || []) out.push(`${w} stands in the water.`);
  for (const k of o.keys || []) out.push(k);
  return out; }
export async function data(){
  const R = await imp('src/sim/realm.js'), M = await imp('src/sim/monsters.js'), G = await imp('src/sim/guild.js'), C = await imp('src/sim/curios.js'), X = await imp('src/world/crossings.js'), SI = await imp('src/sim/sights.js');
  const L = R.SITES.filter(s => s.late && !s.land), hall = R.NODES.hall, o = {early: [], near: [], own: [], gaps: [], wet: [], keys: []};
  for (const s of L){ const b = M.bossSpec(s); if (!(s.wits > 0) || s.floors <= R.GRADES[s.grade].floors) o.keys.push(`${s.name} is no closer a fight than its grade: no deeper, or no cleverer.`);
    if (Math.hypot(s.x - hall[0], s.y - hall[1]) < NEAR) o.near.push(R.GRADES[s.grade].rank);
    o.own.push(['name', s.name, s.id], ['story', s.blurb, s.id], ['master', b.given, s.id], ['title', b.title, s.id]);
    const [x, y] = X.siteSpot(s); if (X.waterAt(x, y)) o.wet.push(s.id);
    for (const q of R.SITES) if (q !== s && !q.dyn) o.gaps.push([s.id, q.id, Math.hypot(s.x - q.x, s.y - q.y)]);
    for (const q of SI.SIGHTS) o.gaps.push([s.id, q.id, Math.hypot(s.x - q.x, s.y - q.y)]); }
  for (const rank of ['F', 'D', 'C', 'B']){ const g = G.newGuild(); g.realm.rank = rank; g.rooms = Object.assign({}, g.rooms, {maproom: 3}); R.chart(g);
    for (const s of L){ const st = g.realm.sites[s.id]; if (st && (st.state !== 'charted' || ['F', 'D'].includes(rank) || s.grade > R.gradeTop(rank))) o.early.push([rank, s.id]); } }
  { const g = G.newGuild(); g.realm.rank = 'C'; g.rooms = Object.assign({}, g.rooms, {maproom: 0}); const n = () => g.realm.feed.filter(f => /old seat's/.test(f.text || '')).length; R.chart(g); R.chart(g); g.rooms.maproom = 3; R.chart(g); R.chart(g);
    if (n() !== 1) o.keys.push(`The ledger behind the chimney is told ${n()} times, not once as the first is charted.`); }
  const g = G.newGuild();
  for (const [sid, kid] of Object.entries(C.DOOR_KEYS)){ if (!L.some(s => s.id === sid)) o.keys.push(`The key ${kid} opens ${sid}, which is no high dungeon.`); if (!C.CURIOS[kid]) o.keys.push(`${sid}'s key ${kid} is not a curio.`);
    const own = () => [...((g.company && g.company.pack && g.company.pack.items) || []), ...(Array.isArray(g.cabinet) ? g.cabinet : [])].filter(q => q && q.kind === 'curio' && q.id === kid).length;
    C.doorKey(g, sid, 'x', 'x'); C.doorKey(g, sid, 'x', 'x'); if (own() !== 1) o.keys.push(`${sid} gave its key ${own()} times in two wins, not once.`); }
  { /* before a set's dungeon again, one new to the Company, once between two goes, and never by one hurt or worn */
    const Co = await imp('src/sim/company.js'), g = G.newGuild(), q = R.siteById('sixthdawn'); g.realm.rank = 'B'; g.rooms = Object.assign({}, g.rooms, {maproom: 3}); R.chart(g);
    const C = Co.fixCompany(g); for (const n of C.members) g.heroes[n].lv = 53;
    const at = () => Co.freshFirst(g, 53, q, 'sixthdawn', 1), n0 = at(); g.realm.sites.sixthdawn.co = true; const n1 = at();
    if (n0) o.keys.push('A new dungeon is put ahead of a quest\'s own first go.');
    if (!n1 || n1.id === 'sixthdawn' || (g.realm.sites[n1.id] || {}).co) o.keys.push(`Before a set's dungeon again the Steward finds ${n1 ? n1.id : 'nothing'}, not one new to the Company.`);
    if (n1){ g.realm.sites[n1.id].co = true; const n2 = at(); if (n2 && n2.id === n1.id) o.keys.push(`${n1.id} is new to the Company twice.`); delete g.realm.sites[n1.id].co; }
    C.setOwed = true; if (at()) o.keys.push('Two new dungeons run between two goes at a set.'); delete C.setOwed;
    g.heroes[C.members[1]].stress = .9; if (at()) o.keys.push('A worn Company is sent to a new dungeon.'); }
  return judge(o).map(t => F('error', 'high dungeons', t, AT)); }
export const canary = () => judge({near: ['C', 'B', 'A', 'S'], early: [['D', 'x']], own: [['title', 'the One', 'a'], ['title', 'the One', 'b']], gaps: [['a', 'b', 10]]}).length === 3;
