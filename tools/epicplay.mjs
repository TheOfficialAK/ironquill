/* An epic played from the player's yes to its end, headless (iq-m5-187): a guild at the epic's band takes it on, travels
   to the trailhead, and plays every stage as the game does (scenes settled from their seeds and their time passed on
   the clock; each deep a real contract stepped tick by tick and settled; cards answered by the Charter's call).
   Prints the way walked, each stage's time, the budgets, wipes, and what it paid an hour against a contract's pace.
     node tools/epicplay.mjs [id] [seed] [party size 4|5|6] [founders 1|0] [level]
   The Company comes in the kit Companies usually bring at that level (usualKit below; run.js KIT_AT): since 453 a journey's
   foes have the strength of its level and no longer shrink to meet a party in plain starter gear, which stood for nobody
   who had walked the road there. KIT=plain sends it in starter gear, as before 459.
   The policing (tools/police/epics.mjs) calls play() from here. */
import { pathToFileURL } from 'node:url';
const imp = p => import(pathToFileURL(process.cwd() + '/' + p).href);

/* a Company in the kit usual at its level: its perks and path, and the best of what the game's own loot offers each hero
   (the Steward's reading, run.js fitGain), found until the Company reads as KIT_AT says Companies there do */
export function usualCompany(g, names, lv, seed, {RU, I, RNG, RE, G, PE, SU}){
  const own = names.filter(n => g.heroes[n]), read = () => RU.partyKit(RU.newRun({seed: 1, level: lv, grade: RE.gradeOfLevel(lv), floors: 1, guild: G.startOf(g, null, own), gen: RE.DUNGEON_GEN, know: {}, heard: [], growth: {}}));
  for (const n of own){ const h = g.heroes[n]; for (let l = ((h.perks || (h.perks = [])).length + 1)*10; l <= lv; l += 10) h.perks.push(PE.pickPerk(Object.assign({name: n}, h), l)); if (!h.sub) h.sub = SU.stewardSub(h); }
  const U = RU.usualKit(lv); let R = read();
  for (let k = 0; k < 40 && (R.off < U.off || R.def < U.def); k++){
    for (const n of own){ const h = g.heroes[n], K = I.lootKit(RNG.rng(RNG.hashSeed('epicplay', 'kit', n, seed, k)), h.cls, lv, RE.gradeOfLevel(lv));
      for (const [sl, it] of Object.entries(K)) if (it && RU.fitGain(Object.assign({name: n}, h), it, sl).gain > 0) h.gear[sl] = it; }
    R = read(); }
  return R; }

