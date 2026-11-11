// Dungeons that fill up again and rumours that are sometimes wrong (iq-m5-188): plays fresh guilds for weeks the way the
// game does while you are away (as tools/continuity.mjs) and measures how often a cleared dungeon fills with new tenants,
// how often a tale is off (and from which sources), worse against better, and how often one is seen through.
// Usage: node tools/refill198.mjs [guilds=4] [days=90] [v]. Counts only: the lines themselves are the game's.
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
import { refillFaults } from '../src/sim/refill.js';
import { taleFaults } from '../src/sim/tales.js';

export function playGuild(seed, days, onContract){
  const g = newGuild(); g.realm.seed = seed; const know = {};
  const advance = secs => {
    tickHall(g, secs, awayNames(g));
    const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; realmDay(g); townDay(g); vaultDay(g); forgeDay(g); housesDay(g); cultDay(g); worldDay(g); stewardDay(g); }
    const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; fixCompany(g); fixRelics(g); seedRivalRelics(g); squadsHour(g, know); lifeHour(g); postHour(g, it => addToStash(g, it)); basesHour(g);
      rivalsHour(g); wallHour(g); raidHour(g, g.realm.lastHour, awayNames(g)); housesHour(g, awayNames(g)); }
    nameRivals(g);
    if (g.realm.request && g.clock > g.realm.request.until) answerRequest(g, charterAnswer(g), it => addToStash(g, it), () => null);
    for (let i = 0; i < 4; i++){ const r = tripStep(g); if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), opts = contractOpts(g, site), gs = startOf(g, site, T.party);
        const S = resolveContract(gs, opts, T.seed, know); S.ropts = opts; if (onContract) onContract(g, site, opts); tickHall(g, S.t, T.party); settle(g, S); tripBack(g); } }
  };
  const faults = [];
  while (dayNo(g) <= days){ advance(HOUR); if (g.realm.lastHour % 24 === 0) faults.push(...refillFaults(g), ...taleFaults(g)); }
  return {g, faults};
}

if (import.meta.url === `file://${process.argv[1]}`){
  const N = +(process.argv[2] || 4), DAYS = +(process.argv[3] || 90), V = process.argv[4] === 'v';
  const tot = {resettle: 0, fresh: 0, tenantContracts: 0, contracts: 0, tales: 0, firm: 0, offFirm: 0, offLoose: 0, worse: 0, better: 0, settled: 0, spot: 0, offSettled: 0, faults: 0};
  for (let k = 0; k < N; k++){
    const seed = 1000 + k*7919;
    const {g, faults} = playGuild(seed, DAYS, (g, site, opts) => { tot.contracts++; if (opts.monsters && g.realm.sites[site.id].fill && g.realm.sites[site.id].fill.k === 'new' && opts.monsters.list.some(m => m.fam === g.realm.sites[site.id].fill.fam)) tot.tenantContracts++; });
    tot.faults += faults.length; if (faults.length) console.log('faults', seed, [...new Set(faults)].slice(0, 6));
    for (const st of Object.values(g.realm.sites)) if (st.fill){ tot.resettle++; if (st.fill.k === 'new') tot.fresh++; }
    // the feed's tenants lines, to count resettlings that came and went
    const T = (g.realm.tales || {list: []}).list;
    for (const t of T){ tot.tales++; if (t.firm) tot.firm++; if (t.truth !== 'told'){ t.firm ? tot.offFirm++ : tot.offLoose++; t.truth === 'worse' ? tot.worse++ : tot.better++; }
      if (t.set != null && !t.gone){ tot.settled++; if (t.truth !== 'told') tot.offSettled++; if (t.spot) tot.spot++; } }
    if (V) console.log(seed, 'day', dayNo(g), 'rank', g.realm.rank, 'renown', g.realm.renown, 'gold', g.gold, 'tales', T.length, 'fills', Object.values(g.realm.sites).filter(s => s.fill).length);
  }
  const loose = tot.tales - tot.firm;
  console.log(`contracts ${tot.contracts}, with new tenants ${tot.tenantContracts}`);
  console.log(`resettled sites now ${tot.resettle}, by new tenants ${tot.fresh} (${tot.resettle ? Math.round(100*tot.fresh/tot.resettle) : 0}%)`);
  console.log(`tales ${tot.tales}: off ${loose ? Math.round(100*tot.offLoose/loose) : 0}% of ${loose} loose, ${tot.firm ? Math.round(100*tot.offFirm/tot.firm) : 0}% of ${tot.firm} firm; worse ${tot.worse} better ${tot.better}`);
  console.log(`settled ${tot.settled} (off ${tot.offSettled}, seen through ${tot.spot})`);
  console.log(tot.faults ? `${tot.faults} faults` : 'no faults');
}
