// iq-m5-426, the new places on today's map (the user, 23 Dec: "more in each place and then new places simultaneously"):
// each is somewhere to go, not a picture on the map, and Sallowbar's lifting bridge (src/view/liftbridge.js) never lifts
// with anyone on it nor lets a barge touch it.
//   place   on the map, reached by the roads, its own building standing, its own pieces out of doors, a set piece for each act
//   pace    its lane off the realm's roads and itself marked late, so no dungeon opens by it nor squad reads its board for
//           being new (two lanes near the hall brought rank C a month forward before this was so), and the Steward takes the
//           Company to its fairs only once you have sent it there
//   breach  Breachwall's wall closes by what heroes lay there and never opens again, drawn in every stage (sim/newplaces.js breachOf)
//   market  The Halfspan's stalls stand on the bridge, each with ground before it that joins the town's streets
//   bridge  through ten barges with people crossing all the while: nobody on it off its bearings, no barge under it until it
//           is right up, everyone over in the end (they press on at the bank all the while, as the town's people do)
//   small   Orrinsrest's seven stands stand and its cloister can be walked; no small thing is a relic, by name or id
//   moot    the Guildmoot's tents as the realm has them: struck at war once told, up again with a truce, a Nemesis last and
//           never in the ring, the Cult never there, nothing written to the save; every tent's front, the ring and the fire
//           can be walked to
// Its canary (canary()): the same bridge with nobody held back must be caught.
import { F, ROOT } from './lib.mjs';
const A = 'the new places', AT = 'src/view/liftbridge.js', B = {x: 50, y: 38, w: 5, h: 6, ax: 'x', lift: true};
export async function crossing(LiftBridge, held = true){ const W = 78, H = 78, tiles = new Uint8Array(W*H).fill(1), T = (await import(ROOT + '/src/sim/dungeon.js')).T; tiles.fill(T.FLOOR);
  for (let y = 0; y < H; y++) for (let x = B.x; x < B.x + B.w; x++) if (y < B.y - 1 || y > B.y + B.h) tiles[y*W + x] = T.WATER;
  const walkers = new Map(), city = {walkers, stage: {acts: new Map()}, L: {d: {W, H, tiles}}}, L = new LiftBridge(city, B); L.need = []; L.recheck = () => {}; if (!held) L.hold = () => {};
  let n = 0, seed = 7, on = 0, hit = 0, up = 0, over = 0, worst = 0, was = 0; const r = () => (seed = (seed*1103515245 + 12345) % 2147483648)/2147483648;
  for (let t = 0, dt = 1/30; L.n < 11 && t < 2400; t += dt){
    if (r() < dt*.5){ const e = r() < .5; walkers.set(++n, {id: n, x: e ? 58.5 : 46.5, y: B.y + .5 + r()*5, to: e ? 46 : 59, sp: 1 + r()*.6, since: t}); }
    for (const w of walkers.values()){ w.px = w.x; w.py = w.y; w.x += Math.sign(w.to - w.x)*w.sp*dt; if (Math.abs(w.to - w.x) < .1){ over++; worst = Math.max(worst, t - w.since); walkers.delete(w.id); } }
    L.tick(dt); if (L.k > 0 && [...walkers.values()].some(w => L.on(w.x, w.y))) on++;
    const Q = L.barge; if (Q && L.k < 1 && Q.y + 6 > B.y - 1 && Q.y < B.y + B.h + 1) hit++; if (L.k === 1 && was < 1) up++; was = L.k; }
  return {on, hit, up, over, worst, barges: L.n}; }
