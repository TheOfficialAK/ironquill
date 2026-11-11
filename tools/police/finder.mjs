// Checks for the Party Finder (iq-m5-211; the user's point 21 of 11 Nov, docs/designs/party-finder.md, signed off "all as
// recommended" with F1 amended: "founder team can leave do runs themselves as long as there are 3 and with a healer
// (type) and tanker type. those that are out and about will rejoin the party when completed").
//   data   the numbers (runs at once by rank, the modes, the shares), the tips with a HOW and the handbook page, the
//          wall's words, the Company's rule as a table (three with a healer and a tank carry on; fewer, or a seat empty,
//          wait), the request's words filled, the FINDER sheet's row within two taps
//   sim    guilds played for weeks with the player's hand on the finder (a hero of the hall put on it, a founder sent):
//          every hour nobody on the queue who may not be, a run's hero in one place only (never with the Company or a
//          squad meanwhile), never more out than the rank allows, never with a guild that counts us Nemesis, a founder
//          only by the player's hand and never gravely wounded, the continuity engine's whereAll and its breaks;
//          every run paid within a contract's rates shared by heads, its renown never past the pool's share
//   sim    the Company carries on or waits: a founder sent from the hall in a forced case; with three left, a healer
//          and a tank, the Company sets out without them and with no stand-in for them; with the Paladin away (no
//          healer, no tank left) it waits where it stays, saying who it waits for; both come back and rejoin it by the
//          roads
import path from 'path';
import { ROOT, F, read } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));
const FI = 'src/sim/finder.js';

export async function data(){
  const out = [], Fi = await imp(FI), Re = await imp('src/sim/realm.js'), W = read('src/sim/wall.js'), S = await imp('src/view/sheets.js').catch(() => null);
  const add = (t, w, fix) => out.push(F('error', 'finder', t, w || FI, fix));
  const cap = Fi.FINDER.cap; if (cap.length !== Re.RANKS.length || cap.some((v, i) => i && v < cap[i - 1])) add(`runs at once by rank ${cap.join(',')}: one for each rank, never fewer as the guild rises`);
  if (cap[0] !== 1 || cap[1] !== 1 || cap[2] !== 2 || cap[3] !== 2 || cap[4] !== 3) add('G1: one out at a time at ranks F and E, two at D and C, three from B');
  for (const k of ['off', 'you', 'steward']) if (!Fi.FINDER_MODES[k]) add(`the Charter's PARTY FINDER switch has no ${k}`);
  for (const [k, t] of Object.entries(Fi.FINDER_TIPS)) for (const p of ['title', 'what', 'forWhat', 'how', 'page']) if (!t[p]) add(`the tip ${k} has no ${p}`);
  try { const H = await imp('src/view/handbook.js'); if (!(H.HANDBOOK || []).some(p => p.id === 'finder')) add('no handbook page "finder"', 'src/view/handbook.js'); } catch (e) { add('the handbook did not load: ' + e.message, 'src/view/handbook.js'); }
  if (!/addTips\(FINDER_TIPS\)/.test(read('src/view/tips.js'))) add('the finder\'s tips are not in the glossary', 'src/view/tips.js');
  for (const k of ['pf_ask', 'pf_offer', 'pf_take', 'pf_thanks', 'pf_grumble', 'pf_short']) if (!new RegExp(`\\b${k}: \\[`).test(W)) add(`the wall has no words for ${k}`, 'src/sim/wall.js');
  if (S && S.SHEETS && !S.SHEETS.finder) add('no row for the FINDER sheet in the table of sheets', 'src/view/sheets.js');
  if (S && S.reach && S.SHEETS && S.SHEETS.finder){ const n = S.reach().finder; if (!(n <= 2)) add(`the FINDER sheet is ${n} taps from the tab bar: two at most`, 'src/view/sheets.js'); }
  // the Company's rule as a table (F1 as amended)
  const G = {heroes: {}, company: {members: []}, realm: {loans: []}}, mk = (n, cls) => { G.heroes[n] = {cls, lv: 10}; };
  [['Brann', 'paladin'], ['Wren', 'ranger'], ['Odrin', 'mage'], ['Brynja', 'berserker'], ['Ada', 'cleric'], ['Kit', 'knight']].forEach(([n, c]) => mk(n, c));
  for (const [names, want] of [[['Brann', 'Odrin', 'Brynja'], true], [['Wren', 'Odrin', 'Brynja'], false], [['Brann', 'Wren'], false], [['Kit', 'Ada', 'Wren'], true], [['Kit', 'Wren', 'Odrin'], false], [['Ada', 'Brynja', 'Odrin'], false]])
    if (Fi.canCarryOn(G, names) !== want) add(`the Company of ${names.join(', ')} ${want ? 'should' : 'should not'} carry on (three, a healer and a tank)`);
  return out; }

