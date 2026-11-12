/* The long road with and without epics, measured roughly (iq-m5-219, E8). One fresh guild played the way the balance
   harness plays (tools/balance.mjs: contracts by the summary model, everything else as main.js has it), and the epics as
   the game plays them while watched (an epic's deeps real contracts, its scenes on the clock): "with" takes every epic
   Osric offers (the player always watching, every card left to the Charter's call); "without" never begins one, the
   story's journeys stepped over at once so the story runs as it did before them. Prints, every block of days: the
   Company's level, rank, renown, the story's acts done and the epics done.
     node tools/epicroad219.mjs [days] [seed] [with|without|both] [block]
   Rough on purpose (the user, 4 Nov: balance is meant to be roughly right). */
import { pathToFileURL } from 'node:url';
import { newGuild, startOf, settle, addToStash } from '../src/sim/guild.js';
import { tickHall } from '../src/sim/hall.js';
import { tripStep, tripBack, contractOpts } from '../src/sim/trip.js';
import { siteById, realmDay, dayNo, HOUR } from '../src/sim/realm.js';
import { resolveContract } from '../src/sim/away.js';
import { townDay } from '../src/sim/town.js';
import { rivalsHour, wallHour, answerRequest, charterAnswer } from '../src/sim/rivals.js';
import { lifeHour } from '../src/sim/life.js';
import { worldDay, postHour } from '../src/sim/changes.js';
import { raidHour, vaultDay } from '../src/sim/vault.js';
import { forgeDay } from '../src/sim/forge.js';
import { stewardDay } from '../src/sim/steward.js';
import { housesDay, housesHour } from '../src/sim/houses.js';
import { cultDay } from '../src/sim/cult.js';
import { nameRivals } from '../src/sim/names.js';
import { awayNames, fixCompany } from '../src/sim/company.js';
import { squadsHour } from '../src/sim/squads.js';
import { fixRelics, seedRivalRelics } from '../src/sim/relics.js';
import { basesHour } from '../src/sim/camps.js';
import { newRun, step } from '../src/sim/run.js';
import * as EP from '../src/sim/epic.js';

export function road(o = {}){
  const days = o.days || 1200, epics = o.epics !== false, block = o.block || 200, t0 = Date.now();
  const g = newGuild(); g.realm.seed = o.seed || 4100; const know = {}, E = EP.fixEpics(g), out = []; let epicH = 0, deepT = 0;
  const deep = () => { const T = g.realm.trip, opts = EP.epicDeepOpts(g), gs = startOf(g, null, T.party);
    const run = newRun(Object.assign({seed: T.seed, heard: [], know: {}, growth: {}, guild: gs}, opts)); run.ropts = opts; let k = 0;
    while (!run.result && k++ < 400000){ step(run); if (run.door && run.state === 'run' && !run.doorPick) run.doorPick = 'in'; }
    tickHall(g, run.t, T.party); settle(g, run); EP.epicAfterDeep(g, run); deepT += run.t; };
  const advance = secs => {
    tickHall(g, secs, awayNames(g));
    const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; realmDay(g); townDay(g); vaultDay(g); forgeDay(g); housesDay(g); cultDay(g); worldDay(g); stewardDay(g); }
    const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; fixCompany(g); fixRelics(g); seedRivalRelics(g);
      squadsHour(g, know); lifeHour(g); postHour(g, it => addToStash(g, it)); basesHour(g); rivalsHour(g); wallHour(g); raidHour(g, g.realm.lastHour, awayNames(g)); housesHour(g, awayNames(g)); }
    nameRivals(g);
    if (g.realm.request && g.clock > g.realm.request.until) answerRequest(g, charterAnswer(g), it => addToStash(g, it), () => null);
    for (let i = 0; i < 4; i++){ const r = tripStep(g); if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip; if (T.phase === 'epic'){ deep(); continue; }
        const site = siteById(T.site), opts = contractOpts(g, site), gs = startOf(g, site, T.party), S = resolveContract(gs, opts, T.seed, know); S.ropts = opts;
        tickHall(g, S.t, T.party); settle(g, S); tripBack(g); } } };
  const lv = () => { const m = fixCompany(g).members; return Math.round(m.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, m.length)); };
  const acts = () => [1, 2, 3, 4, 5].filter(k => ((g.arcs || {}).done || {})['main' + k]).length;
  let next = block;
  for (let d = 1; d <= days; d++){
    for (let h = 0; dayNo(g) < d + 1 && h < 48; h++){
      if (epics){ E.watching = true; if (E.ask && !E.ask.answer) EP.answerEpic(g, true, E.ask.id); if (E.on && E.on.cur && E.on.cur.k === 'card' && !E.on.cur.answer) EP.answerCard(g, null); }
      else { E.watching = false; if (E.ask) EP.answerEpic(g, false, E.ask.id); for (const st of Object.values((g.arcs || {}).on || {})) if (st && st.epic && !E.done[st.epic]){ E.done[st.epic] = dayNo(g); E.skipped = Object.assign({}, E.skipped, {[st.epic]: 1}); } }
      const on = !!E.on; advance(HOUR); if (on) epicH++; }
    if (o.onDay) o.onDay(g, d, E);      // (a watcher's hook: tools/storyroad272.mjs)
    if (d >= next){ next += block; out.push({day: d, lv: lv(), rank: g.realm.rank, renown: Math.round(g.realm.renown || 0), acts: acts(), epics: Object.keys(E.done).filter(id => !(E.skipped || {})[id]).join(' ') || '-'}); } }
  return {rows: out, epicHours: epicH, deepMin: Math.round(deepT/60), secs: Math.round((Date.now() - t0)/1000)}; }

if (import.meta.url === pathToFileURL(process.argv[1]).href){
  const [d, s, w, b] = process.argv.slice(2), modes = w === 'with' ? [true] : w === 'without' ? [false] : [true, false];
  for (const m of modes){ const R = road({days: +d || 1200, seed: +s || 4100, epics: m, block: +b || 200});
    console.log(`${m ? 'WITH epics' : 'WITHOUT epics'} (seed ${s || 4100}): about ${R.epicHours} hours on epics, ${R.deepMin} min of their deeps; ${R.secs} s`);
    for (const r of R.rows) console.log(`  day ${r.day}: level ${r.lv}, rank ${r.rank}, renown ${r.renown.toLocaleString('en')}, acts done ${r.acts}, epics done: ${r.epics}`); } }
