// More with other guilds, the Guild Tourney and raiders in force (iq-m5-344, the user's 9A, 10A, 11A). The policing's pass:
//   data   ALLIES' ASK OF THEM and THE GUILD TOURNEY reached from the Guild screen; every tip with a HOW and a handbook
//          page; the three new files in the offline shell; the talk bank's situations for the build
//   sim    asks only at the pact's step (FRIENDLY, WARM, SWORN), one of a kind every ten days, a trade never under the
//          reserve, an ally's ask left unanswered answered by the Steward (never lapsing, never cooling the pact), a
//          scouting report true; the tourney's four never of the Company, three rounds, no XP from it, renown only for what
//          the «G» won (the cup, the archery, the melee: base + win a win, within the season's cap; the owner, 15 Dec), nobody
//          wounded, the cup and the banner only to a champion; the archery and the melee fought on the combat engine (the
//          butt's quickest wins, one melee bout fewer than its entrants); no result told before its bout has played; raiders in force: one party for a small guild to four for
//          a great one, never more than the roll can spare, the Cult's assault as before, as many answer the bell as ride
//   canary asks opened at any warmth, the Company riding in the tourney, and a warband of the whole roll, each caught
import { F } from './lib.mjs';
import fs from 'fs';
const imp = p => import(new URL('../../' + p, import.meta.url));
const AREA = 'more with other guilds, the tourney, raiders in force (iq-m5-344)', AT = 'src/sim/allyasks.js';

export async function data(){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const S = await imp('src/view/sheets.js'), TIP = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), A = await imp(AT), TY = await imp('src/sim/tourney.js'), V = await imp('src/sim/vault.js'), TB = await imp('src/sim/talkbank.js');
  if (!S.SHEETS.tourney) err('THE GUILD TOURNEY has no row.', 'src/view/sheets.js');
  if (!S.GUILD_TILES.some(t => t[0] === 'tourney')) err('No Guild tile opens THE GUILD TOURNEY.', 'src/view/sheets.js');
  if (!S.GUILD_GROUPS.some(G => (G.tiles || []).includes('TOURNEY'))) err('No Guild group holds the TOURNEY tile.', 'src/view/sheets.js');
  const D = S.reach(); if (!(D.tourney <= 3)) err(`THE GUILD TOURNEY is ${D.tourney} taps from the tab bar.`, 'src/view/sheets.js');
  for (const k of Object.keys(A.ASK_TIPS).concat(Object.keys(TY.TOURNEY_TIPS), Object.keys(V.FORCE_TIPS))){ const t = TIP.tipOf(k); if (!t || !t.how) err(`The tip ${k} has no HOW.`, 'src/view/tips.js'); if (!HB.pageFor(k)) err(`The tip ${k} has no handbook page.`, 'src/view/handbook.js'); }
  const sw = fs.readFileSync(new URL('../../sw.js', import.meta.url), 'utf8');
  for (const f of ['src/sim/allyasks.js', 'src/sim/tourney.js', 'src/sim/tourneyevents.js', 'src/sim/tourneyseen.js', 'src/view/tourneysheet.js']) if (!sw.includes(`'${f}'`)) err(`${f} is not in the offline shell.`, 'sw.js');
  /* the renown a win brings, told where the player reads it (15 Dec, the owner: tourney wins give guild renown, never XP) */
  { const EV = await imp('src/sim/tourneyevents.js'), t = TIP.tipOf('tourney'), e = TIP.tipOf('tourneyEvents');
    if (!t || !/renown/i.test(t.forWhat || '') || /never renown/i.test(`${t.what} ${t.forWhat} ${t.how}`)) err('The tourney\'s tip does not say that the cup and the events won bring renown.');
    if (!e || !/renown/i.test(`${e.forWhat} ${e.what}`)) err('The archery and the melee\'s tip does not say that a win brings renown.', 'src/sim/tourneyevents.js');
    if (!/renown/i.test(EV.EVENTS_LINE || '')) err('THE GUILD TOURNEY\'s line on the events does not say that a win brings renown.', 'src/sim/tourneyevents.js');
    if (!e || !/for real|fought/i.test(`${e.what}`) || /rating|dice decide/i.test(`${e.what} ${e.forWhat}`)) err('The archery and the melee\'s tip does not say they are fought for real.', 'src/sim/tourneyevents.js'); }
  const TS = fs.readFileSync(new URL('../../src/view/togethersheet.js', import.meta.url), 'utf8'); if (!/askAlly\(/.test(TS)) err('ALLIES has no ASK OF THEM.', 'src/view/togethersheet.js');
  const FE = TB.FEATURES['iq-m5-344']; if (!FE || (FE.topics || []).length < 5) err('The talk bank has no situations for iq-m5-344.', 'src/sim/talkbank.js');
  else for (const id of FE.topics){ const T = TB.TOPICS.find(z => z.id === id); if (!T) err(`The talk bank's ${id} is missing.`, 'src/sim/talkbank.js'); else if (!(T.say || []).length || !(T.ex || []).length) err(`The talk bank's ${id} has no lines or no exchanges.`, 'src/sim/talkbank.js'); }
  for (const k of Object.keys(A.ASKS)) if (!A.TIERS.includes(A.ASKS[k].tier)) err(`The ask ${k} has no step.`);
  return out; }

