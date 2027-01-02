// The White Downs, the first of the new lands (28 Dec 2026, the owner: "all six, one by one"):
//   data    on the map from rank E and never before, its towns, dungeons and guild with it; each dungeon its own setting,
//           monsters and master, a master's name used once; hard enough for its grade and no quicker to climb by (its XP);
//           the Chalkborn shrug off half of their first blows and no more; its guild founded once, no stronger than the
//           least of the others; crowds inside the phone's limits; as full as the owner asked (28 Dec: "properly filled"):
//           two towns, three villages, at least 24 dungeons, eight sights, two things to do in every place
//   ground  an open land lies clear whatever the realm's seed: none of its places, dungeons, sights or roads under a
//           neighbour's cloud or in its country, and hardly any of it far from anything (today's land: 28 in a hundred)
//   sound   the same of the Grey Sound, the second of them, from rank D (landData asks them all the same questions)
//   meres   the same of the Hundred Meres, the third, from rank C
// Run through tools/police.mjs. Canaries: a land open too soon, a master's name used twice, a guild founded strong; a land half built, a sight under cloud, a bare country.
import { F } from './lib.mjs';
const imp = p => import(new URL('../../src/' + p, import.meta.url)), AREA = 'the White Downs', WALK = 104.5;      // (map pixels an hour's walk covers)
/* what is wrong in a set of facts (pure: the check and its canary share it) */
export function judge(o){ const out = [];
  for (const id of o.early || []) out.push(`${id} is on the map before its land opens.`);
  for (const id of o.missing || []) out.push(`${id} is not on the map at the rank its land opens.`);
  const by = {}; for (const [id, name] of o.masters || []){ if (by[name]) out.push(`${id} and ${by[name]} share the master ${name}.`); by[name] = id; }
  for (const [n, least] of o.guilds || []) if (n > least + .5) out.push(`A new land's own guild starts at level ${n}, over the least of the others (${least}).`);
  for (const [what, n, least] of o.full || []) if (n < least) out.push(`A new land has ${n} ${what} (at least ${least}).`);
  for (const t of o.lost || []) out.push(`${t} lies under a neighbour's cloud or in its country.`);
  for (const [land, share] of o.bare || []) if (share > BARE) out.push(`${Math.round(share*100)} in a hundred of ${land} is over two hours from anything (at most ${BARE*100}).`);
  return out; }
const BARE = .15, CAP = {city: 110, port: 110, town: 90};
export async function ground(){ const { stubCanvas } = await import('./lush191stub.mjs'), undo = stubCanvas(), out = [], notes = [];
  try { const M = await imp('view/realmmap.js'), L = await imp('sim/newlands.js'), W = await imp('sim/world.js'), R = await imp('sim/realm.js'), S = await imp('sim/sights.js'), RL = await imp('sim/roadline.js');
    for (const id of Object.keys(L.LANDS).filter(k => L.LANDS[k].built)) for (const seed of [1, 7, 4100, 6100, 7300]){ const Wd = new M.World(seed, 5); Wd.openLands([id]); const N = Wd.NL, o = {lost: [], bare: []}, off = (x, y) => N.cover(x, y) > .05 || (!N.isOld(x, y) && N.region(x, y) !== id);
      const own = [...R.SITES.filter(s => s.land === id && !s.gone).map(s => [s.id, s.x, s.y]), ...S.SIGHTS.filter(s => s.land === id).map(s => [s.id, s.x, s.y]), ...W.LAND_PLACES.filter(p => p.land === id).map(p => [p.id, ...R.NODES[p.node]])];
      for (const [n, x, y] of own) if (off(x, y)) o.lost.push(`${n} (seed ${seed})`);
      for (const [way, lands] of L.LAND_ROADS) if (lands.every(k => k === id)) for (let i = 0; i + 1 < way.length; i++) if (RL.roadLine(way[i], way[i + 1]).some(p => off(p[0], p[1]))) o.lost.push(`The road from ${way[i]} to ${way[i + 1]} (seed ${seed})`);
      for (const [way, lands] of L.LAND_ROADS) if (lands.length > 1 && lands[1] === id && lands.every(k => L.LANDS[k].built)){ const W2 = new M.World(seed, 5); W2.openLands(lands); const N2 = W2.NL; for (let i = 0; i + 1 < way.length; i++) if (RL.roadLine(way[i], way[i + 1]).some(p => N2.cover(p[0], p[1]) > .05 || (!N2.isOld(p[0], p[1]) && !lands.includes(N2.region(p[0], p[1]))))) o.lost.push(`The road from ${way[i]} to ${way[i + 1]} (seed ${seed})`); }      /* (a road between two lands is walked once both are open) */
      const any = [...own.map(q => [q[1], q[2]]), ...R.SITES.filter(s => !s.land && !s.gone).map(s => [s.x, s.y]), ...S.SIGHTS.filter(s => !s.land).map(s => [s.x, s.y]), ...W.PLACES.filter(p => !p.dyn && R.NODES[p.node]).map(p => R.NODES[p.node])], [hx, hy, r] = L.LANDS[id].at[0]; let n = 0, far = 0;
      for (let y = hy - r*1.3; y < hy + r*1.3; y += 60) for (let x = hx - r*1.5; x < hx + r*1.5; x += 60){ const k = N.kind(x, y); if (!k || k === 'sea' || N.region(x, y) !== id) continue; n++; if (!any.some(q => Math.hypot(q[0] - x, q[1] - y) < 2*WALK)) far++; }
      o.bare.push([L.LANDS[id].name, far/Math.max(1, n)]); notes.push(Math.round(far/Math.max(1, n)*100)); for (const t of judge(o)) out.push(F('error', AREA, t, 'src/view/newland.js holds')); } }
  finally { if (typeof undo === 'function') undo(); }
  if (!out.length) out.push(F('info', AREA, `Open lands lie clear on five realms; ${notes.join(', ')} in a hundred of them over two hours from anything.`, 'src/view/newland.js'));
  return out; }