export async function play(o = {}){
  const id = o.id || 'karrow', seed = o.seed || 4100, n = o.n || 4;
  const SIM = await imp('tools/police/sim.mjs'), P = await SIM.player(seed), {g, M} = P;
  const EP = await imp('src/sim/epic.js'), RU = await imp('src/sim/run.js'), I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), H = await imp('src/sim/hall.js'), RE = await imp('src/sim/realm.js');
  const G = M.G, Tr = M.Tr, Co = M.Co, CT = M.Ct, CL = await imp('src/sim/classes.js');
  if (String(id).startsWith('own:')){ const n = id.slice(4); if (!g.heroes[n]){ g.heroes[n] = {cls: 'cleric', lv: 100, xp: 0, perks: [], traits: [], gear: {}, mood: .1, duty: 'party'}; Co.fixCompany(g).members.push(n); } for (const h of Object.values(g.heroes)) h.lv = 100; g.heroes[n].asc = {at: RE.dayNo(g), rank: 0, marks: []}; EP.fixEpics(g); }      // a hero's own quest (R9): at the height of their craft
  if (String(id).startsWith('echo:')){ const n = id.slice(5), EG = await imp('src/sim/endgame.js'), U = await imp('src/sim/unending.js'), Ee = EG.fixEnd(g); for (const [k] of EG.NEEDS) Ee.met[k] = 1; Ee.done = 1; g.clock = Math.max(g.clock || 0, 3*RE.DAY); U.unendingDay(g);
    for (const h of Object.values(g.heroes)) h.lv = 100; g.heroes[n].asc = {at: 1, rank: 10, marks: [], done: 1}; EP.fixEpics(g); }      // the echo at Ascension X (AS8)
  const CLB = String(id).startsWith('climb:') ? {way: id.slice(6), from: o.from || 1, mod: await imp('src/sim/climb.js'), U: await imp('src/sim/unending.js'), EG: await imp('src/sim/endgame.js')} : null;      // the Unending's climbs (R10)
  if (CLB){ const Ee = CLB.EG.fixEnd(g); for (const [k] of CLB.EG.NEEDS) Ee.met[k] = 1; Ee.done = 1; g.clock = Math.max(g.clock || 0, 3*RE.DAY); CLB.U.unendingDay(g); if (CLB.from > 1){ const U = CLB.U.fixUnending(g); U.bands = {[CLB.way]: Array.from({length: Math.floor((CLB.from - 1)/10)}, (_, i) => i + 1)}; } EP.fixEpics(g); }
  if (String(id).startsWith('own:') && process.env.OWNFAR){ g.realm.sites = g.realm.sites || {}; g.realm.sites.ash = Object.assign(g.realm.sites.ash || {}, {clears: 1}); if (process.env.OWNFAR === '10') g.realm.mythicIX = 3; g.realm.rank = 'S'; const d = Math.max(1, Math.floor((g.clock || 0)/RE.DAY)), y0 = d - ((d - 1) % 336); g.clock = (y0 + 280 + (d > y0 + 280 ? 336 : 0))*RE.DAY + RE.DAY*.3; (await imp('src/sim/ownquest.js')).registerOwn(g); }      /* (AS4, AS7: past the old ending, beyond the Hoarfast in Deepwinter and down into a mythic deep: OWNFAR=9 or 10) */
  const E0 = EP.EPICS[id], lv = o.level || (/^(own|echo):/.test(String(id)) || CLB ? 100 : E0.level + 2);
  for (const [nm, h] of Object.entries(g.heroes)){ h.lv = lv; h.xp = 0; h.gear = I.starterKit(RNG.rng(RNG.hashSeed('epicplay', nm, seed)), h.cls, lv - 1); }
  Object.assign(g.realm, {rank: ['F', 'E', 'D', 'C', 'B', 'A', 'S'][Math.min(6, E0.grade - 1)], renown: 90000}); g.gold = 400000;
  for (const r of Object.keys(H.ROOMS)) g.rooms[r] = Math.min(3, H.maxTier(r));
  // a Company of five or six (two more heroes join the founders), or one without founders (the policing's)
  const C = Co.fixCompany(g);
  if (n > 4 || o.founders === false){ const want = o.founders === false ? n : n - 4, cls = process.env.EPCLS ? process.env.EPCLS.split(',') : ['cleric', 'knight', 'rogue', 'bard', 'warlock', 'ranger'];
    for (let i = 0; i < want; i++){ const nm = ['Ysolde Marr', 'Corwin Dale', 'Tamsin Reeve', 'Hale Brennick', 'Ottilie Fenn', 'Jory Ash'][i]; g.heroes[nm] = {cls: cls[i % cls.length], lv, xp: 0, perks: [], traits: [], mood: 0, duty: 'party', gear: I.starterKit(RNG.rng(RNG.hashSeed('epicplay', nm)), cls[i % cls.length], lv - 1), joined: 1}; }
    const extra = Object.keys(g.heroes).filter(x => !C.members.includes(x)).slice(0, want);
    C.members = o.founders === false ? extra : C.members.concat(extra); }
  const PE = await imp('src/sim/people.js'), SU = await imp('src/sim/subclasses.js'), dress = () => usualCompany(g, C.members, lv, seed, {RU, I, RNG, RE, G, PE, SU});
  if ((o.kit || process.env.KIT) !== 'plain' && !o.drop) dress();      /* (o.drop: the Company sent in under-levelled goes in starter gear too, to be beaten, and is dressed once it has walked out) */
  const log = [], dull = [], rec = {wipes: 0, deeps: 0, deepT: 0, sceneT: 0, faults: [], stages: [], cards: [], clock0: 0};
  const xp0 = () => C.members.reduce((a, m) => a + (g.heroes[m] ? RE.xpNeed ? 0 : 0 : 0), 0);
  // the deeps, as main.js plays them: a real contract, stepped, then settled
  const deep = () => { const T = g.realm.trip, opts = EP.epicDeepOpts(g), gs = G.startOf(g, null, T.party);
    const run = RU.newRun(Object.assign({seed: T.seed, heard: [], know: {}, growth: {}, guild: gs}, opts)); run.ropts = opts; let k = 0;
    while (!run.result && k++ < 400000){ RU.step(run); if (run.door && run.state === 'run' && !run.doorPick) run.doorPick = 'in'; }
    if (!run.result) rec.faults.push(`a deep (${opts.name}) never ended`);
    if (run.allies){ rec.allied = (rec.allied || 0) + 1; rec.heads = run.heroes.length; rec.wings = (rec.wings || 0) + (run.levers || []).length; rec.allyGold = (rec.allyGold || 0) + (run.allyGold || 0); }
    H.tickHall(g, run.t, T.party); G.settle(g, run); EP.epicAfterDeep(g, run); rec.deeps++; rec.deepT += run.t;
    if (!run.result.won){ rec.wipes++; if (process.env.EPLOG) console.log((run.log || []).slice(-25).map(l => l.text || l[0] || l).join('\n'), '\nHEROES', run.heroes.map(h => `${h.name}:${h.cls}:${h.lv}:${h.downed ? 'D' : Math.round(h.hp)}`).join(' '), '\nFOES', run.foes.filter(f => f.alive).map(f => `${f.name}:${Math.round(f.hp)}/${Math.round(f.maxHp)}`).slice(0, 10).join(' ')); } log.push(`  deep ${opts.name}: ${run.result.won ? 'won' : 'lost'} in ${Math.round(run.t/60)} min (floors ${run.result.floors})`); };
  const advance = secs => { const before = g.realm.trip && g.realm.trip.phase; P.hooks.fits = null;
    // the trip's own step, with the epic's deeps played here (sim.mjs's advance plays only the realm's contracts)
    H.tickHall(g, secs, Co.awayNames(g));
    const day = RE.dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; M.Re.realmDay(g); M.To.townDay(g); M.Va.vaultDay(g); M.Fo.forgeDay(g); M.Ho.housesDay(g); M.Cu.cultDay(g); M.Ch.worldDay(g); M.St.stewardDay(g); }
    const hr = Math.floor(g.clock / RE.HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; Co.fixCompany(g); M.Rl.fixRelics(g); M.Sq.squadsHour(g, {}); M.Li.lifeHour(g); M.Ch.postHour(g, it => G.addToStash(g, it)); M.Ba.basesHour(g); M.Ri.rivalsHour(g); M.Ri.wallHour(g); }
    for (let i = 0; i < 6; i++){ const r = Tr.tripStep(g); if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip; if (T.phase === 'epic') deep(); else { const site = RE.siteById(T.site), op = Tr.contractOpts(g, site), gs = G.startOf(g, site, T.party), S = M.Aw.resolveContract(gs, op, T.seed, {}); S.ropts = op; H.tickHall(g, S.t, T.party); G.settle(g, S); Tr.tripBack(g); } } } };
  const E = EP.fixEpics(g);
  // heard of, asked, taken on
  for (let h = 0; h < 30 && !EP.epicHeard(g, id); h++) advance(RE.HOUR);
  // an epic of the high country keeps to its season (5A): the calendar moved on to its months first (iq-m5-219)
  for (let d = 0; d < 400 && !EP.inSeason(g, id); d++) g.clock += RE.DAY;
  const why = EP.epicReady(g, id); if (why.length){ for (let h = 0; h < 72 && EP.epicReady(g, id).length; h++) advance(RE.HOUR); }
  let said;
  if (CLB && CLB.from > 1){ const U = CLB.U.fixUnending(g), b = Math.floor((CLB.from - 1)/10); U.bands = {[CLB.way]: Array.from({length: b}, (_, i) => i + 1)}; }      /* (FROM past floor 1: the bands below it opened, R10 U9) */
  if (CLB){ g.realm.trip = {phase: 'home', place: CLB.U.FOOT_ID, party: C.members.slice(), carry: [], arrived: g.clock, restUntil: g.clock, readyAt: g.clock, why: 'rests at the Foot'};
    if (process.env.TOGETHER){ const WR = await imp('src/sim/waitroom.js'); for (const q of (g.realm.rivals || {}).list || []) for (const h of q.heroes || []) h.lv = lv;      /* (with other guilds beside the Company, R10 U6: TOGETHER=1, or 2 for two of them) */
      said = WR.hostClimb(g, CLB.way, CLB.from) || 'hosted'; if (process.env.TOGETHER === '2'){ const L = (g.realm.together.room || []).find(z => z.k === 'climb'), c = L && WR.inviteChoices(g, L.n)[0]; if (c) log.push('invite: ' + (WR.invite(g, L.n, c.id) || c.name)); } }
    else said = CLB.mod.startClimb(g, CLB.way, CLB.from) || 'climbing'; }
  else said = EP.answerEpic(g, true, id); log.push('take it on: ' + said);

  E.watching = true;
  // to the trailhead and into the epic
  for (let h = 0; h < 24*14 && !E.on; h++) advance(RE.HOUR/2);
  if (!E.on){ rec.faults.push(`the epic never began (${g.realm.trip.phase} at ${g.realm.trip.place || g.realm.trip.dest}; ${g.realm.trip.why || ''}; ${said})`); rec.dull = dull; return {log, rec, g}; }
  // (under-levelled for the journey itself: Osric takes it on only at his level, at the yes and again at the trailhead, so
  // the Company is brought down once it is under way, to see it beaten and carried back to a haven)
  if (o.drop) for (const m of C.members) if (g.heroes[m]) Object.assign(g.heroes[m], {lv: o.drop, xp: 0});
  rec.clock0 = g.clock; const xs0 = Object.fromEntries(C.members.map(m => [m, (g.heroes[m] || {}).lv])), ren0 = g.realm.renown, gold0 = g.gold;
  let lastEv = g.clock, prevKey = '', st0 = g.clock, si0 = -1; const STEP = 10;
  for (let t = 0; t < 400000 && E.on; t++){
    const O = E.on; if (O.si !== si0){ if (si0 >= 0) rec.stages.push({si: si0, name: (EP.EPICS[id].stages[si0] || {}).name, min: Math.round((g.clock - st0)/60)}); si0 = O.si; st0 = g.clock; }
    if (O.cur && O.cur.k === 'card' && !O.cur.answer){ rec.cards.push(O.cur.card + ':' + O.cur.def); EP.answerCard(g, o.leave && O.cur.card === 'stop' && O.cur.haven && !rec.left ? (rec.left = 'leave') : null); }
    // the director's promise: a stretch of a trek's leg with nothing in it stays under EPIC_TUNE.dull
    if (O.cur && O.cur.k === 'scene' && O.cur.kind === 'leg' && O.cur.o.id + O.cur.at !== prevKey){ prevKey = O.cur.o.id + O.cur.at; const B = O.cur.o.spec.beats.any; let gap = 0;
      const R = RU.newScene(O.cur.o); let last = 0; while (!R.result){ RU.sceneStep(R); const b = R.scene.beats[R.scene.bi]; if (b && b[0] !== 'walk' || R.inFight) last = R.t; else if (R.t - last > gap) gap = R.t - last; if (R.t > 400) break; }
      if (gap > EP.EPIC_TUNE.dull) dull.push(`${O.cur.o.title}: ${Math.round(gap)} s with nothing`); rec.sceneT += O.cur.time; }
    for (const f of EP.epicFaults(g)) rec.faults.push(f);
    if (process.env.SEGS && O.cur && O.cur !== rec._c){ rec._c = O.cur; console.log(`${Math.round((g.clock - rec.clock0))}s si ${O.si} ${O.cur.k} ${O.cur.kind || O.cur.card || ''} ${O.cur.time ? Math.round(O.cur.time) + 's' : ''} ${O.cur.until ? Math.round(O.cur.until - g.clock) + 's' : ''}`); }
    advance(STEP);
    // beaten again and again: after EPIC_TUNE.giveUp losses at one place the game walks the Company back out (iq-m5-333), and
    // the player TAKES IT ON again once it has rested; the pilot does the same, and fails only if three goes back in never
    // get through (a fair loss is the gear's and the stats' verdict, not a fault; a Company of six beaten four times by the
    // Gravecaller where the earlier code saw three, iq-m5-405). A guard still stops a Company beaten without end
    if (rec.wipes >= 12){ rec.faults.push(`beaten ${rec.wipes} times and carried back each time, never getting through`); break; }
    if (!E.on && !E.done[id] && !CLB && !rec.left && rec.wipes){ rec.backIn = (rec.backIn || 0) + 1;
      if (rec.backIn > 3){ rec.faults.push(`beaten ${rec.wipes} times, walked back out and took it on again ${rec.backIn - 1} times, never getting through`); break; }
      log.push(`  walked back out after ${rec.wipes} beatings; rests and takes it on again`); const r0 = g.clock;
      // (a Company sent in under the band is rightly refused until it has the level again, so it goes and earns it, and
      // its gear: this read as "never began" before 459. It comes back ready, against foes no stronger than it left)
      if (o.drop){ for (const m of C.members) if (g.heroes[m]) g.heroes[m].lv = Math.max(lv, g.heroes[m].lv || 1); dress(); }
      while (g.clock - r0 < RE.DAY || (EP.epicReady(g, id).length && g.clock - r0 < 14*RE.DAY)) advance(RE.HOUR);
      EP.answerEpic(g, true, id); for (let h = 0; h < 24*14 && !E.on; h++) advance(RE.HOUR/2);
      if (!E.on){ rec.faults.push(`taken on again after walking out, the epic never began (${g.realm.trip.phase} at ${g.realm.trip.place || g.realm.trip.dest})`); break; } }
    if (CLB && E.on && (EP.EPICS[id].stages[E.on.si] || {}).n > (o.upto || 12)){ log.push('  stopped at floor ' + EP.EPICS[id].stages[E.on.si].n); break; }
    if (rec.left && !E.on && !rec.back){ rec.back = true; log.push('  left for now at ' + (E.left[id] || {}).havenAt); EP.answerEpic(g, true, id); for (let h = 0; h < 96 && !E.on; h++) advance(RE.HOUR/2); log.push('  back in: ' + !!E.on); }
  }
  if (E.on && !CLB) rec.faults.push(`the epic never ended (stuck at stage ${E.on.si}, ${E.on.cur && E.on.cur.k})`);
  if (CLB) rec.climb = CLB.mod.climbRecords(g);
  if (si0 >= 0) rec.stages.push({si: si0, name: (EP.EPICS[id].stages[si0] || {}).name, min: Math.round((g.clock - st0)/60)});
  rec.hours = (g.clock - rec.clock0)/RE.HOUR; rec.realMin = (g.clock - rec.clock0)/1.5/60;
  rec.renown = g.realm.renown - ren0; rec.gold = g.gold - gold0; rec.done = !!E.done[id]; rec.dull = dull; rec.levels = C.members.map(m => `${m.split(' ')[0]} ${xs0[m]}→${(g.heroes[m] || {}).lv}`);
  rec.paid = (E.done[id] && g.realm.epics) ? null : null; rec.end = g.realm.trip.place; rec.feed = g.realm.feed.slice(-6).map(f => f.text);
  return {log, rec, g}; }

