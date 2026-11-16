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
      // (the player's hand is a step of its own: what an answer sets going is checked against the hour before it, and the
      // hour's play against the state the answer left)
      for (const b of Ct.continuity(g, prev)) { tally.breaks++; add(`continuity: ${b.text || b}`, `seed ${seed}, day ${dayNo(g)}, the player's hand`); } prev = Ct.snapshot(g);
      const T0 = g.realm.trip, party0 = T0 && T0.phase === 'home' ? (T0.party || []).slice() : null;
      advance(HOUR);
      for (const f of Fi.finderFaults(g)) add(f, `seed ${seed}, day ${dayNo(g)}`);
      for (const b of Ct.continuity(g, prev)) { tally.breaks++; add(`continuity: ${b.text || b}`, `seed ${seed}, day ${dayNo(g)}`); } prev = Ct.snapshot(g);
      const T = g.realm.trip, compOut = Fi.companyOutOnRun(g);
      // the Company setting out while one of its own is out on a run: three or more, a healer and a tank, no stand-in for them
      if (compOut.length && T && T.phase === 'out' && T.start > g.clock - HOUR && !(T.purpose && T.purpose.k === 'mend')){ const names = (T.party || []).filter(n => g.heroes[n]);      // (a journey to the healers with the wounded is the old rule's, and goes as it must)
        if (!Fi.canCarryOn(g, names)) add(`the Company set out with ${names.join(', ')} while ${compOut.map(L => L.name).join(', ')} was out on a run: three, a healer and a tank are needed`, `seed ${seed}, day ${dayNo(g)}`); else tally.carried++;
        const gap = Fi.unfilled(g, T.stand); if (gap.length && T.kind === 'contract'){ const lo = Fi.longOdds(g, T.site, names); if (lo) add(`the Company took ${T.site} short of ${gap.join(', ')} with nobody in the seat at long odds (${lo.p.toFixed(2)}): never a suicide mission`); }
        for (const L of compOut){ if ((T.party || []).includes(L.name)) add(`${L.name} out on a run and with the Company as it set out`); const s = (T.stand || {})[L.name]; if (s){ tally.stood = (tally.stood || 0) + 1; if (!(T.party || []).includes(s)) add(`${s} stands in for ${L.name} but is not with the Company`); } } }
      // a stand-in whose member is back hands the seat back where the Company stays (never two in one seat once it rests)
      if (T && T.phase === 'home' && T.party){ for (const [m, s] of Object.entries(T.stand || {})) if (T.party.includes(m) && T.party.includes(s) && h % 24 === 23) add(`${s} still in ${m}'s seat a day after ${m} was back`); }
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

/* the forced case: a founder sent from the hall; the Company carries on with three, a healer and a tank, or waits (stand-ins
   left out of reach, so the rule without them is what is read); then with a stand-in to be had, it takes the seat and
   gives it back */