/* a played guild with the player's hand: a hero of the hall and a founder on the finder, the Company's requests said yes to */
export async function sim(opts){
  opts = opts || {}; const out = [], seen = new Set(), add = (t, w) => { const k = t.replace(/\d+(\.\d+)?/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F('error', 'finder', t, w || FI)); };
  const Fi = await imp(FI), Ri = await imp('src/sim/rivals.js'), Ct = await imp('src/sim/continuity.js'), Re = await imp('src/sim/realm.js'), Mu = await imp('src/sim/muster.js'), { HOUR, DAY, dayNo, siteById, GRADES, powerAt, renownFor } = Re;
  const days = opts.days || 50, seeds = (opts.seeds || [4100, 5200]).slice(0, opts.guilds || 2), tally = {runs: 0, comp: 0, won: 0, asks: 0, offers: 0, carried: 0, waited: 0, breaks: 0};
  for (const seed of seeds){ const {g, advance} = await player(seed); let prev = Ct.snapshot(g), pick = 0; const gold0 = {}, done = new Set();
    for (let h = 0; h < days*24; h++){
      const Q = g.realm.request;
      if (Q && Q.kind === 'finder' && ((g.company || {}).members || []).includes(Q.hero)) Ri.answerRequest(g, true, () => {}, () => null);      // the player's hand: yes to a run for one of the Company
      if (dayNo(g) >= 8 && h % 24 === 9){ const C = (g.company || {}).members || []; const n = pick++ % 2 ? C.find(x => g.heroes[x] && g.heroes[x].cls === 'ranger') : Object.keys(g.heroes).find(x => !C.includes(x) && Fi.mayGo(g, x, true));
        if (n && !Fi.onQueue(g, n) && !Fi.isOnFinderRun(g, n)) Fi.putOnFinder(g, n, true); }
      const T0 = g.realm.trip, party0 = T0 && T0.phase === 'home' ? (T0.party || []).slice() : null;
      advance(HOUR);
      for (const f of Fi.finderFaults(g)) add(f, `seed ${seed}, day ${dayNo(g)}`);
      for (const b of Ct.continuity(g, prev)) { tally.breaks++; add(`continuity: ${b.text || b}`, `seed ${seed}, day ${dayNo(g)}`); } prev = Ct.snapshot(g);
      const T = g.realm.trip, compOut = Fi.companyOutOnRun(g);
      // the Company setting out while one of its own is out on a run: three or more, a healer and a tank, no stand-in for them
      if (compOut.length && T && T.phase === 'out' && T.start > g.clock - HOUR && !(T.purpose && T.purpose.k === 'mend')){ const names = (T.party || []).filter(n => g.heroes[n]);      // (a journey to the healers with the wounded is the old rule's, and goes as it must)
        if (!Fi.canCarryOn(g, names)) add(`the Company set out with ${names.join(', ')} while ${compOut.map(L => L.name).join(', ')} was out on a run: three, a healer and a tank are needed`, `seed ${seed}, day ${dayNo(g)}`); else tally.carried++;
        for (const L of compOut){ if ((T.party || []).includes(L.name)) add(`${L.name} out on a run and with the Company as it set out`); if (Object.keys(T.stand || {}).includes(L.name)) add(`a stand-in took ${L.name}'s seat while they were out on a run`); } }
      for (const L of Fi.finderRuns(g)){ if (!gold0[L.id]){ gold0[L.id] = 1; tally.runs++; if (L.comp) tally.comp++;
          const q = ((g.realm.rivals || {}).list || []).find(z => z.id === L.from); if (q && Ri.standWord(q.stand || 0) === 'Nemesis') add(`${L.name} set out with ${q.name}, who count the guild Nemesis`);
          if (L.comp && !Fi.queuedByYou(g, L.name) && L.by !== 'ask' && L.by !== 'offer') add(`${L.name} of the Company sent out without the player's hand`); }
        if (L.res && !done.has(L.id)){ done.add(L.id); const s = siteById(L.site), G = GRADES[s.grade], gs = powerAt(s.level)/720, heads = L.res.heads || 4;
          if (L.res.won) tally.won++;
          if (!L.res.fell){ const maxGold = 1300*G.floors*gs*1.2/heads; if (L.res.gold > maxGold + 1) add(`a run's share of ${L.res.gold} gold past a contract's rate shared by heads (${Math.round(maxGold)})`);
            const maxRn = renownFor(s, {won: true, floors: G.floors, stats: {lts: G.floors - 1}}, false)/heads*Fi.FINDER.renown; if (L.res.renown > maxRn + .01) add(`a run's renown ${L.res.renown} past its share (${maxRn.toFixed(2)})`);
            if (L.comp && L.res.grave) add(`${L.name} of the Company gravely wounded on a run: they step back at a Deathmark lair door`); } } }
      if (compOut.length && T && T.phase === 'home' && party0) tally.waited++;
    }
    tally.asks += (g.realm.finder || {}).n || 0;
    for (const n of g.company.members) if (!g.heroes[n]) add(`a founder ${n} lost`);
    // everyone home or with the Company at the end: the rejoin journeys finish
  }
  if (!tally.runs) add('no finder runs in weeks of play: the queue, asks and offers never matched');
  if (!tally.comp) out.push(F('warn', 'finder', 'no run by one of the Company in weeks of play with a founder on the finder', FI));
  if (opts.log) console.log('finder tally', JSON.stringify(tally));
  return out; }