if (import.meta.url === pathToFileURL(process.argv[1]).href){
  const [id, seed, n, f, lv] = process.argv.slice(2);
  const t0 = Date.now(), R = await play({id: id || 'karrow', seed: +seed || 4100, n: +n || 4, founders: f !== '0', level: lv ? +lv : null, leave: process.env.LEAVE === '1', upto: +process.env.UPTO || 12, from: +process.env.FROM || 1});
  if (R.rec.climb) console.log('climb', JSON.stringify(R.rec.climb));
  if (R.rec.allied) console.log('together', JSON.stringify({floors: R.rec.allied, heads: R.rec.heads, levers: R.rec.wings, allyGold: R.rec.allyGold}));
  for (const l of R.log) console.log(l);
  const r = R.rec; console.log(`done ${r.done}, came out at ${r.end}; ${r.deeps} deeps, ${r.wipes} wipes; ${Math.round(r.hours)} game hours (${Math.round(r.realMin)} min at 1x)`);
  for (const s of r.stages) console.log(`  ${s.name}: ${s.min} clock min`);
  console.log('levels', r.levels.join(', ')); console.log(`renown +${r.renown}, gold +${r.gold}`); console.log('cards', r.cards.join(' '));
  if (r.dull.length) console.log('DULL', r.dull.join('; ')); if (r.faults.length) console.log('FAULTS', [...new Set(r.faults)].join('; '));
  for (const l of r.feed) console.log('  feed: ' + l); console.log(`(${Math.round((Date.now() - t0)/1000)} s)`);
}