export async function rule(opts){
  const out = [], add = (t, w) => out.push(F('error', 'finder', t, w || FI));
  const Fi = await imp(FI), Ri = await imp('src/sim/rivals.js'), Ct = await imp('src/sim/continuity.js'), { HOUR, dayNo } = await imp('src/sim/realm.js');
  for (const [cls, carry] of [['ranger', true], ['paladin', false]]){
    const {g, advance} = await player(cls === 'ranger' ? 6100 : 7300); let prev = Ct.snapshot(g), sent = null, setOut = false, back = false, waitedWhy = false;
    const keep = Fi.pickStandIn; Fi.FINDER_HOOKS.noStand = true;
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
    Fi.FINDER_HOOKS.noStand = false;
  }
  // with a stand-in to be had: the Paladin away, a hall hero takes the seat, the Company sets out, and after the run the
  // stand-in hands it back where the Company stays
  { const {g, advance} = await player(7300); let prev = Ct.snapshot(g), sent = null, stood = null, handed = false;
    for (let h = 0; h < 24*60 && !handed; h++){ const T = g.realm.trip, n = ((g.company || {}).members || []).find(x => g.heroes[x] && g.heroes[x].cls === 'paladin');
      if (!sent && dayNo(g) >= 12 && n && T && T.phase === 'home' && T.place !== 'hall' &&      /* (away from the hall, where a stand-in rides out to the Company; at the hall one only goes with it, iq-m5-297) */ !g.realm.request && Fi.mayGo(g, n, true) && Fi.pickStandIn(g, n)){
        const q = ((g.realm.rivals || {}).list || []).filter(z => z.alive && !z.trip && (z.heroes || []).length >= 3 && Ri.standWord(z.stand || 0) !== 'Nemesis').sort((a, b) => a.id - b.id)[0];
        const RM = await imp('src/sim/realm.js'), HN = RM.NODES.hall, s = q && RM.SITES.filter(x => !x.gone && x.grade <= 2 && (g.realm.sites[x.id] || {}).state === 'charted').sort((a, b) => Math.hypot(b.x - HN[0], b.y - HN[1]) - Math.hypot(a.x - HN[0], a.y - HN[1]))[0];      /* (the farthest such dungeon: a run long enough that a stand-in is worth calling, iq-m5-297's quicker roads) */
        if (q && s){ const L = Fi.startRun(g, n, q, s.id, {by: 'ask', fee: 10}); if (L) sent = {n, L}; } }
      advance(HOUR); for (const b of Ct.continuity(g, prev)) add(`continuity (stand-in): ${b.text || b}`, `day ${dayNo(g)}`); prev = Ct.snapshot(g);
      if (!sent) continue; const T2 = g.realm.trip;
      if (Fi.isOnFinderRun(g, sent.n) && T2 && (T2.stand || {})[sent.n] && (T2.party || []).includes(T2.stand[sent.n])) stood = T2.stand[sent.n];
      if (stood && !Fi.isOnFinderRun(g, sent.n) && T2 && (T2.party || []).includes(sent.n) && !(T2.party || []).includes(stood)) handed = true; }
    if (!sent) add('the stand-in case never sent the Paladin out (no stand-in to be had)');
    else { if (!stood) add('with a stand-in to be had, nobody took the Paladin\'s seat while he was out on a run'); else if (!handed) add(`${stood} never handed the Paladin's seat back after the run`); }
    if (opts && opts.log) console.log('stand-in', {stood, handed}); }
  // never a suicide mission: a short Company's read of a hard site falls under the bar, of an easy one does not
  { const Re = await imp('src/sim/realm.js'), G = {heroes: {A: {cls: 'paladin', lv: 8, gear: {}}, B: {cls: 'mage', lv: 8, gear: {}}, C: {cls: 'berserker', lv: 8, gear: {}}}, charter: {temperament: 'Steady'}};
    const hard = Re.SITES.filter(s => !s.dyn && s.grade >= 5)[0], easy = Re.SITES.filter(s => !s.dyn && s.grade === 1).sort((a, b) => a.level - b.level)[0];
    G.heroes.A.lv = G.heroes.B.lv = G.heroes.C.lv = easy.level + 2;
    if (!Fi.longOdds(G, hard, ['A', 'B', 'C'])) add(`three heroes of level ${easy.level + 2} would take on ${hard.name} (Grade ${hard.grade}): a suicide mission`);
    if (Fi.longOdds(G, easy, ['A', 'B', 'C'])) add(`three heroes at level would refuse ${easy.name}: the bar is too strict`); }
  return out; }

if (process.argv[1] && process.argv[1].endsWith('finder.mjs')){
  const all = [...await data(), ...await rule({log: 1}), ...await sim({log: 1, days: +(process.argv[2] || 50)})];
  for (const f of all) console.log(f.sev, f.text, f.where || ''); console.log(all.filter(f => f.sev === 'error').length ? 'finder: FAIL' : 'finder: pass');
}