export const canary = async () => { const { LiftBridge } = await import(ROOT + '/' + AT), q = await crossing(LiftBridge, false); return q.on ? [F('error', A, 'People on the bridge as it lifts.', AT)] : []; };
/* a realm of eight guilds: an ally, a Nemesis, one with a raid planned on the hall, one our warband rides on, one out, the Cult */
export function mootFaults(tents, spar){ const out = [], Q = (id, stand, o = {}) => ({id, name: 'Guild ' + id, alive: true, stand, banner: {cols: ['#111', '#222']}, ...o});
  const G = (o = {}) => ({clock: 90000, realm: {seed: 7, rivals: {list: [Q(1, 80), Q(2, -90), Q(3, -30), Q(4, 0), Q(5, 10, {trip: {end: 99999}}), Q(6, 0, {alive: false}), Q(7, 0, {cult: true})]}, together: {pacts: [{id: 1}]}, raids: {}, war: {}, ...o}});
  const at = (g, id) => tents(g).find(t => t.id === id), base = G(), was = JSON.stringify(base), all = tents(base);
  if (JSON.stringify(base) !== was) out.push('Looking at the field changes the save.'); if (at(base, 7) || at(base, 6)) out.push('The Cult or a guild that is gone has a tent on the field.');
  if (all[0].id !== 1 || all[all.length - 1].id !== 2) out.push('The ally is not nearest or the Nemesis is not at the far edge.'); if (spar(base).some(t => t.id === 2)) out.push('A Nemesis steps into the ring.');
  if (all.some(t => t.look === 2)) out.push('A tent is struck with no war told.'); if (at(base, 5).look !== 1) out.push('A guild that is out keeps an open tent.');
  if (at(G({raids: {plan: {by: 3}}}), 3).look !== 2) out.push('A guild whose raid on the hall is told still camps on the field.'); if (at(G({war: {band: {by: 4}}}), 4).look !== 2) out.push('The guild our warband rides on still camps on the field.');
  if (at(G({war: {log: [{ours: 1, by: 4, at: 90000 - 1800}]}}), 4).look !== 2 || at(G({war: {log: [{ours: 1, by: 4, at: 90000 - 3*1800}]}}), 4).look === 2) out.push('A tent does not come back two days after a raid.');
  if (at(G({war: {log: [{ours: 1, by: 4, at: 89000}], truce: {4: 99999}}}), 4).look === 2) out.push('A truce does not bring the tent back.'); return out; }
const F0 = (l, t) => F(l, A, t, 'src/sim/puhooks.js');
/* the word from Barefold's watch: the Cult's own two marches heard sooner and nobody else's */
export async function barefoldWord(imp){ const out = [], H = await imp('sim/puhooks.js'), N = await imp('sim/newplaces.js'), CU = await imp('sim/cult.js'), WN = await imp('sim/cultwarn.js'), GU = await imp('sim/guild.js'), CH = await imp('sim/changes.js');
  const mk = word => { const g = GU.newGuild(); CU.fixCult(g); g.clock = 60*1800 + 6*75; g.realm.lastDay = 60; g.realm.rankIdx = 3; if (word) (g.realm.pu = g.realm.pu || {}).word = {from: 59, until: 63}; return g; };
  if (H.coldWord(mk(false)) || H.coldWord({realm: {}, clock: 0})) out.push('An older save has word from Barefold.'); if (!H.coldWord(mk(true))) out.push('The word from Barefold is never heard.');
  { const g = mk(true); g.clock += 4*1800; if (H.coldWord(g)) out.push('The word from Barefold never runs out.'); g.clock -= 4*1800; g.realm.cult.broken = 1; if (N.cultMood(g) !== 'gone') out.push('A broken Cult still marches on Barefold.'); }
  const src = await import('fs').then(q => q.readFileSync(ROOT + '/src/sim/vault.js', 'utf8')); if (/coldWord/.test(src)) out.push('Barefold hears of raids the Cult does not make.');
  return out; }