async function guild(rank){ const {newGuild} = await imp('src/sim/guild.js'), {freshRivals} = await imp('src/sim/rivals.js');
  const g = newGuild(); g.realm.rank = rank || 'B'; g.realm.seed = 344; freshRivals(g.realm); g.gold = 500000;
  for (const q of g.realm.rivals.list) q.trip = null; return g; }
function addHeroes(g, n, lv, kit, r){ const CLS = ['knight', 'ranger', 'mage', 'cleric', 'paladin', 'rogue'];
  for (let i = 0; i < n; i++) g.heroes[`Tester ${i} Ash${i}`] = {cls: CLS[i % 6], lv, xp: 0, perks: [], acumen: .6, traits: [], gear: kit(r, CLS[i % 6], lv), mood: 0, duty: 'party'}; }

export async function sim(cheat){
  const out = [], err = (t, w) => out.push(F('error', AREA, t, w || AT));
  const A = await imp(AT), TG = await imp('src/sim/together.js'), V = await imp('src/sim/vault.js'), TY = await imp('src/sim/tourney.js'), {starterKit} = await imp('src/sim/items.js'), {rng} = await imp('src/sim/rng.js'), {reserve} = await imp('src/sim/steward.js');
  // the asks by the pact's step
  { const g = await guild('B'), T = TG.fixTogether(g), [q1, q2, q3] = g.realm.rivals.list.filter(z => z.alive && !z.cult);
    T.pacts.push({id: q1.id, name: q1.name, warm: 30, since: 1, last: 1, shared: 0}, {id: q2.id, name: q2.name, warm: 65, since: 1, last: 1, shared: 0}, {id: q3.id, name: q3.name, warm: 90, since: 1, last: 1, shared: 0});
    const t0 = A.ASK_TUNE.tier.warm; if (cheat === 'tier') A.ASK_TUNE.tier.warm = 0;
    try { const why1 = A.askAlly(g, q1.id, 'trade'); if (!why1) err('A FRIENDLY pact was granted a trade (WARM only).');
      const r0 = g.realm.renown || 0, why2 = A.askAlly(g, q2.id, 'trade'); if (why2) err(`A WARM pact refused a trade: ${why2}`);
      if ((g.realm.renown || 0) !== r0) err('An ask gave renown.');
      if (!A.askAlly(g, q2.id, 'trade')) err('The same ask with the same ally was granted twice inside ten days.');
      if (!A.askAlly(g, q2.id, 'camp')) err('A WARM pact was granted a shared camp (SWORN only).');
      if (A.askAlly(g, q3.id, 'camp')) err('A SWORN pact refused a shared camp.');
      if (!A.campShareK(g)) err('A shared camp is not counted in the camp\'s cost.');
      const why4 = A.askAlly(g, q3.id, 'scout'); if (why4) err(`A SWORN pact refused a scouting report: ${why4}`);
      else { const S = Object.values((g.realm.war || {}).scouts || {}).find(s => s.by === 'ally'); if (!S || JSON.stringify(S.said) !== JSON.stringify(S.truth)) err('An ally\'s scouting report is not the truth.'); }
      g.gold = reserve(g) + 10; T.asked = {}; const m0 = JSON.stringify(g.materials || {}), why5 = A.askAlly(g, q2.id, 'trade'), tr = A.tradeOf(g);
      if (tr.dir === 'buy' && !why5) err('A trade spent gold under the reserve.'); if (tr.dir === 'buy' && why5 && JSON.stringify(g.materials || {}) !== m0) err('A refused trade still moved goods.');
    } finally { A.ASK_TUNE.tier.warm = t0; }
    // their ask left unanswered: the Steward answers, never letting it lapse or cooling the pact
    g.gold = 500000; T.asked = {}; T.calls = []; const w0 = T.pacts[1].warm;
    T.calls.push({n: ++T.n, k: 'trade', ask: true, id: q2.id, name: q2.name, at: 0, until: (g.clock || 0) - 1, answer: null, hours: 0, trade: A.tradeOf(g)});
    TG.togetherHour(g); if (T.calls.some(c => c.ask)) err('An ally\'s ask left unanswered was not answered by the Steward.');
    if (!(T.said || []).some(s => s.k === 'trade')) err('The Steward\'s answer to an ask was not noted.'); if (T.pacts[1].warm < w0) err('An ask answered by the Steward cooled the pact.'); }
  // the tourney: a season played from the heralds to the ride home
  { const g = await guild('B'), r = rng(344); addHeroes(g, 10, 40, starterKit, r); for (const q of g.realm.rivals.list) for (const h of q.heroes) h.lv = Math.max(h.lv || 1, 38);
    const {DAY, HOUR} = await imp('src/sim/realm.js'), {loansHour} = await imp('src/sim/loans.js'), C0 = (g.company || {}).members || [];
    if (cheat === 'company'){ const L = await imp('src/sim/loans.js'); TY.TOURNEY.four = 4; g.realm.tourney = {mode: 'you', pick: C0.slice(0, 4)}; }
    const SEEN = await imp('src/sim/tourneyseen.js'); let leak = null;
    g.clock = (TY.TOURNEY.herald - 1)*DAY; const xp0 = JSON.stringify(Object.fromEntries(Object.entries(g.heroes).map(([n, h]) => [n, [h.lv, h.xp]]))), ren0 = g.realm.renown || 0, tr0 = (g.trophies || []).length;
    for (let hr = 0; hr < 14*24; hr++){ g.clock += HOUR; if (hr % 24 === 0) TY.tourneyDay(g); loansHour(g); TY.tourneyHour(g);
      const C = (g.realm.tourney || {}).cur; if (cheat === 'company' && C && C.ours) C.ours.names = C0.slice(0, 4);
      for (const f of TY.tourneyFaults(g)) err(f);
      /* hourly while the day's show runs: what the views read tells nothing ahead of the clock (sim/tourneyseen.js) */
      if (C && C.done && !leak){ const V = SEEN.curSeen(g, C), now = g.clock;
        if (cheat === 'leak') V.rounds = C.rounds;
        for (const r of V.rounds) if (!r.pending && r.at > now) leak = `a round's result shown at ${now}, told at ${r.at}`;
        if (V.champName && C.champAt > now) leak = 'the champions shown before their final';
        for (const t of SEEN.trophiesSeen(g)) if (t.seenAt > now) leak = `${t.name} shown before its bout`;
        for (const e of V.events) if (!e.pending && e.at > now) leak = `${e.k}'s result shown before it was told`; } }
    if (leak) err(`The tourney told a result before its bout had played: ${leak}.`);
    const T = TY.fixTourney(g), C = T.cur;
    if (!C || !C.done) err('The tourney was never fought.');
    else { if ((C.rounds || []).filter(x => x.round === 0).length !== 4) err(`The tourney's first round had ${(C.rounds || []).filter(x => x.round === 0).length} bouts, not four.`);
      if (!C.ours) err('The guild sent nobody though ten heroes were free.'); else if (C.ours.names.some(n => C0.includes(n))) err('One of the Company rode in the tourney.');
      if (!C.rounds.some(x => x.us)) err('The guild\'s four fought no bout.');
      /* renown (15 Dec): exactly what was cried for what the «G» won, sized as the old Games' and never without a win */
      const EV = await imp('src/sim/tourneyevents.js'), wins = (C.champ === 'us' ? 1 : 0) + (C.events || []).filter(e => e.us && e.winner).length, dR = (g.realm.renown || 0) - ren0;
      if (cheat === 'renown') g.realm.renown = (g.realm.renown || 0) + 50;
      if ((g.realm.renown || 0) - ren0 !== (C.renown || 0)) err(`The tourney moved renown by ${(g.realm.renown || 0) - ren0}, not the ${C.renown || 0} it cried.`);
      if (!wins && dR) err(`The tourney gave ${dR} renown though the «G» won nothing.`);
      if (wins && (C.wins !== wins || dR > TY.TOURNEY.renown.base + TY.TOURNEY.renown.win*wins)) err(`The tourney's renown (${dR}) is not the old Games' size for ${wins} won.`);
      /* the archery and the melee on the combat engine (15 Dec): a field of every guild that sent one; the archery's
         winner the quickest to bring the butt down; the melee a bracket of one-on-one bouts to one winner */
      for (const e of C.events || []){ if (!e.winner) continue;
        if (e.k === 'archery'){ const L = e.field || []; if (L.length < 2) err('The archery had no field.');
          const sc = x => x.t != null ? x.t : 1e6 + x.straw; for (let i = 1; i < L.length; i++) if (sc(L[i]) < sc(L[i - 1])) err(`The archery's order is not by the time to bring the butt down (${L[i].name} before ${L[i - 1].name}).`);
          if (L[0] && L[0].name !== e.winner) err('The archery went to someone other than the quickest at the butts.');
          if (!L.some(x => x.t != null)) err('Nobody brought the straw butt down at the archery.'); }
        if (e.k === 'melee'){ const B = e.bouts || [], n = new Set(B.flatMap(b => [b.a + '|' + b.ag, b.b + '|' + b.bg])).size;
          if (B.length !== n - 1) err(`The melee had ${B.length} bouts for ${n} entrants.`); if (!B.length || B[B.length - 1].w !== e.winner) err('The melee\'s winner did not win its final.'); } }
      /* nothing told before its bout has played (15 Dec): every line about a bout cried at or after its end, each of our
         rounds known only once its bout has ended, the champions once the last bout of ours has */
      const Bs = new Map((T.bouts || []).filter(b => b.day === C.day).map(b => [b.id, b]));
      for (const r of C.rounds) if (r.us){ const b = [...Bs.values()].find(q => q.o && q.o.seed === r.seed); if (b && !(r.at >= b.start + b.time - 1e-6)) err(`A round of ours was known before its bout had been fought (${r.at} < ${b.start + b.time}).`); }
      const ours = [...Bs.values()].filter(b => !b.side && !['archery', 'melee'].includes(b.kind) && b.kind !== 'joust');
      if (ours.length && C.champAt < Math.max(...ours.map(b => b.start + b.time)) - 1e-6) err('The champions were known before our last bout of the bracket had been fought.');
      for (const t of g.trophies.slice(tr0)) if ((t.look === 'tourney' || t.look === 'laurel') && t.seenAt == null) err(`${t.name} hangs before its bout is known.`);
      const xp1 = JSON.stringify(Object.fromEntries(Object.entries(g.heroes).map(([n, h]) => [n, [h.lv, h.xp]]))); if (xp1 !== xp0) err('The tourney gave XP.');
      const {injured} = await imp('src/sim/hall.js'); for (const n of C.ours ? C.ours.names : []) if (g.heroes[n] && injured(g, g.heroes[n])) err(`${n} came home from the tourney wounded.`);
      const won = C.champ === 'us'; if (won !== (g.trophies || []).slice(tr0).some(t => t.look === 'tourney')) err('The tourney\'s cup did not follow the champion.'); if (won !== (T.banners.length > 0)) err('The tourney\'s banner did not follow the champion.');
      if ((g.realm.loans || []).some(q => q.kind === 'tourney')) err('A hero of the tourney never came home.'); } }
  // raiders in force
  { const g = await guild('B'), rr = rng(1), keep0 = V.RAID_FORCE.keep; if (cheat === 'force') V.RAID_FORCE.keep = 0;
    try { for (const [n, lo, hi] of [[5, 3, 5], [12, 4, 8], [30, 15, 16], [60, 31, 32], [100, 51, 52]]      /* (no ceiling, iq-m5-362) */){ const q = {heroes: Array.from({length: n}, () => ({cls: 'knight', lv: 20}))};
        let k = 0; for (let i = 0; i < 6; i++){ k = V.warbandSize(g, q, rr); if (k < lo || k > hi) err(`A guild of ${n} sent ${k} raiders (expected ${lo} to ${hi}).`); if (n >= 8 && k > Math.floor(n*(1 - keep0))) err(`A guild of ${n} sent ${k}, more than its roll can spare.`); } }
      const cult = {cult: true, heroes: Array.from({length: 40}, () => ({cls: 'knight', lv: 20}))}; if (V.warbandSize(g, cult, rng(2)) > V.RAID_TUNE.max) err('The Cult\'s assault grew past its own size.');
      if (V.bellFor(14) < 14) err('Fewer answer the bell than ride at the gate.'); } finally { V.RAID_FORCE.keep = keep0; } }
  return out; }
export async function canary(){ const a = await sim('tier'), b = await sim('company'), c = await sim('force'), d = await sim('renown'), e = await sim('leak');
  return [a, b, c, d, e].every(L => L.some(f => f.sev === 'error')); }
