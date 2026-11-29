// The great beasts on the long road (iq-m5-277): guilds played hour by hour (contracts by the summary model, hunts on the
// scene engine as the game plays them), started at a rank and level so the beasts come at once, with no input (the
// Steward answers every card). Prints what the beasts did, the hunts, the rivals' hunts, the replacements and continuity.
// node tools/beastroad277.mjs [guilds=2] [days=90] [rank=D] [level=36] [v=0]. Also used by tools/police/beasts277.mjs.
import { newGuild, startOf, settle, addToStash } from '../src/sim/guild.js';
import { tickHall } from '../src/sim/hall.js';
import { tripStep, tripBack, contractOpts } from '../src/sim/trip.js';
import { siteById, realmDay, dayNo, HOUR, RANKS, rankIndex, chart } from '../src/sim/realm.js';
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
import { snapshot, continuity } from '../src/sim/continuity.js';
import { basesHour } from '../src/sim/camps.js';
import { starterKit } from '../src/sim/items.js';
import { rng } from '../src/sim/rng.js';
import { fixBeasts, beastFaults } from '../src/sim/beasts.js';

export function playGuild(k, DAYS, o){
  o = o || {}; const g = newGuild(); g.realm.seed = (o.seed || 4100) + k*7919; const know = {};
  if (o.rank){ g.realm.rank = o.rank; g.realm.renown = RANKS[rankIndex(o.rank)][1] + 100; g.rooms.maproom = 3; chart(g); }
  if (o.level) for (const [n, h] of Object.entries(g.heroes)){ h.lv = o.level; h.gear = starterKit(rng(k*31 + n.length), h.cls, o.level); }
  if (o.setup) o.setup(g);      // (a caller's own guild: tools/graid298.mjs squads, iq-m5-353)
  const out = {g, breaks: [], hunts: [], cards: 0, maxLive: 0, log: [], renown: [], track: [], heroes0: Object.keys(g.heroes).length};
  const advance = secs => {
    tickHall(g, secs, awayNames(g));
    const daily = () => { const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; realmDay(g); townDay(g); vaultDay(g); forgeDay(g); housesDay(g); cultDay(g); worldDay(g); stewardDay(g); } }; daily();
    const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; fixCompany(g); fixRelics(g); seedRivalRelics(g); squadsHour(g, know); lifeHour(g); postHour(g, it => addToStash(g, it)); basesHour(g);
      rivalsHour(g); wallHour(g); raidHour(g, g.realm.lastHour, awayNames(g)); housesHour(g, awayNames(g)); }
    nameRivals(g);
    if (g.realm.request && g.clock > g.realm.request.until) answerRequest(g, charterAnswer(g), it => addToStash(g, it), () => null);
    for (let i = 0; i < 4; i++){ const T0 = g.realm.trip, hb = T0 && T0.hunt; const r = tripStep(g); const T1 = g.realm.trip;
      if (T1 && T1.lastHunt && (!out.hunts.length || out.hunts[out.hunts.length - 1] !== T1.lastHunt)) out.hunts.push(T1.lastHunt);
      if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), opts = contractOpts(g, site), gs = startOf(g, site, T.party);
        const S = resolveContract(gs, opts, T.seed, know); S.ropts = opts; tickHall(g, S.t, T.party); settle(g, S); tripBack(g); daily(); } }      /* (the day's round again once a contract's hours have carried the clock past midnight: the Cult's schemes come due by it, iq-m5-350) */
  };
  let prev = snapshot(g), asked = null;
  for (let h = 0; h < DAYS*24; h++){
    const rn0 = g.realm.renown; advance(HOUR); if (o.hook) o.hook(g);      // (a caller's hand each hour: tools/together291.mjs, iq-m5-291)
    const B = g.realm.beasts; if (B){ if (B.ask && B.ask !== asked){ asked = B.ask; out.cards++; } out.maxLive = Math.max(out.maxLive, B.list.filter(b => !b.gone).length); }
    if (B && h % 24 === 0) out.track.push({day: dayNo(g), beasts: B.list.map(b => ({id: b.id, kind: b.kind, region: b.region, phase: b.phase, gone: b.gone ? Object.assign({}, b.gone) : null, born: b.born, passed: b.passed, learned: b.learned, tier: b.tier}))});
    if (g.realm.renown - rn0 > 0 && g.realm.trip && g.realm.trip.lastHunt && g.realm.trip.lastHunt.day === dayNo(g)) out.renown.push(g.realm.renown - rn0);
    for (const b of continuity(g, prev)) out.breaks.push(b);
    for (const t of beastFaults(g)) out.breaks.push({k: 'beast', text: t});
    prev = snapshot(g); }
  out.B = fixBeasts(g); return out;
}
if (import.meta.url === `file://${process.argv[1]}`){
  const G = +(process.argv[2] || 2), D = +(process.argv[3] || 90), rank = process.argv[4] || 'D', lv = +(process.argv[5] || 36), v = +(process.argv[6] || 0);
  let breaks = 0;
  for (let k = 0; k < G; k++){ const t0 = Date.now(), o = playGuild(k, D, {rank, level: lv}), B = o.B;
    const mine = B.slain.filter(s => s.by === 'you'), theirs = B.slain.filter(s => s.by !== 'you');
    console.log(`guild ${k}: day ${dayNo(o.g)}, rank ${o.g.realm.rank}; beasts seen ${B.n}, alive ${B.list.filter(b => !b.gone).length}; cards ${o.cards}; hunts ${o.hunts.filter(h => h.k === 'beast').length} (won ${o.hunts.filter(h => h.k === 'beast' && h.won).length}), giants ${o.hunts.filter(h => h.k === 'giant').length}; slain by the guild ${mine.map(s => s.name).join(', ') || 'none'}; by rivals ${theirs.map(s => s.name + ' (' + s.by + ')').join(', ') || 'none'}; kinds learned ${JSON.stringify(B.kinds)}; ${((Date.now() - t0)/1000).toFixed(1)} s`);
    if (v) for (const e of B.log) console.log(`   day ${e.day}: ${e.text}`);
    breaks += o.breaks.length; for (const b of o.breaks.slice(0, +(process.env.ALL || 0) ? 1e9 : 6)) console.log(`   break: ${b.k}: ${b.text}`); }
  console.log(breaks ? `${breaks} breaks` : 'no breaks');
}
