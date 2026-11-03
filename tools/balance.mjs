// The balance harness: plays fresh guilds for weeks of game time the way the game does while you are away (contracts by
// the summary model, everything else as in main.js) and reports the pace: levels, rank, renown, contracts won and lost
// by grade, and where the gold comes from and goes, every 10 days.
// Usage: node tools/balance.mjs [guilds=6] [days=60]  (CARE=Push plays under that Charter's care)
import { newGuild, startOf, settle, addToStash } from '../src/sim/guild.js';
import { tickHall } from '../src/sim/hall.js';
import { tripStep, tripBack, contractOpts } from '../src/sim/trip.js';
import { siteById, realmDay, dayNo, HOUR, rankIndex } from '../src/sim/realm.js';
import { resolveContract } from '../src/sim/away.js';
import { townDay } from '../src/sim/town.js';
import { rivalsHour, wallHour, answerRequest, charterAnswer } from '../src/sim/rivals.js';
import { lifeHour } from '../src/sim/life.js';
import { worldDay, postHour } from '../src/sim/changes.js';
import { raidHour, vaultDay } from '../src/sim/vault.js';
import { forgeDay } from '../src/sim/forge.js';
import { stewardDay, allBooks } from '../src/sim/steward.js';
import { housesDay, housesHour } from '../src/sim/houses.js';
import { cultDay } from '../src/sim/cult.js';
import { nameRivals } from '../src/sim/names.js';
import { awayNames, fixCompany } from '../src/sim/company.js';
import { squadsHour } from '../src/sim/squads.js';
import { fixRelics, seedRivalRelics } from '../src/sim/relics.js';
import { basesHour } from '../src/sim/camps.js';
import { HOUSE_TUNE, members as householdOf, householdWages, hhFx, beds } from '../src/sim/household.js';
import { upkeepDue } from '../src/sim/steward.js';
import { hallStage } from '../src/sim/hallgrid.js';
if (process.env.NOHH) HOUSE_TUNE.off = true;      // the before: no household (sim/household.js)

