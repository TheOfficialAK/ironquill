// The White Downs, the first of the new lands (28 Dec 2026, the owner: "all six, one by one"):
//   data    on the map from rank E and never before, its towns, dungeons and guild with it; each dungeon its own setting,
//           monsters and master, a master's name used once; hard enough for its grade and no quicker to climb by (its XP);
//           the Chalkborn shrug off half of their first blows and no more; its guild founded once, no stronger than the
//           least of the others; crowds inside the phone's limits
// Run through tools/police.mjs. Canaries: a land open too soon, a master's name used twice, a guild founded strong.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../src/' + p, import.meta.url)), AREA = 'the White Downs';
/* what is wrong in a set of facts (pure: the check and its canary share it) */
export function judge(o){ const out = [];
  for (const id of o.early || []) out.push(`${id} is on the map at rank F, before the Downs open.`);
  for (const id of o.missing || []) out.push(`${id} is not on the map at rank E.`);
  const by = {}; for (const [id, name] of o.masters || []){ if (by[name]) out.push(`${id} and ${by[name]} share the master ${name}.`); by[name] = id; }
  for (const [n, least] of o.guilds || []) if (n > least + .5) out.push(`The Downs' own guild starts at level ${n}, over the least of the others (${least}).`);
  return out; }
export async function data(){ const D = await imp('sim/downs.js'), G = await imp('sim/guild.js'), C = await imp('sim/changes.js'), W = await imp('sim/world.js'), R = await imp('sim/realm.js'), M = await imp('sim/monsters.js'), LR = await imp('sim/landrivals.js'), RV = await imp('sim/rivals.js');
  const out = [], bad = (t, at) => out.push(F('error', AREA, t, at || 'src/sim/downs.js')), o = {early: [], missing: [], masters: [], guilds: []}, ids = D.DOWNS_PLACES.map(p => p.id), sites = D.DOWNS_ROWS.map(q => q[0]);
  const at = rank => { const g = G.newGuild(4100); g.realm.rank = rank; if (!(g.realm.rivals && g.realm.rivals.list)) RV.freshRivals(g.realm); C.syncDyn(g); return g; }, up = id => W.PLACES.some(p => p.id === id);
  { const g = at('F'); o.early.push(...ids.filter(up)); LR.landRivals(g); if (g.realm.rivals.list.some(q => q.landKey)) bad('The Downs\' guild is founded before the land opens.', 'src/sim/landrivals.js'); }
  { const g = at('E'), n = g.realm.rivals.list.length, mean = q => q.heroes.reduce((a, h) => a + h.lv, 0)/Math.max(1, q.heroes.length); o.missing.push(...ids.filter(id => !up(id)));
    const least = Math.max(8, Math.min(...g.realm.rivals.list.filter(q => q.alive && q.heroes.length).map(mean))); LR.landRivals(g); LR.landRivals(g); const q = g.realm.rivals.list.filter(q => q.landKey === 'downs');
    if (g.realm.rivals.list.length !== n + 1 || q.length !== 1) bad(`The Downs' guild is founded ${q.length} times.`, 'src/sim/landrivals.js'); else o.guilds.push([Math.round(mean(q[0])*10)/10, Math.round(least*10)/10 + 1]); }
  for (const id of sites){ const s = R.SITES.find(q => q.id === id); if (!s){ bad(`${id} is no dungeon.`); continue; } if (!D.DOWNS_SET[id]) bad(`${s.name} has no setting of its own.`); if (!s.land) bad(`${s.name} belongs to no land.`); const b = M.bossSpec(s); o.masters.push([id, b.name]); }
  for (const s of R.SITES) if (!s.dyn && !s.land && s.grade > 1){ const b = M.bossSpec(s); if (b && o.masters.some(q => q[1] === b.name)) bad(`${s.name} shares the master ${b.name} with a dungeon of the Downs.`); }
  if (!(D.DOWNS.xp <= 1)) bad('The Downs teach more than the older dungeons: the pace would quicken.');
  for (const p of D.DOWNS_PLACES) if (p.pop > (p.kind === 'town' ? 40 : 20)) bad(`${p.name} has ${p.pop} people (at most ${p.kind === 'town' ? 40 : 20}).`);
  { const L = await imp('sim/life.js'), P = await imp('sim/newplaces.js'); for (const S of P.PLACE_SIGS) for (const k in S.need) if (!L.NEED_WHY[k]) bad(`${S.act} answers a need nobody has ("${k}"), so it is hardly ever chosen.`, 'src/sim/life.js'); }
  for (const t of judge(o)) bad(t);
  if (!out.length) out.push(F('info', AREA, `${ids.length} places and ${sites.length} dungeons from rank E, a master each, one young guild at level ${o.guilds[0][0]}.`, 'src/sim/downs.js'));
  return out; }