export async function data(){ const out = [], bad = (t, at) => out.push(F('error', A, t, at || 'src/sim/newplaces.js')), imp = p => import(ROOT + '/src/' + p);
  const N = await imp('sim/newplaces.js'), W = await imp('sim/world.js'), C = await imp('sim/company.js'), R = await imp('sim/realm.js'), CM = await imp('view/citymap.js'), S4 = await imp('view/townstage4.js'), { LiftBridge } = await imp('view/liftbridge.js');
  for (const id of N.NEW_PLACE_IDS){ const P = W.PLACES.find(p => p.id === id); if (!P){ bad(`${id} is not on the map.`); continue; }
    const way = C.pathBetween('hall', id); if (!way || way.length < 2) bad(`No road reaches ${P.name}.`);
    if (!P.late || R.ROADS.some(w => w.includes(P.node))) bad(`${P.name} is drawn on by the realm's older draws: the pace moves with it.`, 'src/sim/world.js');
    { const g = Object.assign((await imp('sim/guild.js')).newGuild(), {life: {places: {}}}), PL = await imp('sim/places.js'); let was = 0, now = 0; for (let d = 0; d < 900 && !now; d++){ g.clock = d*1800; g.realm.lastHour = d*24; if (!PL.feastsAhead(g.realm.seed, d*24, 48).some(q => q.place === id)) continue;
        const goes = () => ['hall', 'town', 'millbrook', 'thornby', 'highmoor', 'ashcombe', 'saltmere', 'reedmarsh', 'cinderhold', 'fenwick', 'withyholme', 'turfstead', 'breachwall', 'merchantsrise'].some(at => { const F = C.stewardFeast(g, at); return !!F && !F.here && F.q.place === id; }); g.life.places[id] = {visits: 0}; if (goes()) was++; g.life.places[id] = {visits: 1}; if (goes()) now++; }
      if (was) bad(`The Steward takes the Company to ${P.name} before you ever sent it there.`, 'src/sim/company.js'); if (!now) bad(`The Steward never goes back to ${P.name} for its fairs.`, 'src/sim/company.js'); }
    const L = CM.buildCity(id); for (const b of new Set(N.NEW_SIGS.filter(q => q.place === id).map(q => q.bld))) if (!L.bld.some(q => q.svc === b)) bad(`${P.name} has no ${b}.`, 'src/view/citymap.js');
    if (!L.objs.some(o => /^px_/.test(o.type) && !o.in)) bad(`${P.name} has nothing of its own out of doors.`, 'src/view/citymap.js');
    for (const q of N.NEW_SIGS.filter(q => q.place === id)) if (!S4.NORTH_STAGE[q.act]) bad(`${q.name} at ${P.name} has nothing to watch.`, 'src/view/townstage4.js'); }
  { const L = CM.buildCity('barefold'), n = (id, i) => L.objs.filter(o => o.type === id && !!o.in === !!i).length, F = L.fold; if (!F || n('px_ashpale') < 8 || !n('px_altaroven') || !n('px_shoerack') || n('px_coldlamp') < 2 || n('px_shoeshelf', 1) < 2) bad(`Barefold is short of its fence, its oven or its shoes (${n('px_ashpale')} lengths, ${n('px_altaroven')} ovens, ${n('px_shoerack')} racks, ${n('px_coldlamp')} lamps, ${n('px_shoeshelf', 1)} shelves).`, 'src/view/citymap.js'); out.push(...(await barefoldWord(imp)).map(t => F0('error', t)));
    if (F){ const c = new CM.CityMap('barefold'), g = Object.assign((await imp('sim/guild.js')).newGuild(), {}); (await imp('sim/cult.js')).fixCult(g); c.ready = true; const seen = {}; for (const [k, threat, broken] of [['quiet', 0, null], ['bold', 80, null], ['gone', 80, 1]]){ seen[k] = 0; for (let d = 30; d < 38; d++){ g.clock = d*1800 + 23*75; g.realm.cult.threat = threat; g.realm.cult.broken = broken; c.sync(g, new Set()); c.cam = c.L.square.slice(); c.setWin(); const w = c.walkers.get('cwatch'); w.bgone = true; w.shy = null; c.hour = 23; c.g = g; if (c.coldWatcher(w)) seen[k]++; } g.clock = 30*1800 + 12*75; }
      if (!seen.bold || seen.bold > 7 || seen.quiet || seen.gone) bad(`Somebody stands by Barefold's trees on ${seen.bold} of eight nights while the Cult is bold, ${seen.quiet} while it is quiet, ${seen.gone} once it is broken.`, 'src/view/citymap.js'); } }
  { const g = {realm: {pu: {breach: {n: 0}}}}, B = N.NEW_TUNE.breach, seen = new Set(); let last = -1; for (let n = 0; n <= B.full + 3; n++){ g.realm.pu.breach.n = n; const s = N.breachOf(g).stage; if (s < last) bad('The breach at Breachwall opens again.'); last = s; seen.add(s); }
    if (last !== B.stages || seen.size !== B.stages + 1) bad(`The breach is drawn in ${seen.size} stages and ends at ${last}.`); if (N.breachOf({}).stage !== 0) bad('An older save has the breach half closed.'); if (!CM.buildCity('breachwall').breach) bad('Breachwall has no breach.', 'src/view/citymap.js'); }
  { const g = {realm: {pu: {dig: {n: 0}}}}, B = N.NEW_TUNE.dig, seen = new Set(); let last = -1; for (let n = 0; n <= B.full + 3; n++){ g.realm.pu.dig.n = n; const s = N.digOf(g).stage; if (s < last) bad('The hill falls back on the buried house.'); last = s; seen.add(s); }
    if (last !== B.stages || seen.size !== B.stages + 1) bad(`The buried house is drawn in ${seen.size} stages and ends at ${last}.`); if (N.digOf({}).stage !== 0) bad('An older save has the buried house half dug out.');
    const T = CM.buildCity('turfstead'), M = CM.buildCity('merchantsrise'), n = (L, id) => L.objs.filter(o => o.type === id && !o.in).length; if (!T.dig || n(T, 'px_turfhouse') < 3 || !n(T, 'px_goatfold')) bad('Turfstead is short of its hill, its buried house or its fold.', 'src/view/citymap.js');
    if (n(M, 'px_villa') < 3 || !n(M, 'px_longpool') || !n(M, 'px_feasttable') || !n(M, 'px_easel')) bad('Merchants\' Rise is short of its villas or its garden.', 'src/view/citymap.js'); }
  { const L = CM.buildCity('halfspan'), d = L.d, T = (await imp('sim/dungeon.js')).T, S = L.span, q = [Math.floor(L.gate[1])*d.W + Math.floor(L.gate[0])], D = new Uint8Array(d.W*d.H); D[q[0]] = 1; for (let h = 0; h < q.length; h++) for (const e of [1, -1, d.W, -d.W]){ const j = q[h] + e; if (j >= 0 && j < D.length && !D[j] && d.tiles[j] === T.FLOOR && !d.block[j]){ D[j] = 1; q.push(j); } }
    if (!S || S.stalls.length < 5) bad(`The Halfspan has ${S ? S.stalls.length : 0} stalls on its bridge.`, 'src/view/citymap.js'); else for (const [who, k] of [['buyer', 'front'], ['keeper', 'back']]) if (S.stalls.some(b => !D[Math.floor(b[k][1])*d.W + Math.floor(b[k][0])])) bad(`A stall on The Halfspan has no way to its ${who}'s side.`, 'src/view/citymap.js'); }
  { const T = (await imp('sim/dungeon.js')).T, M = await imp('sim/moot.js'), O = CM.buildCity('orrinsrest'), K = CM.buildCity('guildmoot'), n = (L, id, i) => L.objs.filter(o => o.type === id && !!o.in === !!i).length;
    const far = (L, at) => { const d = L.d, q = [Math.floor(L.gate[1])*d.W + Math.floor(L.gate[0])], D = new Uint8Array(d.W*d.H); D[q[0]] = 1; for (let h = 0; h < q.length; h++) for (const e of [1, -1, d.W, -d.W]){ const j = q[h] + e; if (j >= 0 && j < D.length && !D[j] && d.tiles[j] === T.FLOOR && !d.block[j]){ D[j] = 1; q.push(j); } } return at.filter(([x, y]) => !D[Math.floor(y)*d.W + Math.floor(x)]).length; };
    if (!O.garth || !n(O, 'px_orrinrest') || n(O, 'px_cloisterwalk') < 5 || n(O, 'px_reliquary', 1) < 7) bad('Orrinsrest is short of its cloister or its stands.', 'src/view/citymap.js'); else if (far(O, O.garth.walk)) bad('The keepers of Orrinsrest cannot walk their round.', 'src/view/citymap.js');
    if (!K.moot || K.moot.pitches.length < M.MOOT.tents + 1 || n(K, 'px_moottent') < 7 || n(K, 'px_pell') < 3 || !n(K, 'px_mootfire')) bad('The Guildmoot is short of its tents, its ring or its fire.', 'src/view/citymap.js'); else if (far(K, K.moot.pitches.flatMap(p => p.front).concat([K.moot.ring]))) bad('A tent or the ring at the Guildmoot cannot be walked to.', 'src/view/citymap.js');
    const RL = (await imp('sim/relics.js')).RELICS, names = new Set((Array.isArray(RL) ? RL : Object.values(RL)).map(q => String(q.name).toLowerCase())), ids = new Set(Array.isArray(RL) ? RL.map(q => q.id) : Object.keys(RL));
    if (N.SMALL_THINGS.some(q => names.has(q[0].toLowerCase()) || names.has(q[0].replace(/^the /, '').toLowerCase()) || ids.has(q[0]))) bad('A small thing at Orrinsrest is one of the realm\'s relics.');
    for (const t of mootFaults(M.mootTents, M.sparTents)) bad(t, 'src/sim/moot.js');
    if (!mootFaults(g => M.mootTents(g).map(t => ({...t, look: 0})), M.sparTents).length) bad('A field where a guild at war still camps passed: this check no longer sees it.', 'src/sim/moot.js'); }
  /* the Company living real hours in each of them (sim/life.js lifeHour), its rivals settled as the game has them: every act played, nothing thrown, plain words */
  { const g = (await imp('sim/guild.js')).newGuild(), LI = await imp('sim/life.js'), seen = new Set(); g.clock = 1800*3; (await imp('sim/rivals.js')).freshRivals(g.realm);
    for (const place of N.NEW_PLACE_IDS){ g.realm.trip = {phase: 'home', place, party: Object.keys(g.heroes).slice(0, 4), arrived: g.clock, readyAt: 1e12, restUntil: 1e12}; const n0 = (g.realm.feed || []).length;
      try { for (let h = 0; h < 24*10; h++){ g.clock += 75; LI.lifeHour(g); for (const a of Object.values(g.life.acts || {})) if (a && a.id) seen.add(a.id); } } catch (e){ bad(`Ten days in ${place} stop the game: ${e.message}.`, 'src/sim/life.js'); }
      if (/undefined|NaN|\[object/.test(JSON.stringify((g.realm.feed || [])))) bad(`Ten days in ${place} leave broken words in the feed.`); }
    { const M = await imp('sim/moot.js'), c = new CM.CityMap('guildmoot'); g.realm.trip.place = 'hall'; g.clock = Math.ceil(g.clock/1800)*1800 + 22*75; const S = M.mootTents(g)[2]; (g.realm.war = g.realm.war || {}).log = [{ours: 1, by: S.id, at: g.clock}]; c.sync(g, new Set()); c.ready = true; c.cam = c.L.square.slice(); c.setWin(); c.tick(g, 1/30);
      const lit = c.L.d.olights.filter(q => q.o && q.o.moot != null && !q.off), dark = lit.filter(q => !(m => m && m.look < 2)(c.mootAt(g, q.o.moot))); if (dark.length || lit.length < 4) bad(`At night the Guildmoot has ${lit.length} tent lamps lit, ${dark.length} of them where no tent stands.`, 'src/view/citymap.js'); }
    const miss = N.NEW_SIGS.filter(q => !seen.has(q.act)).map(q => q.act); if (miss.length) out.push(F('warn', A, `Ten days in each: never seen ${miss.join(', ')}.`, AT)); }
  out.push(...(await (await import('./townlife.mjs')).perform({places: ['orrinsrest'], only: ['smallairing', 'smallvigil'], here: true})), ...(await (await import('./townlife.mjs')).perform({places: ['guildmoot'], only: ['mootring', 'mootfire'], here: true})), ...(await (await import('./townlife.mjs')).perform({places: ['barefold'], only: ['altarbread', 'coldwatch'], here: true})));
  out.push(...(await (await import('./townlife.mjs')).perform({places: ['breachwall'], only: ['breachlay', 'wallwatch'], here: true})), ...(await (await import('./townlife.mjs')).perform({places: ['halfspan'], only: ['spansalvage', 'spanlamp'], here: true})),
    ...(await (await import('./townlife.mjs')).perform({places: ['turfstead'], only: ['digout', 'herddown'], here: true})), ...(await (await import('./townlife.mjs')).perform({places: ['merchantsrise'], only: ['feastwatch', 'portraitsit'], here: true})));
  const q = await crossing(LiftBridge); if (q.on) bad(`Someone was on the lifting bridge off its bearings (${q.on} frames).`, AT); if (q.hit) bad(`A barge met the bridge before it was up (${q.hit} frames).`, AT);
  if (q.up < 9) bad(`The bridge went right up ${q.up} times for ${q.barges} barges.`, AT); if (q.worst > 60) bad(`Someone took ${q.worst.toFixed(0)} s to cross.`, AT);
  out.push(F('info', A, `${N.NEW_PLACE_IDS.length} places; ${q.up} barges under the bar, ${q.over} people over it, the longest wait and walk ${q.worst.toFixed(0)} s.`, AT));
  if (!(await canary()).length) bad('A bridge that lifts with people on it passed: this check no longer sees it.', AT); return out; }
if (process.argv[1] && process.argv[1].endsWith('newplaces426.mjs')) for (const f of await data()) console.log(f.level || f.sev || '', f.text || JSON.stringify(f));