/* the forced case: a founder sent from the hall; the Company carries on with three, a healer and a tank, or waits */
export async function rule(opts){
  const out = [], add = (t, w) => out.push(F('error', 'finder', t, w || FI));
  const Fi = await imp(FI), Ri = await imp('src/sim/rivals.js'), Ct = await imp('src/sim/continuity.js'), { HOUR, dayNo } = await imp('src/sim/realm.js');
  for (const [cls, carry] of [['ranger', true], ['paladin', false]]){
    const {g, advance} = await player(cls === 'ranger' ? 6100 : 7300); let prev = Ct.snapshot(g), sent = null, setOut = false, back = false, waitedWhy = false;
    for (let h = 0; h < 24*40 && !back; h++){
      const n = ((g.company || {}).members || []).find(x => g.heroes[x] && g.heroes[x].cls === cls), T = g.realm.trip;
      if (!sent && dayNo(g) >= 3 && n && (!T || T.phase === 'home') && !g.realm.request && Fi.mayGo(g, n, true)){
        const q = ((g.realm.rivals || {}).list || []).filter(z => z.alive && !z.trip && (z.heroes || []).length >= 3 && Ri.standWord(z.stand || 0) !== 'Nemesis').sort((a, b) => a.id - b.id)[0];
        const s = q && (await imp('src/sim/realm.js')).SITES.find(x => !x.gone && x.grade <= 2 && (g.realm.sites[x.id] || {}).state === 'charted');
        if (q && s){ const L = Fi.startRun(g, n, q, s.id, {by: 'ask', fee: 10}); if (L) sent = {n, L, at: T ? T.place || 'hall' : 'hall'}; } }
      advance(HOUR);
      for (const b of Ct.continuity(g, prev)) add(`continuity: ${b.text || b}`, `${cls}, day ${dayNo(g)}`); prev = Ct.snapshot(g);
      if (!sent) continue; const T2 = g.realm.trip, on = Fi.isOnFinderRun(g, sent.n);
      if (on && T2 && T2.phase === 'out' && (T2.party || []).length){ setOut = true; if ((T2.party || []).includes(sent.n)) add(`${sent.n} with the Company while out on a run`); if (Object.values(T2.stand || {}).length && Object.keys(T2.stand).includes(sent.n)) add(`a stand-in for ${sent.n}`); }
      if (on && !carry){ const why = String((T2 && T2.waitWhy) || (g.realm.wait || '') || ''); if (Fi.waitLineFinder(g) && Fi.waitLineFinder(g).includes(sent.n)) waitedWhy = true; }
      if (!on && sent && !(g.realm.rejoin || []).some(q => q.name === sent.n)){ const T3 = g.realm.trip; back = !T3 || (T3.party || []).includes(sent.n) || (T3.phase === 'home' && (T3.place || 'hall') === 'hall'); } }
    if (!sent){ add(`the forced case for the ${cls} never sent them out`); continue; }
    if (carry && !setOut) add(`with the ${cls} away (three left, a healer and a tank), the Company never set out without them`);
    if (!carry && setOut) add(`with the ${cls} away (no healer and no tank left), the Company set out without them`);
    if (!carry && !waitedWhy) add(`with the ${cls} away, the Company's waiting line never named them`);
    if (!back) add(`the ${cls} never came back to the Company after the run`);
    if (opts && opts.log) console.log(cls, {setOut, back, waitedWhy});
  }
  return out; }

if (process.argv[1] && process.argv[1].endsWith('finder.mjs')){
  const all = [...await data(), ...await rule({log: 1}), ...await sim({log: 1, days: +(process.argv[2] || 50)})];
  for (const f of all) console.log(f.sev, f.text, f.where || ''); console.log(all.filter(f => f.sev === 'error').length ? 'finder: FAIL' : 'finder: pass');
}
