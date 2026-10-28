// The logic and continuity check (src/sim/continuity.js): plays fresh guilds hour by hour for weeks of game time, the
// way the game does while you are away (contracts by the summary model), and lists every break in the story.
// Usage: node tools/continuity.mjs [guilds=3] [days=30]. Must print "no breaks" before a release.
import { newGuild, startOf, settle } from '../src/sim/guild.js';
import { tickHall } from '../src/sim/hall.js';
import { tripStep, tripBack, contractOpts } from '../src/sim/trip.js';
import { siteById, realmDay, dayNo, DAY, HOUR } from '../src/sim/realm.js';
import { resolveContract } from '../src/sim/away.js';
import { townDay } from '../src/sim/town.js';
import { rivalsHour, wallHour, answerRequest, charterAnswer } from '../src/sim/rivals.js';
import { addToStash } from '../src/sim/guild.js';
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
import { snapshot, continuity, checkDelve } from '../src/sim/continuity.js';

const GUILDS = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 30);
const all = [];
for (let k = 0; k < GUILDS; k++){
  const g = newGuild(); g.realm.seed = 1000 + k*7919; const know = {};
  const advance = secs => {
    tickHall(g, secs, awayNames(g));
    const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; realmDay(g); townDay(g); vaultDay(g); forgeDay(g); housesDay(g); cultDay(g); worldDay(g); stewardDay(g); }
    const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; fixCompany(g); fixRelics(g); seedRivalRelics(g); squadsHour(g, know); lifeHour(g); postHour(g, it => addToStash(g, it));
      rivalsHour(g); wallHour(g); raidHour(g, g.realm.lastHour, awayNames(g)); housesHour(g, awayNames(g)); }
    nameRivals(g);
    if (g.realm.request && g.clock > g.realm.request.until) answerRequest(g, charterAnswer(g), it => addToStash(g, it), () => null);
    for (let i = 0; i < 4; i++){ const r = tripStep(g); if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), opts = contractOpts(g, site), gs = startOf(g, site, T.party);
        for (const b of checkDelve(g, T.party)) all.push(Object.assign({guild: k}, b));
        const S = resolveContract(gs, opts, T.seed, know); S.ropts = opts; tickHall(g, S.t, T.party); settle(g, S); tripBack(g); } }
  };
  let prev = snapshot(g);
  for (let h = 0; h < DAYS*24; h++){
    try { advance(HOUR); } catch (e){ all.push({guild: k, k: 'crash', text: e.stack.split('\n').slice(0, 3).join(' | '), day: dayNo(g)}); break; }
    for (const b of continuity(g, prev)) all.push(Object.assign({guild: k}, b));
    prev = snapshot(g);
  }
  const lv = Object.values(g.heroes).map(h => h.lv);
  console.log(`guild ${k}: day ${dayNo(g)}, ${g.contracts} contracts, levels ${lv.join('/')}, gold ${g.gold}, rank ${g.realm.rank}`);
}
if (!all.length) console.log('no breaks');
else { const by = {}; for (const b of all) (by[b.k] = by[b.k] || []).push(b);
  for (const [k, L] of Object.entries(by)){ console.log(`${k}: ${L.length}`); for (const b of L.slice(0, 4)) console.log(`   guild ${b.guild}, day ${b.day}${b.hour != null ? ` ${b.hour}:00` : ''}: ${b.text}`); }
  process.exitCode = 1; }