/* what each land is asked about: its data, the rank before and the rank it opens at, how much it must hold */
const LAND = {downs: {name: 'the Downs', at: 'src/sim/downs.js', before: 'F', rank: 'E', file: 'sim/downs.js', sigs: 'sim/downsigs.js', k: 'DOWNS', feast: 'flockfair', sights: 8, pick: S => [S.QUARRELS, S.DOWNS_SIGS]},
  sound: {name: 'the Sound', at: 'src/sim/sound.js', before: 'E', rank: 'D', file: 'sim/sound.js', sigs: 'sim/soundsigs.js', k: 'SOUND', feast: 'luggerday', sights: 12, pick: S => [S.SOUND_QUARRELS, S.SOUND_SIGS]},
  meres: {name: 'the Meres', at: 'src/sim/meres.js', before: 'D', rank: 'C', file: 'sim/meres.js', sigs: 'sim/meressigs.js', k: 'MERES', feast: 'longrow', sights: 12, pick: S => [S.MERES_QUARRELS, S.MERES_SIGS]}};
export const data = () => landData('downs'), sound = () => landData('sound'), meres = () => landData('meres');
async function landData(land){ const K = LAND[land], AREA = LAND[land].name, D0 = await imp(K.file), D = {PLACES: D0[K.k + '_PLACES'], ROWS: D0[K.k + '_ROWS'], SET: D0[K.k + '_SET']}, DS = await imp('sim/downs.js'), G = await imp('sim/guild.js'), C = await imp('sim/changes.js'), W = await imp('sim/world.js'), R = await imp('sim/realm.js'), M = await imp('sim/monsters.js'), LR = await imp('sim/landrivals.js'), RV = await imp('sim/rivals.js');
  const out = [], bad = (t, at) => out.push(F('error', AREA, t, at || K.at)), o = {early: [], missing: [], masters: [], guilds: []}, ids = D.PLACES.map(p => p.id), sites = D.ROWS.map(q => q[0]);
  const at = rank => { const g = G.newGuild(4100); g.realm.rank = rank; if (!(g.realm.rivals && g.realm.rivals.list)) RV.freshRivals(g.realm); C.syncDyn(g); return g; }, up = id => W.PLACES.some(p => p.id === id);
  { const g = at(K.before); o.early.push(...ids.filter(up)); LR.landRivals(g); if (g.realm.rivals.list.some(q => q.landKey === land)) bad(`The guild of ${K.name} is founded before the land opens.`, 'src/sim/landrivals.js'); }
  { const g = at(K.rank), n = g.realm.rivals.list.length, mean = q => q.heroes.reduce((a, h) => a + h.lv, 0)/Math.max(1, q.heroes.length); o.missing.push(...ids.filter(id => !up(id)));
    const least = Math.max(8, Math.min(...g.realm.rivals.list.filter(q => q.alive && q.heroes.length).map(mean))); LR.landRivals(g); LR.landRivals(g); const q = g.realm.rivals.list.filter(q => q.landKey === land);
    if (q.length !== 1 || g.realm.rivals.list.length !== n + new Set(g.realm.rivals.list.map(q => q.landKey).filter(Boolean)).size) bad(`The guild of ${K.name} is founded ${q.length} times.`, 'src/sim/landrivals.js'); else o.guilds.push([Math.round(mean(q[0])*10)/10, Math.round(least*10)/10 + 1]); }
  for (const id of sites){ const s = R.SITES.find(q => q.id === id); if (!s){ bad(`${id} is no dungeon.`); continue; } if (!D.SET[id]) bad(`${s.name} has no setting of its own.`); if (!s.land) bad(`${s.name} belongs to no land.`); const b = M.bossSpec(s); o.masters.push([id, b.name]); }
  for (const s of R.SITES) if (!s.dyn && !s.land && s.grade > 1){ const b = M.bossSpec(s); if (b && o.masters.some(q => q[1] === b.name)) bad(`${s.name} shares the master ${b.name} with a dungeon of ${K.name}.`); }
  { const P = await imp('sim/newplaces.js'), S = await imp('sim/sights.js'), of = k => D.PLACES.filter(p => p.kind === k).length;
    o.full = [['towns', of('town') + of('city') + of('port'), 2], ['villages', of('village'), 3], ['dungeons', sites.length, 24], ['sights', S.SIGHTS.filter(s => s.land === land).length, K.sights], ...ids.map(id => [`things to do at ${id}`, P.PLACE_SIGS.filter(q => q.place === id).length, 2])];
    if (new Set(sites.map(id => R.SITES.find(q => q.id === id)?.grade)).size < 4) bad(`The dungeons of ${K.name} are nearly all of one grade: nothing to come back for.`); }
  { const held = new Set([...W.PLACES, ...W.HIDDEN_PLACES, ...W.NORTH_PLACES].map(p => p.id)), n = {}; for (const s of R.SITES) n[s.id] = (n[s.id] || 0) + 1;
    for (const id of sites) if (held.has(id) || n[id] > 1) bad(`The dungeon ${id} has a place's or another dungeon's own key: a journey to one goes to the other.`); }
  if (!(DS.DOWNS.xp <= 1)) bad('A new land teaches more than the older dungeons: the pace would quicken.');
  for (const p of D.PLACES) if (p.pop > (CAP[p.kind] || 30)) bad(`${p.name} has ${p.pop} people (at most ${CAP[p.kind] || 30}).`);
  { const L = await imp('sim/life.js'), P = await imp('sim/newplaces.js'); for (const S of P.PLACE_SIGS) for (const k in S.need) if (!L.NEED_WHY[k]) bad(`${S.act} answers a need nobody has ("${k}"), so it is hardly ever chosen.`, 'src/sim/life.js'); }
  // the old quarrels: every one worn out by work that can really be done, and ended for good; the flock fair comes round
  { const S = await imp(K.sigs), TUNE = (await imp('sim/downsigs.js')).DOWNS_TUNE, QO = (await imp('sim/downsigs.js')).quarrelOf, [QS, SG] = K.pick(S), PL = await imp('sim/places.js'), g = at(K.rank), acts = new Set(SG.map(q => q.act)), at2 = 'src/' + K.sigs;
    for (const Q of QS){ for (const k of Q.helps) if (!acts.has(k)) bad(`The quarrel ${Q.id} waits for a thing nobody can do (${k}).`, at2); for (const k of [Q.a, Q.b]) if (!ids.includes(k)) bad(`The quarrel ${Q.id} is over a place that is not there (${k}).`, at2);
      (g.realm.pu || (g.realm.pu = {})).quar = {[Q.id]: TUNE.quarrel}; if (!QO(g, Q).done) bad(`The quarrel ${Q.id} never ends.`, at2); g.realm.pu.quar = {}; if (QO(g, Q).k !== 'on') bad(`The quarrel ${Q.id} is over before it began.`, at2); }
    const F0 = PL.FEASTS[K.feast]; if (!F0 || !SG.some(q => q.feast === K.feast)) bad(`The feast ${K.feast} is never held.`, at2); }
  for (const t of judge(o)) bad(t);
  if (!out.length) out.push(F('info', AREA, `${ids.length} places and ${sites.length} dungeons from rank ${K.rank}, a master each, one young guild at level ${o.guilds[0][0]}.`, K.at));
  return out; }
