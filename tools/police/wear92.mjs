// Checks for iq-m5-092: worn gear fit to fight (the user, 3 Nov: "can we have a threshold for equipment before they
// actually need to be 'repaired' otherwise we'd be wasting a lot of time just sitting around waiting for them to mend the
// equipment"). Gear with WEAR.fit hours of mending work or less is light wear and fit to fight; only work above it holds
// a contract, and only until it falls to it (src/sim/wear.js fitAt, gearHold).
//   data   WEAR.fit is half the cap; a hero at or under it never holds (gearHold, heldByGear), one over it holds until the
//          work falls to it and no longer; the hero's line says light wear plainly and only a hold reads "ready by"; the
//          smith's detour is never thought of for light wear; the Company at home with every member's gear fit sets out on
//          a contract, and with one worn past fit it waits only until that gear is fit; a squad likewise; the tips and the
//          handbook page state the threshold in plain words
//   sim    guilds played for weeks with hard wear laid on after contracts (and now and then the player's pick of a
//          contract): every hour, light wear never moves the Company's ready time (readyFor with and without the wear
//          left), nobody sets out for a contract with gear worn past fit, the continuity engine's wear checks hold
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const at = 'src/sim/wear.js';

export async function data(){
  const out = [], G = await imp('src/sim/guild.js'), W = await imp('src/sim/wear.js'), Tr = await imp('src/sim/trip.js'), R = await imp('src/sim/realm.js'), Co = await imp('src/sim/company.js'), HB = await imp('src/view/handbook.js'), TI = await imp('src/view/tips.js');
  const { WEAR, RATE } = W, HOUR = R.HOUR;
  if (!(WEAR.fit > 0 && WEAR.fit < WEAR.cap)) out.push(F('error', 'wear', `WEAR.fit (${WEAR.fit}) is not between nothing and the cap (${WEAR.cap}).`, at));
  if (Math.abs(WEAR.fit - WEAR.cap/2) > 1e-9) out.push(F('error', 'wear', `WEAR.fit (${WEAR.fit}) is not half the cap, as decided (the user, 3 Nov).`, at));
  if (!(W.detourAbove() >= WEAR.fit)) out.push(F('error', 'wear', 'The smith\'s detour is thought of for light wear (below WEAR.fit).', at + ' detourAbove'));
  // one hero, by hand
  const g = G.newGuild(); g.realm.seed = 9201; g.clock = 30*24*HOUR + 10*HOUR; const names = Co.fixCompany(g).members.filter(n => g.heroes[n]), n = names[0];
  const set = (who, left, rate) => { g.heroes[who].worn = {left, at: g.clock, rate: rate || RATE.field}; };
  for (const left of [WEAR.fit, WEAR.fit - .01, .2]){ set(n, left);
    if (W.gearHold(g, [n]) || W.heldByGear(g, n)) out.push(F('error', 'wear', `A hero with ${left} hours of mending left (at or under fit, ${WEAR.fit}) holds a contract.`, at + ' gearHold'));
    const l = W.wornLine(g, n) || ''; if (!/light wear/.test(l) || /ready by/.test(l)) out.push(F('error', 'wear', `Light wear reads as a hold on the hero's line: "${l}".`, at + ' wornLine')); }
  set(n, WEAR.cap, 2); { const t = W.gearHold(g, [n]), want = g.clock + (WEAR.cap - WEAR.fit)/2*HOUR;
    if (!t) out.push(F('error', 'wear', 'A hero with the most wear does not hold a contract.', at + ' gearHold'));
    else if (Math.abs(t - want) > 1) out.push(F('error', 'wear', `A hold lasts until ${((t - g.clock)/HOUR).toFixed(2)} h, not until the work falls to fit (${((want - g.clock)/HOUR).toFixed(2)} h).`, at + ' fitAt'));
    if (!(W.mendedAt(g, n) > t)) out.push(F('error', 'wear', 'The time the gear is fully mended is not after it is fit to fight.', at + ' mendedAt'));
    if (!/^gear being mended: ready by/.test(W.wornLine(g, n) || '')) out.push(F('error', 'wear', `A hold does not say when the hero is ready: "${W.wornLine(g, n)}".`, at + ' wornLine'));
    const g2 = Object.assign({}, g, {clock: want + 1}); if (W.gearHold(g2, [n])) out.push(F('error', 'wear', 'A hold goes on past the time the work falls to fit.', at + ' gearHold')); }
  // the Company at the hall ready to set out: every member's gear fit (one at exactly fit), then one past it
  const trial = worst => { const g = G.newGuild(); g.realm.seed = 9202; g.clock = 2*24*HOUR + 9*HOUR; const P = Co.fixCompany(g).members.filter(n => g.heroes[n]);
    for (const [i, m] of P.entries()) g.heroes[m].worn = {left: i ? .6 : worst, at: g.clock, rate: RATE.hall};
    g.realm.trip = null; const r = Tr.tripStep(g); return {g, T: g.realm.trip, r, P}; };
  { const {g, T, P} = trial(WEAR.fit);
    if (T && T.phase === 'home' && T.gearWait) out.push(F('error', 'wear', 'The Company with every member\'s gear fit to fight was held for its gear.', 'src/sim/trip.js tripStep'));
    else if (!T || T.phase !== 'out') out.push(F('info', 'wear', `The Company with light wear did not set out (${T ? T.phase + ': ' + (T.why || '') : 'no trip'}); its step could not be checked.`, 'src/sim/trip.js'));
    else if (T.kind === 'contract' && P.some(m => W.heldByGear(g, m))) out.push(F('error', 'wear', 'The Company set out for a contract with gear worn past fit.', 'src/sim/trip.js')); }
  { const {g, T, P} = trial(WEAR.cap);
    if (T && T.phase === 'out' && T.kind === 'contract') out.push(F('error', 'wear', 'The Company set out for a contract with gear worn past fit to fight.', 'src/sim/trip.js tripStep'));
    else if (T && T.phase === 'home' && T.gearWait){ const want = g.clock + (WEAR.cap - WEAR.fit)/W.hallRate(g)*HOUR;
      if (Math.abs(T.gearWait - want) > 60) out.push(F('error', 'wear', `The Company waits on its gear ${((T.gearWait - g.clock)/HOUR).toFixed(2)} h, not until the worst is fit (${((want - g.clock)/HOUR).toFixed(2)} h).`, 'src/sim/trip.js'));
      if (Tr.readyFor(g, T) > T.gearWait + 1) out.push(F('error', 'wear', 'The Company\'s ready time is later than its gear being fit.', 'src/sim/trip.js readyFor'));
      g.heroes[P[0]].worn.left = WEAR.fit; g.clock += 60; Tr.tripStep(g); const T2 = g.realm.trip;
      if (T2 && T2.phase === 'home' && T2.gearWait && g.clock < T2.readyAt - 60) out.push(F('error', 'wear', 'The Company was still held once its gear was fit to fight (the pace quickened).', 'src/sim/trip.js tripStep')); } }
  // the words: the tips and the handbook page state the threshold
  for (const k of ['worn', 'mending']){ const t = TI.tipOf(k) || {}, words = [t.what, t.how].join(' ');
    if (!words.includes(String(WEAR.fit)) || !/fit to fight/.test(words)) out.push(F('error', 'wear', `The tip "${k}" does not state the threshold (${WEAR.fit} hours, fit to fight) in plain words.`, at + ' WEAR_TIPS')); }
  { const p = (HB.HANDBOOK || []).find(q => q.id === 'worn'), words = p ? [p.what, p.you, p.guild, p.finish, p.where].join(' ') : '';
    if (!p) out.push(F('error', 'wear', 'The handbook has no page on worn gear.', 'src/view/handbook.js'));
    else if (!/hour and a half/.test(words) || !/fit to fight/.test(words) || !/light wear/.test(words)) out.push(F('error', 'wear', 'The handbook page "Worn gear and mending" does not state the threshold (an hour and a half, light wear, fit to fight).', 'src/view/handbook.js')); }
  return out;
}

