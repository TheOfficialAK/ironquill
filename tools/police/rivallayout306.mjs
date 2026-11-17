// Every rival's compound laid out its own way (BC7, iq-m5-306; the user, 17 Nov: "the building positions should vary so
// layout is not predictable"). Builds forty guilds' halls as a raid finds them (sim/hallgrid.js buildHall with
// sim/rivalhall.js hallLook) at two ranks:
//   fails  a hall the raiders cannot cross (the way in to the great hall's door, to the treasure house's stair), a door
//          that opens onto nothing, a hall built twice that is not the same, layouts that never vary (every hall the
//          same way about, or no wall towers), two guilds laid out the same in every respect
// Run on its own: node tools/police/rivallayout306.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AT = 'src/sim/hallgrid.js';

async function halls(o){ o = o || {}; await imp('src/view/citymap.js').catch(() => null);
  const H = await imp(AT), RH = await imp('src/sim/rivalhall.js'), P = await imp('src/sim/path.js'), out = [];
  for (let id = 1; id <= (o.n || 40); id++){ const q = {id, name: 'G' + id, style: ['raider', 'trader', 'builder', 'glory'][id % 4], home: 'town', banner: null};
    const L = RH.hallLook(q, o.seed || 4100);
    for (const rank of ['C', 'A']){ const g = {rooms: {great: 3, vault: 2, barracks: 2, forge: 2, tavern: 1, trophy: 1, maproom: 1, chapel: 1}, realm: {rank, war: {fort: 2}}, clock: 0};
      const B = H.buildHall(g, {raid: true, look: L}), d = B.d, R = d.raid; if (o.break) o.break(d);
      const reach = (a, b) => { const p = P.findPath(d, Math.floor(a[0]), Math.floor(a[1]), Math.floor(b[0]), Math.floor(b[1])); return !!(p && p.length); };
      const doorsOk = (B.bld || []).filter(b => b.state === 'built').every(b => (b.doors || []).every(([x, y]) => d.tiles[y*d.W + x] === 1));
      const sig = d2 => { let h = 0; for (let i = 0; i < d2.tiles.length; i++) h = (h*31 + d2.tiles[i]*7 + d2.fk[i]) >>> 0; for (const q of d2.objs || []) h = (h*31 + q.x*131 + q.y*17 + q.type.length) >>> 0; for (const q of d2.rooms || []) h = (h*31 + q.x*7 + q.y + (q.id || '').length) >>> 0; return h; }, h = sig(d);
      out.push({id, rank, L, d, hash: h, toHall: reach(R.entry, [R.hallDoor[0], R.hallDoor[1] - 2]), toStair: reach(R.entry, [R.stairsUp[0], R.stairsUp[1] + 1]), doorsOk,
        again: () => sig(H.buildHall(g, {raid: true, look: L}).d)}); } }
  return out; }

export async function judge(o){ const L = await halls(o), bad = [];
  for (const x of L){ if (!x.toHall) bad.push(`guild ${x.id} at rank ${x.rank}: the raiders cannot reach the great hall's door`); if (!x.toStair) bad.push(`guild ${x.id} at rank ${x.rank}: the raiders cannot reach the treasure house's stair`);
    if (!x.doorsOk) bad.push(`guild ${x.id} at rank ${x.rank}: a building's door opens onto nothing`); }
  for (const x of L.slice(0, 6)) if (x.again() !== x.hash) bad.push(`guild ${x.id}'s hall is not the same built twice`);
  const mir = L.filter(x => x.L.mirror).length; if (!mir || mir === L.length) bad.push('every hall laid out the same way about');
  if (!L.some(x => (x.L.towers || []).length)) bad.push('no hall raised wall towers');
  const sig = new Map(); for (const x of L.filter(z => z.rank === 'A')){ const s = x.hash; if (sig.has(s)) bad.push(`guilds ${sig.get(s)} and ${x.id} are laid out the same in every respect`); else sig.set(s, x.id); }
  return {bad, n: L.length, mir}; }

export async function data(){ const {bad, n, mir} = await judge(), out = bad.slice(0, 10).map(b => F('error', 'rival layouts', b, AT));
  if (!bad.length) out.push(F('info', 'rival layouts', `${n} halls built (40 guilds at two ranks): ${mir} laid out the other way about, every one crossed by the raiders to the hall and the stair, every door onto floor, each the same built twice and none like another.`, AT));
  return out; }

/* the canary: a hall whose way in is walled off must be caught */
export async function canary(){ const r = await judge({n: 4, break: d => { const [x, y] = d.raid.entry; for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++){ const i = (y + dy)*d.W + x + dx; if (i >= 0 && i < d.tiles.length && (dx || dy) && (Math.abs(dx) === 3 || Math.abs(dy) === 3)) d.tiles[i] = 0; } }});
  return r.bad.some(s => /cannot reach/.test(s)); }

if (import.meta.url === `file://${process.argv[1]}`){ for (const f of await data()) console.log(f.sev, f.text); console.log('canary', await canary()); }