const GUILDS = +(process.argv[2] || 6), DAYS = +(process.argv[3] || 60), STEP = +(process.argv[4] || 10);
const KEYS = ['contracts', 'squads', 'life', 'post', 'trips', 'hall', 'days', 'steward', 'raids', 'requests', 'bases'];
const rows = [];      // per checkpoint, summed over guilds
const hours = {};     // where the Company's hours go, over all guilds and days
const GEAR = {co: 0, home: 0, held: 0};      // iq-m5-092: hours the Company sat at rest held only by its gear being mended (T.gearWait), of its hours at rest; squads' formings put off by gear (sim/squads.js __IQ_GEARSKIP)
globalThis.__IQ_GEARSKIP = {n: 0};
const HHS = [];       // the household per guild: size, wages, savings
const SITELOG = {};  // SITELOG=1: where the Company's contracts were taken (site: contracts, won), all guilds
for (let k = 0; k < GUILDS; k++){
  const g = newGuild(); g.realm.seed = 2000 + k*7919; const know = {}; if (process.env.CARE) g.charter.care = process.env.CARE;      // CARE=Push|Balanced|Protect (iq-m5-069: the smith's detour)
  const flow = Object.fromEntries(KEYS.map(q => [q, {in: 0, out: 0}]));
  const track = (key, fn) => { const a = g.gold; fn(); const d = g.gold - a; if (d > 0) flow[key].in += d; else flow[key].out -= d; };
  const byGrade = {}; const HS = HHS[k] = {upkeep: 0};
  const advance = secs => {
    track('hall', () => tickHall(g, secs, awayNames(g)));
    const day = dayNo(g); if (g.realm.lastDay !== day){ g.realm.lastDay = day; track('days', () => { realmDay(g); townDay(g); vaultDay(g); forgeDay(g); housesDay(g); cultDay(g); worldDay(g); }); track('steward', () => stewardDay(g)); }
    const hr = Math.floor(g.clock / HOUR); if (g.realm.lastHour == null) g.realm.lastHour = hr - 1;
    for (let i = 0; g.realm.lastHour < hr && i < 48; i++){ g.realm.lastHour++; fixCompany(g); fixRelics(g); seedRivalRelics(g);
      track('squads', () => squadsHour(g, know)); track('life', () => lifeHour(g)); track('post', () => postHour(g, it => addToStash(g, it))); track('bases', () => basesHour(g));
      rivalsHour(g); wallHour(g); track('raids', () => raidHour(g, g.realm.lastHour, awayNames(g))); housesHour(g, awayNames(g)); }
    nameRivals(g);
    if (g.realm.request && g.clock > g.realm.request.until) track('requests', () => answerRequest(g, charterAnswer(g), it => addToStash(g, it), () => null));
    for (let i = 0; i < 4; i++){ let r; track('trips', () => { r = tripStep(g); }); if (!r) break;
      if (r === 'delve'){ const T = g.realm.trip, site = siteById(T.site), opts = contractOpts(g, site), gs = startOf(g, site, T.party);
        const S = resolveContract(gs, opts, T.seed, know); S.ropts = opts;
        track('hall', () => tickHall(g, S.t, T.party)); track('contracts', () => settle(g, S)); tripBack(g);
        const b = byGrade[site.grade] || (byGrade[site.grade] = {won: 0, lost: 0}); if (S.result.won) b.won++; else b.lost++;
        const sl = SITELOG[site.id] || (SITELOG[site.id] = {n: 0, won: 0, g: site.grade}); sl.n++; sl.t = (sl.t || 0) + S.t; if (S.result.won) sl.won++; } }
  };
  for (let d = 1; d <= DAYS; d++){
    // true game days: a contract moves the clock on as well as the hours stepped through (29 Oct)
    for (let h = 0; dayNo(g) < d + 1 && h < 48; h++){ advance(HOUR); const T = g.realm.trip, k = !T ? 'hall' : T.phase === 'home' ? `home: ${(T.why || '').replace(/[A-Z][a-z]+( [A-Z][a-z]+)*|\d+/g, 'X').slice(0, 48)}` : T.phase === 'out' ? `out (${T.kind})` : T.phase; hours[k] = (hours[k] || 0) + 1;
      if (T && T.phase === 'home'){ GEAR.home++; if (T.gearWait && g.clock < T.gearWait) GEAR.co++; } }
    // the household's savings on the hall's upkeep (the day's upkeep without the novices, less with them)
    { const fx = hhFx(g), up = upkeepDue(g); HS.upkeep += fx.upkeep < 1 ? up/fx.upkeep - up : 0; }
    if (d % STEP === 0){ const i = d/STEP - 1, R = rows[i] || (rows[i] = {day: d, n: 0, gold: 0, renown: 0, rank: 0, lv: 0, lvMax: 0, contracts: 0, heroes: 0, flow: Object.fromEntries(KEYS.map(q => [q, {in: 0, out: 0}])), grades: {}});
      const lvs = Object.values(g.heroes).map(h => h.lv || 1), co = fixCompany(g).members.map(n => (g.heroes[n] || {}).lv || 0);
      R.n++; R.gold += g.gold; R.renown += g.realm.renown || 0; R.rank += rankIndex(g.realm.rank); R.lv += co.reduce((a, b) => a + b, 0)/Math.max(1, co.length); R.lvMax = Math.max(R.lvMax, ...lvs);
      R.contracts += g.contracts || 0; R.heroes += lvs.length; R.rooms = (R.rooms || 0) + Object.values(g.rooms || {}).reduce((a, v) => a + (v || 0), 0);
      { const B = allBooks(g); R.books = R.books || {}; for (const q of ['wages', 'upkeep', 'repairs', 'build', 'hire']) R.books[q] = (R.books[q] || 0) + (B[q] || 0);
        R.led = R.led || {i: {}, o: {}}; for (const side of ['i', 'o']) for (const [q, v] of Object.entries(B[side] || {})) R.led[side][q] = (R.led[side][q] || 0) + v;
        const Rr = g.realm; R.camps = (R.camps || 0) + ((Rr.orders || []).length ? 0 : 0) + (Rr.camp ? 1 : 0); R.couriers = (R.couriers || 0) + ((Rr.couriers && (Rr.couriers.list.length + Rr.couriers.log.length)) || 0); R.unbooked = (R.unbooked || 0) + ((Rr.steward && Rr.steward.unbooked) || 0); }
      { const L = householdOf(g); R.hh = (R.hh || 0) + L.length; R.hhBeds = (R.hhBeds || 0) + beds(g); R.hhUp = (R.hhUp || 0) + HS.upkeep; R.stage = (R.stage || 0) + hallStage(g); }
      for (const q of KEYS){ R.flow[q].in += flow[q].in; R.flow[q].out += flow[q].out; }
      for (const [gr, b] of Object.entries(byGrade)){ const t = R.grades[gr] || (R.grades[gr] = {won: 0, lost: 0}); t.won += b.won; t.lost += b.lost; } }
  }
}
const RK = ['F', 'E', 'D', 'C', 'B', 'A', 'S'], f = v => Math.round(v).toLocaleString('en');
console.log(`${GUILDS} guilds, ${DAYS} days (averages per guild; gold flows cumulative)`);
for (const R of rows){ const n = R.n;
  console.log(`day ${R.day}: Company level ${(R.lv/n).toFixed(1)} (best ${R.lvMax}), rank ${RK[Math.round(R.rank/n)]}, renown ${f(R.renown/n)}, gold ${f(R.gold/n)}, contracts ${f(R.contracts/n)}, heroes ${(R.heroes/n).toFixed(1)}, room tiers ${((R.rooms || 0)/n).toFixed(1)}`);
  if (R.books) console.log('   steward : ' + Object.entries(R.books).map(([q, v]) => `${q} ${f(v/n)}`).join(', ') + ' (repairs come out of contracts)');
  if (R.led){ console.log('   ledger in : ' + Object.entries(R.led.i).map(([q, v]) => `${q} ${f(v/n)}`).join(', ')); console.log('   ledger out: ' + Object.entries(R.led.o).map(([q, v]) => `${q} ${f(v/n)}`).join(', ') + `  (camps standing ${R.camps}/${n}, couriers so far ${f(R.couriers/n)}, unbooked ${f(R.unbooked/n)})`); }
  console.log('   gold in : ' + KEYS.filter(q => R.flow[q].in).map(q => `${q} ${f(R.flow[q].in/n)}`).join(', '));
  console.log('   gold out: ' + KEYS.filter(q => R.flow[q].out).map(q => `${q} ${f(R.flow[q].out/n)}`).join(', '));
  console.log(`   household: ${(R.hh/n).toFixed(1)} helpers of ${(R.hhBeds/n).toFixed(1)} beds (seat stage ${(R.stage/n).toFixed(1)}), wages so far ${f((R.led && R.led.o.household || 0)/n)}, upkeep saved so far ${f(R.hhUp/n)}`);
  console.log('   by grade: ' + Object.entries(R.grades).map(([gr, b]) => `${gr}: ${b.won}/${b.won + b.lost} won`).join(', ')); }
console.log('where the Company\'s hours go:'); const tot = Object.values(hours).reduce((a, b) => a + b, 0);
for (const [k, v] of Object.entries(hours).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.HOURS || 14))) console.log(`   ${(100*v/tot).toFixed(1)}%  ${k}`);
console.log(`waiting on gear: the Company ${(GEAR.co/GUILDS).toFixed(1)} h a guild (${(100*GEAR.co/Math.max(1, tot)).toFixed(2)}% of its hours, ${(100*GEAR.co/Math.max(1, GEAR.home)).toFixed(1)}% of its hours at rest); squads put off by gear ${(globalThis.__IQ_GEARSKIP.n/GUILDS).toFixed(1)} times a guild`);
if (process.env.SITELOG){ console.log('contracts by site (all guilds):'); for (const [id, v] of Object.entries(SITELOG).sort((a, b) => a[1].g - b[1].g || b[1].n - a[1].n)) console.log(`   G${v.g} ${id}: ${v.n} (${v.won} won, ${(v.t/v.n/60).toFixed(1)} min a contract)`); }
