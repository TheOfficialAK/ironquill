// The Guild Quarter lit at night (BC1, iq-m5-306; the buildings design D4A, signed off 17 Nov). On view/quarterlights.js
// and view/hallmap.js (view only):
//   world  the Quarter built at the old seat in ruins, ranks E, D, C and A: the founders' fire and their two lanterns from
//          the first night; a lantern at the door of most raised rooms (two at tier IV and up); lamp posts on the lanes
//          from rank E, round the square from rank D, the greens from rank C; every lantern and lamp a real light (the view
//          lists it as a light, never only painted); at night every lamp lit, at noon none; the gate's brazier lit while
//          the gate is watched; a room's windows dark at night when nobody awake is in it, lit when someone is
//   sim    nothing of it reaches the sim: the raid's grid is the same with the lights and without (sim/hallgrid.js)
// Run on its own: node tools/police/lights306.mjs
import { F } from './lib.mjs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const QL = 'src/view/quarterlights.js', AT = 'src/view/hallmap.js';

/* the Quarter at a rank and tier, at an hour (a fresh guild, rooms set, heroes at home) */
export async function quarterAt(rank, tier, hour){
  const Q = await imp('tools/police/quarter168.mjs'), HM = await imp(AT), H = await imp('src/sim/hall.js');
  const g = await Q.quarterGuild(rank, tier, {heroes: 2}), hm = new HM.HallMap(); g.clock = Math.floor((g.clock || 0)/H.DAY)*H.DAY + hour*H.DAY/24;
  hm.sync(g, new Set()); hm._qlT = 0; hm.tick(g, .1); return {g, hm, H}; }

/* what one dressed Quarter shows: the faults found (strings) */
export async function judge(hm, rank, hour, o){ o = o || {}; const L = await imp(QL), bad = [], d = hm.L.d, P = hm.qlights || {}, dark = hour >= L.QLIGHTS.dusk || hour < L.QLIGHTS.dawn;
  const lamps = (d.olights || []).filter(q => q.sched === 'dusk');
  if (rank === 'F' && (P.founders || 0) < 2) bad.push(`the old seat in ruins has ${P.founders || 0} lanterns at the founders' corner (two wanted)`);
  const built = (hm.L.bld || []).filter(b => b.state === 'built' && b.doors && b.doors.length && b.id !== 'great');
  const lit = built.filter(B => lamps.some(q => q.type === 'doorlantern' && L.doorSpots(B).some(([x, y]) => Math.floor(q.x) === x && Math.floor(q.y) === y)));
  if (built.length && lit.length < built.length*.7) bad.push(`only ${lit.length} of ${built.length} raised rooms have a lantern at their door (rank ${rank})`);
  if (rank !== 'F' && (P.lane || 0) < 6) bad.push(`rank ${rank}: ${P.lane || 0} lamp posts on the lanes`);
  if (/[DCBAS]/.test(rank) && (P.square || 0) < 2) bad.push(`rank ${rank}: ${P.square || 0} lamp posts round the square`);
  // every lantern and lamp a real light, its painted twin never without its light
  for (const o2 of hm.r3 || []) if (/^(doorlantern|lamppost)$/.test(o2.type) && !(d.olights || []).some(q => q.o === o2)) bad.push(`a ${o2.type} at ${o2.x},${o2.y} gives no light`);
  for (const o2 of hm.objs || []) if (/^(doorlantern|lamppost)$/.test(o2.type) && !(d.olights || []).some(q => q.o === o2)) bad.push(`a ${o2.type} at ${o2.x},${o2.y} gives no light`);
  // lit by the hour
  const on = lamps.filter(q => !q.off).length; if (dark && on < lamps.length) bad.push(`${lamps.length - on} of ${lamps.length} lamps unlit at ${hour}:00`);
  if (!dark && on) bad.push(`${on} lamps lit at ${hour}:00 by day`);
  const lp = (d.props || []).filter(p => p.light === 'lamp'); if (!dark && lp.some(p => !p.off)) bad.push(`a lamp prop lit by day`);
  // the windows by who is awake inside
  const awake = new Set(); for (const w of hm.walkers.values()){ if (w.animal || w.upstairs || (w.job && w.job.act === 'sleep' && !(w.path && w.path.length))) continue; const i = hm.owner[Math.floor(w.y)*d.W + Math.floor(w.x)]; if (i >= 0) awake.add(i); }
  (hm.closed || []).forEach((b, i) => { if (!!b.dark === awake.has(i)) bad.push(`the ${b.id}'s windows ${b.dark ? 'dark with someone awake inside' : 'lit with nobody awake inside'}`); });
  return bad; }

export async function world(){
  const out = [];
  for (const [rank, tier] of [['F', 0], ['E', 1], ['D', 2], ['C', 3], ['A', 5]]) for (const hour of [22, 12]){
    const {hm} = await quarterAt(rank, tier, hour), bad = await judge(hm, rank, hour);
    for (const b of bad.slice(0, 4)) out.push(F('error', 'the Quarter\'s lights', b, 'src/view/quarterlights.js'));
    if (hour === 22 && !bad.length) out.push(F('info', 'the Quarter\'s lights', `Rank ${rank}: ${JSON.stringify(hm.qlights)}, every lamp a real light, lit by night and out by day.`, 'src/view/quarterlights.js')); }
  return out; }

/* the sim's grid never changes: the raid's own hall the same whatever the view dresses */
export async function sim(){ const out = [], {g, hm} = await quarterAt('D', 2, 22), HG = await imp('src/sim/hallgrid.js'), a = HG.buildHall(g), b = HG.buildHall(g);
  const sig = L => L.d.tiles.join('') + '|' + (L.d.block ? Array.from(L.d.block).join('') : '') + '|' + L.d.props.length;
  if (sig(a) !== sig(b) || (a.d.props || []).some(p => /doorlantern/.test(p.type))) out.push(F('error', 'the Quarter\'s lights', 'The lights reached the sim\'s own hall grid.', 'src/view/quarterlights.js'));
  if (!hm.qlights) out.push(F('error', 'the Quarter\'s lights', 'The Quarter was not dressed with its lights.', AT));
  if (!out.length) out.push(F('info', 'the Quarter\'s lights', 'The lights are the view\'s alone: the sim\'s hall grid is unchanged.', 'src/sim/hallgrid.js'));
  return out; }

/* the canary: a lamp left burning at noon, a door lantern with no light and a dark window with someone awake must be caught */
export async function canary(){ const {hm} = await quarterAt('D', 2, 12), d = hm.L.d;
  const lamp = (d.olights || []).find(q => q.sched === 'dusk'); if (!lamp) return false; lamp.off = false; const a = (await judge(hm, 'D', 12)).some(s => /by day/.test(s)); lamp.off = true;
  const i = (d.olights || []).findIndex(q => q.type === 'doorlantern'); if (i < 0) return false; const [q] = d.olights.splice(i, 1); const b = (await judge(hm, 'D', 12)).some(s => /gives no light/.test(s)); d.olights.splice(i, 0, q);
  const c0 = (hm.closed || []).find(b => b.dark); if (!c0) return false; c0.dark = false; const c = (await judge(hm, 'D', 12)).some(s => /lit with nobody/.test(s)); c0.dark = true;
  return a && b && c && !(await judge(hm, 'D', 12)).length; }

if (import.meta.url === `file://${process.argv[1]}`){ const all = [...await world(), ...await sim()]; for (const f of all) console.log(f.sev, f.text); console.log('canary', await canary()); }
