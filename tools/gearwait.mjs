// How long the Company sits waiting on its gear being mended (iq-m5-092; the user, 3 Nov: "we'd be wasting a lot of time
// just sitting around waiting for them to mend the equipment"). Guilds played as time away plays them; every hour the
// Company is at rest is counted as waiting on gear when its gear is all that keeps it from setting out: held by the
// Steward for its gear (sim/trip.js T.gearWait sets its ready time), or ready but for the gear with the player's pick of a
// contract waiting (readyFor with and without the wear left). Squads put off by gear are counted too.
// Usage: node tools/gearwait.mjs [guilds=6] [days=60] [early|late] [pick=1]
//   FORCE=1: hard wear laid on after every contract (each fighter's work a deterministic share of the cap, from none to
//   all of it, as tools/police/wear92.mjs does), to see the threshold at work where play rarely wears gear past the rest
//   late: a guild late in the road (levels in the seventies, every room built, rank A; tools/police/treasury.mjs lateGuild)
//   STEP=0.1: the hours a step (holds are often under an hour, so the clock is stepped finely)
//   pick=1: an engaged player who, whenever the Company rests, picks the contract the Steward would (its rest cut short)
import { player } from './police/sim.mjs';
import { lateGuild } from './police/treasury.mjs';
const N = +(process.argv[2] || 6), DAYS = +(process.argv[3] || 60), MODE = process.argv[4] || 'early', PICK = +(process.argv[5] ?? 1);
const W = await import('../src/sim/wear.js'), R = await import('../src/sim/realm.js'), Tr = await import('../src/sim/trip.js'), Co = await import('../src/sim/company.js'), HOUR = R.HOUR;
globalThis.__IQ_GEARSKIP = {n: 0};
const DT = +(process.env.STEP || .1), dt = DT;      // (hours counted below are steps times DT)
let shown = 0, light = 0, hours = 0, home = 0, steward = 0, pickWait = 0, contracts = 0, holds = 0, lastHold = null, picks = 0;
for (let k = 0; k < N; k++){
  const {g, advance, hooks} = MODE === 'late' ? await lateGuild(4100 + k*977, 'Arm') : await player(2000 + k*7919);
  let nth = 0; hooks.settled.push(() => { contracts++; nth++; if (!process.env.FORCE) return;
    for (const [i, n] of ((g.realm.trip && g.realm.trip.party) || []).entries()){ const h = g.heroes[n]; if (!h) continue; const left = Math.round(W.WEAR.cap*(((nth*7 + i*3 + k) % 11)/10)*100)/100;
      if (left > 0) h.worn = Object.assign(h.worn || {}, {left: Math.min(W.WEAR.cap, left), at: g.clock, rate: (h.worn && h.worn.rate) || W.RATE.field}); } });
  const endDay = R.dayNo(g) + DAYS;
  while (R.dayNo(g) < endDay){
    const T0 = g.realm.trip;
    if (PICK && T0 && T0.phase === 'home' && !Co.nextStop(g)){ const P = Co.stewardPreview(g); if (P && P.place && R.siteById(P.place) && Co.setNext(g, P.place)) picks++; }
    advance(HOUR*DT); hours += dt;
    const T = g.realm.trip;
    // what the Heroes page shows: MENDING in place of READY (before iq-m5-092 for any wear left; since, only past fit)
    for (const n of Co.fixCompany(g).members) if (g.heroes[n]){ if ((W.heldByGear || W.isWorn)(g, n)) shown += dt; else if (W.isWorn(g, n)) light += dt; } if (!T || T.phase !== 'home') continue; home += dt;
    if (T.gearWait && g.clock < T.readyAt && T.readyAt <= T.gearWait + 1){ steward += dt; if (lastHold !== T) { holds++; lastHold = T; } continue; }
    const P = (T.party || []).filter(n => g.heroes[n]); if (!P.some(n => g.heroes[n].worn)) continue;
    const ready = Tr.readyFor(g, T); if (!(ready > g.clock)) continue;
    const keep = P.map(n => g.heroes[n].worn); P.forEach(n => delete g.heroes[n].worn); const bare = Tr.readyFor(g, T); P.forEach((n, i) => { if (keep[i]) g.heroes[n].worn = keep[i]; });
    if (bare <= g.clock){ pickWait += dt; if (lastHold !== T){ holds++; lastHold = T; } } } }
const per = v => (v/N).toFixed(1), pc = (v, of) => (100*v/Math.max(1, of)).toFixed(2);
console.log(`${N} ${MODE} guilds, ${DAYS} days${process.env.FORCE ? ', hard wear laid on after every contract' : ''}${PICK ? ', the player picking the Steward\'s contract whenever the Company rests' : ''} (${per(picks)} picks a guild)`);
console.log(`contracts ${per(contracts)} a guild; the Company at rest ${per(home)} h of ${per(hours)} h`);
console.log(`waiting on gear: ${per(steward + pickWait)} h a guild (${pc(steward + pickWait, hours)}% of all its hours, ${pc(steward + pickWait, home)}% of its rest), in ${per(holds)} holds a guild (${per(steward)} h held by the Steward, ${per(pickWait)} h with a pick waiting)`);
console.log(`the Heroes page: a Company hero shown MENDING ${per(shown)} h a guild (hero-hours), READY with light wear ${per(light)} h`);
console.log(`squads put off by gear: ${per(globalThis.__IQ_GEARSKIP.n)} times a guild`);