export async function sim(opts){
  const out = [], N = opts.guilds || 3, DAYS = opts.days || 24, seen = new Map();
  const add = (sev, text, where) => { const k = sev + text.replace(/\d+(\.\d+)?/g, '#'); if (seen.has(k)){ seen.get(k).n++; return; } const f = F(sev, 'wear', text, where); f.n = 1; seen.set(k, f); out.push(f); };
  const R = await imp('src/sim/realm.js'), W = await imp('src/sim/wear.js'), Tr = await imp('src/sim/trip.js'), Co = await imp('src/sim/company.js'), HOUR = R.HOUR;
  let light = 0, heldH = 0, picks = 0, departs = 0;
  for (let k = 0; k < N; k++){
    const {g, advance, hooks} = await player(9200 + k*631); let nth = 0;
    // hard wear laid on after contracts (a deterministic share of the cap: light and heavy alike)
    hooks.settled.push(S => { nth++; for (const [i, n] of (g.realm.trip && g.realm.trip.party || []).entries()){ const h = g.heroes[n]; if (!h) continue;
      const left = Math.round(W.WEAR.cap*(((nth*7 + i*3 + k) % 11)/10)*100)/100; if (left <= 0) continue; h.worn = Object.assign(h.worn || {}, {left: Math.min(W.WEAR.cap, left), at: g.clock, rate: (h.worn && h.worn.rate) || W.RATE.field}); } });
    hooks.delve.push(T => { for (const n of T.party || []) if (W.heldByGear(g, n)) add('error', `${n} went into a dungeon with gear worn past fit to fight.`, `guild ${k}, day ${R.dayNo(g)}`); });
    let lastOut = null;
    for (let h = 0; h < DAYS*24; h++){ const where = `guild ${k}, day ${R.dayNo(g)} ${h % 24}:00`;
      const T0 = g.realm.trip;
      // now and then the player picks a contract while the Company rests with worn gear (the pick waits only for gear past fit)
      if (T0 && T0.phase === 'home' && !Co.nextStop(g) && (h % 5 === 0) && (T0.party || []).some(n => W.isWorn(g, n))){ const P = Co.stewardPreview(g); if (P && P.place && R.siteById(P.place) && Co.setNext(g, P.place)) picks++; }
      advance(HOUR);
      const T = g.realm.trip;
      if (T && T !== lastOut && T.phase === 'out' && T.kind === 'contract'){ lastOut = T; departs++;
        for (const n of T.party || []){ if (W.fitAt(g, n) > (T.start || 0) + 60) add('error', `${n} set out for a contract with gear worn past fit to fight.`, where); else if (W.mendedAt(g, n) > (T.start || 0)) light++; } }
      if (T && T.phase === 'home'){ const P = (T.party || []).filter(n => g.heroes[n]);
        if (W.gearHold(g, P)){ if (T.gearWait && g.clock < T.readyAt && T.readyAt <= T.gearWait + 1) heldH++; }      // (held: its ready time set by the gear)
        else { const ready = Tr.readyFor(g, T), keep = P.map(n => g.heroes[n].worn); P.forEach(n => delete g.heroes[n].worn);
          const bare = Tr.readyFor(g, T); P.forEach((n, i) => { if (keep[i]) g.heroes[n].worn = keep[i]; });
          if (Math.abs(ready - bare) > 1) add('error', `Light wear moved the Company's ready time by ${((ready - bare)/HOUR).toFixed(2)} h (every member fit to fight).`, where); } }
      for (const f of W.wearFaults(g)) add('error', f, where); } }
  out.push(F('info', 'wear', `${N} guilds, ${DAYS} days, hard wear laid on: ${departs} contracts set out for, ${light} heroes set out with light wear, ${heldH} hours the Company was held by gear past fit, ${picks} picks of a contract while worn.`, 'tools/police/wear92.mjs'));
  return out;
}
