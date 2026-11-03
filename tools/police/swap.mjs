// Checks for iq-m5-093: changing heroes in and out of the Company, and everything that follows (the user, 3 Nov: "does
// the game account for if i wish to change heroes out from the company? ... the whole she-bang ripple effect").
//   data   the tip and the handbook page say how to swap and what follows; a swap that would leave the Company with
//          nobody at the front or nobody who heals is refused with its reason (swapWhy)
//   sim    a seasoned guild with heroes to spare, a swap played in every situation: at the hall, resting in a town far
//          away, camped at a dungeon, inside a dungeon, on the road, with the one leaving carried wounded or away with
//          the healers, with the newcomer out on a squad's contract or standing in already, at a forward camp. Each is
//          played on for days against the continuity engine, and held to the swap's own rules: never more than four go
//          into a dungeon; the one leaving fights on only while standing in for a newcomer still on the way, then goes
//          home by the roads (or stays while wounded: the wounded never go home alone); the newcomer travels to the
//          Company and joins it where it rests; a squire and a colt stay with their own hero; nothing in the pack is
//          lost or doubled; every feed line names only heroes of the guild and reads cleanly
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player, lineFaults } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], at = 'src/sim/company.js', Co = await imp('src/sim/company.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), G = await imp('src/sim/guild.js');
  const t = TI.tipOf && TI.tipOf('company'); if (!t || !/swap/i.test(t.how || '') || !/home|travel/i.test((t.how || '') + (t.forWhat || ''))) out.push(F('error', 'swap', 'The Company\'s tip does not say how to swap a hero and what follows (the newcomer travels to the Company, the one leaving goes home).', 'src/view/tips.js'));
  const P = HB.HANDBOOK.find(p => p.id === 'company'); if (!P || !/swap/i.test(P.you || '') || !/home/i.test(P.you + P.guild)) out.push(F('error', 'swap', 'The handbook\'s Company page does not say what follows a swap.', 'src/view/handbook.js'));
  // the seats: a swap that takes away the only one at the front or the only one who heals is refused, with its reason
  const g = G.newGuild(); g.realm.seed = 9301; const C = Co.fixCompany(g), heal = C.members.find(n => /paladin|cleric/.test(g.heroes[n].cls));
  g.heroes['Tamsin Vale'] = {cls: 'mage', lv: 1, xp: 0, perks: [], acumen: .6, traits: ['curious'], gear: {}, mood: 0, duty: 'party', came: {by: 'start'}};
  const why = Co.swapWhy ? Co.swapWhy(g, 'Tamsin Vale', heal) : null;
  if (!why || !/heal|front/.test(why)) out.push(F('error', 'swap', `Swapping ${heal} (the Company's only healer) for a mage is not refused with its reason.`, at));
  if (Co.promote(g, 'Tamsin Vale', heal)) out.push(F('error', 'swap', 'promote() took a swap that leaves the Company without its seats.', at));
  // a tale of a hero's own waits while they are out of the Company (sim/arcs.js ownAway)
  { const A = await imp('src/sim/arcs.js'), QL = await imp('src/sim/questlog.js'), Ar = A.fixArcs(g), mage = C.members.find(n => g.heroes[n].cls === 'mage');
    Ar.touched = mage; Ar.on.own_touched = {step: 1, since: 1, hours: 0};
    if (!Co.promote(g, 'Tamsin Vale', mage)) out.push(F('error', 'swap', `Swapping ${mage} for another mage was refused.`, at));
    if (A.arcSites(g).includes('hollowmere')) out.push(F('error', 'swap', `"The Touched One" still sends the Company to Hollowmere Deep with ${mage} out of it.`, 'src/sim/arcs.js'));
    A.arcAfterContract(g, 'hollowmere', true); if (Ar.on.own_touched.step !== 1) out.push(F('error', 'swap', `"The Touched One" moved on without ${mage}, whose tale it is.`, 'src/sim/arcs.js'));
    const j = A.journal(g).open.find(x => x.id === 'own_touched'); if (!j || !j.now.includes(`waits for ${mage}`)) out.push(F('error', 'swap', 'The journal does not say a hero\'s own tale waits for them.', 'src/sim/arcs.js'));
    const L = QL.questLog(g), q = L.find(x => x.key === 'arc:own_touched');
    if (!q || !(q.target && q.target.wait && q.target.wait.includes(mage))) out.push(F('error', 'swap', 'The quest log sends the Company on a hero\'s own tale without them.', 'src/sim/questlog.js')); }
  return out;
}

/* the extra heroes a seasoned guild has to swap in: one of each kind of seat, and a spare */
const SPARE = [['cleric', 'Ysolde Marr', ['pious']], ['knight', 'Garran Holt', ['brave']], ['rogue', 'Pell Ashdown', ['curious']], ['bard', 'Corwen Lisle', ['cheerful']], ['ranger', 'Hesta Brook', ['vigilant']]];
const SITUATIONS = ['hall', 'town', 'sitecamp', 'delve', 'road', 'carried', 'healers', 'onsquad', 'standin', 'camp', 'twice'];

export async function sim(opts){
  const o = opts || {}, out = [], seen = new Map(), add = (sev, text, where) => { const k = sev + text.replace(/\d+/g, '#'); if (seen.has(k)) return; seen.set(k, 1); out.push(F(sev, 'swap', text, where)); };
  const Re = await imp('src/sim/realm.js'), Co = await imp('src/sim/company.js'), Ct = await imp('src/sim/continuity.js'), I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), H = await imp('src/sim/hall.js'),
    RJ = await imp('src/sim/rejoin.js'), Ba = await imp('src/sim/camps.js'), BN = await imp('src/sim/banter.js'), CL = await imp('src/sim/classes.js'), W = await imp('src/sim/world.js');
  const { HOUR, DAY, dayNo, siteById, chart } = Re, report = [], SW = (a, b, c) => Co.swapWhy ? Co.swapWhy(a, b, c) : null;
  for (const sit of o.only || SITUATIONS){
    const P = await player(7300 + SITUATIONS.indexOf(sit)*131), { g, advance, hooks } = P, where = () => `${sit}, day ${dayNo(g)} ${Math.floor((g.clock % DAY)/HOUR)}:00`;
    // seasoned: level 24, rank C, the map charted, five more heroes at the hall
    for (const [cls, n, tr] of SPARE) g.heroes[n] = {cls, lv: 24, xp: 0, perks: [], acumen: .65, traits: tr, gear: {}, mood: .1, duty: 'party', came: {by: 'start'}};
    for (const [n, h] of Object.entries(g.heroes)){ h.lv = 24; h.gear = I.starterKit(RNG.rng(n.length*7 + 3), h.cls, 24); }
    g.realm.renown = 16000; g.realm.rank = 'C'; g.rooms.maproom = 2; chart(g); g.gold = 20000;
    const C = Co.fixCompany(g);
    let prev = Ct.snapshot(g), did = null, fault = 0, setNextOnce = false;
    const breaks = () => { for (const b of Ct.continuity(g, prev)){ add('error', `${sit}: ${b.k}: ${b.text}`, where()); fault++; } prev = Ct.snapshot(g); };
    // what to swap: a member who is not the only healer or the only one at the front, for a spare of the same kind of seat
    const busy = n => ((g.squads && g.squads.list) || []).some(q => q.trip && (q.trip.party || q.members).includes(n)) || RJ.rejoinOf(g, n);
    const pickPair = (fromList) => { for (const out1 of fromList) for (const [, n] of SPARE){ if (C.members.includes(n) || busy(n)) continue; if (!SW(g, n, out1)) return [n, out1]; } return null; };
    const doSwap = (n, out1, how) => { const h1 = g.heroes[out1]; h1.squire = h1.squire || {name: 'Tobin Reed', since: dayNo(g), by: 'you', unpaid: 0, paidDay: dayNo(g)}; h1.colt = h1.colt || {name: 'Bramble', since: dayNo(g)};
      const pk = ((g.company || {}).pack || {}).items || [], before = pk.length;
      const ok = Co.promote(g, n, out1); if (!ok){ add('error', `${sit}: the swap of ${out1} for ${n} was refused (${Co.swapWhy ? Co.swapWhy(g, n, out1) : 'no reason'}).`, where()); return; }
      did = {n, out: out1, at: g.clock, how, pack: before, joinedAt: null, leftAt: null}; };
    hooks.delve.push(T => {
      const fit = (T.party || []).filter(n => g.heroes[n] && !H.injured(g, g.heroes[n]));
      if (fit.length > 4) add('error', `${sit}: ${fit.length} heroes go into ${T.site} with the Company (${fit.join(', ')}).`, where());
      if (did){ const keep = Co.keptWith(g);
        for (const n of T.party || []) if (!C.members.includes(n) && !keep.has(n)) add('error', `${sit}: ${n} goes into ${T.site} with the Company though not of it nor keeping anyone's seat.`, where()); }
      if (sit === 'delve' && !did && dayNo(g) >= 3){ const pr = pickPair(C.members.filter(m => (T.party || []).includes(m))); if (pr) doSwap(pr[0], pr[1], 'inside a dungeon'); } });
    hooks.settled.push(() => { const T = g.realm.trip; if (did || !T || !T.party) return;
      if (sit === 'carried' && dayNo(g) >= 3){ const m = C.members.find(n => T.party.includes(n) && !/paladin|cleric/.test(g.heroes[n].cls)); if (m){ g.heroes[m].injuredUntil = g.clock + 14*HOUR; did = {pending: m}; } }
      if (sit === 'healers' && dayNo(g) >= 3){ const m = C.members.find(n => T.party.includes(n) && !/paladin|cleric/.test(g.heroes[n].cls)); if (m){ g.heroes[m].injuredUntil = g.heroes[m].graveUntil = g.clock + 5*DAY; did = {pending: m}; } } });
    const DAYS = o.days || 12;
    for (let h = 0; h < DAYS*24; h++){
      const T = g.realm.trip;
      if (!setNextOnce && ['town', 'camp', 'road'].includes(sit) && h === 6){ Co.setNext(g, sit === 'camp' ? 'highmoor' : W.PLACES.filter(p => !p.dyn && p.id !== 'town').map(p => [p, Co.legHours(g, Co.pathBetween('hall', p.id, g))]).sort((a, b) => b[1] - a[1])[3][0].id); setNextOnce = true; }
      if (g.realm.campAsk && !g.realm.campAsk.answer) Ba.answerCamp(g, true);
      if (!did && (h >= 4 || sit === 'hall')){
        const away = T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall');
        if (sit === 'hall' && (!T || (T.phase === 'home' && (T.place || 'hall') === 'hall'))){ const pr = pickPair(C.members); if (pr) doSwap(pr[0], pr[1], 'at the hall'); }
        if (sit === 'town' && away && T.phase === 'home' && W.placeById(T.place) && T.place !== 'town'){ const pr = pickPair(C.members.filter(m => T.party.includes(m))); if (pr) doSwap(pr[0], pr[1], `resting in ${T.place}`); }
        if (sit === 'twice' && away && T.phase === 'home' && siteById(T.place)){ const pr = pickPair(C.members.filter(m => T.party.includes(m))); if (pr){ doSwap(pr[0], pr[1], `camped at ${T.place}`); did.first = pr[0]; } }
        if (sit === 'sitecamp' && away && T.phase === 'home' && siteById(T.place)){ const pr = pickPair(C.members.filter(m => T.party.includes(m))); if (pr) doSwap(pr[0], pr[1], `camped at ${T.place}`); }
        if (sit === 'road' && away && (T.phase === 'out') && g.clock - T.start > HOUR && T.end - g.clock > 3*HOUR){ const pr = pickPair(C.members.filter(m => T.party.includes(m))); if (pr) doSwap(pr[0], pr[1], 'on the road'); }
        if (sit === 'camp' && away && T.phase === 'home' && g.realm.camp && !g.realm.camp.packed && (Ba.isCamp(T.place) || T.place === g.realm.camp.place)){ const pr = pickPair(C.members.filter(m => T.party.includes(m))); if (pr) doSwap(pr[0], pr[1], `at the forward camp ${T.place}`); }
        if (sit === 'onsquad'){ const S = (g.squads && g.squads.list) || [], q = S.find(z => z.trip && (g.clock < z.trip.arrive)); if (q){ const n = (q.trip.party || q.members).find(x => g.heroes[x]), out1 = C.members.find(m => !SW(g, n, m)); if (n && out1) doSwap(n, out1, `with ${n} out on a squad's contract`); } }
        if (sit === 'standin' && away && T.phase === 'home' && T.place !== 'hall'){ const s = T.party.find(x => !C.members.includes(x)), m = C.members.find(x => g.heroes[x].cls === 'mage'); if (s && m && !SW(g, s, m)) doSwap(s, m, `${s} standing in, made a member in ${m}'s place`); }
      }
      if (sit === 'twice' && did && did.first && !did.second && g.clock - did.at > 2*HOUR){ const a = did.first, Wn0 = Ct.whereAll(g);
        if ((Wn0[a] || {}).with === 'company') did.second = 'too late'; else { const b = SPARE.map(x => x[1]).find(x => !C.members.includes(x) && !busy(x) && !SW(g, x, a)); if (b){ const out0 = did.out; did.second = b; if (!Co.promote(g, b, a)) add('error', `twice: ${b} could not take the place of ${a}, who was still on the way.`, where());
          else { did.n = b; did.out = out0; did.extra = a; } } } }
      if (did && did.pending){ const m = did.pending, Tn = g.realm.trip; const carried = (Tn.carry || []).includes(m), healing = RJ.rejoinOf(g, m);
        if ((sit === 'carried' && carried && Tn.phase === 'home') || (sit === 'healers' && healing)){ did = null; const pr = pickPair([m]); if (pr) doSwap(pr[0], pr[1], sit === 'carried' ? 'with the one leaving carried wounded' : 'with the one leaving away with the healers'); } }
      // a seat left empty at the start: a stand-in fills it when the Company sets out; then the stand-in is made a member
      if (sit === 'standin' && h === 0){ const n = C.members.find(x => g.heroes[x].cls === 'ranger'); if (n && !Co.dismiss(g, n)) add('error', `standin: ${n} could not leave the Company at the hall.`, where()); }
      try { advance(HOUR); } catch (e){ add('error', `${sit}: the simulation crashed: ${e.message}`, `${where()} · ${String(e.stack).split('\n')[1] || ''}`.trim()); break; }
      breaks();
      if (process.env.SWAPV && did && !did.pending){ const T2 = g.realm.trip; console.log(sit, h, ((g.clock - did.at)/HOUR).toFixed(0), T2 && T2.phase, T2 && (T2.place || T2.site || T2.dest), JSON.stringify(T2 && T2.party), JSON.stringify(T2 && T2.carry), JSON.stringify((g.realm.rejoin || []).map(q => [q.name, q.phase, q.to, q.home])), JSON.stringify(C.hand)); }
      if (did && !did.pending){ const Wn = Ct.whereAll(g), Tn = g.realm.trip, homeNow = !Tn || (Tn.phase === 'home' && (Tn.place || 'hall') === 'hall');
        if (did.joinedAt == null && (homeNow ? !!(Tn && (Tn.party || []).includes(did.n)) : (Wn[did.n] || {}).with === 'company')) did.joinedAt = g.clock;
        if (did.leftAt == null && (Wn[did.out] || {}).with !== 'company' && !(Tn && (Tn.party || []).includes(did.out) && !homeNow)) did.leftAt = g.clock;
        if (did.homeAt == null && ['hall', 'squad-road', 'squad-dungeon', 'squad-work'].includes((Wn[did.out] || {}).k) && !(Tn && (Tn.party || []).includes(did.out) && !homeNow) && !RJ.rejoinOf(g, did.out)) did.homeAt = g.clock;
        const h1 = g.heroes[did.out]; if (!h1.squire && !did.squireGone) add('error', `${sit}: ${did.out}'s squire went missing after the swap.`, where());
        if (!h1.colt) add('error', `${sit}: ${did.out}'s colt went missing after the swap.`, where());
        for (const [m, h2] of Object.entries(g.heroes)) if (m !== did.out && h2.squire && h2.squire.name === 'Tobin Reed') add('error', `${sit}: ${did.out}'s squire moved to ${m}.`, where());
        // the one leaving: never in the party once the newcomer is with it (an hour's grace while they rest)
        if (did.joinedAt != null && Tn && Tn.phase === 'home' && (Tn.party || []).includes(did.out) && !homeNow && g.clock - did.joinedAt > 2*HOUR && !H.injured(g, h1)) add('error', `${sit}: ${did.out} is still with the Company at ${Tn.place} two hours after ${did.n} took their place.`, where());
      }
      if (fault > 20) break;
    }
    if (!did || did.pending) add('warn', `${sit}: the situation never came up in ${DAYS} days, so the swap was not played.`, sit);
    else { const hrs = v => v == null ? 'never' : `${((v - did.at)/HOUR).toFixed(0)} h`; report.push(`${sit} (${did.how}): ${did.n} with the Company after ${hrs(did.joinedAt)}, ${did.out} away from it after ${hrs(did.leftAt)} and home after ${hrs(did.homeAt)}`);
      if (did.joinedAt == null){ const rq = RJ.rejoinOf(g, did.n); add('error', `${sit}: ${did.n} never reached the Company in ${DAYS} days after the swap ${did.how}${rq ? ` (${RJ.rejoinLine(g, rq)})` : ''}.`, where()); }
      if (did.extra){ const rq = RJ.rejoinOf(g, did.extra), W2 = Ct.whereAll(g); if ((W2[did.extra] || {}).with === 'company' || (rq && rq.to !== 'hall')) add('error', `twice: ${did.extra}, swapped out again before reaching the Company, did not go home (${rq ? RJ.rejoinLine(g, rq) : 'with the Company'}).`, where()); }
      if (did.leftAt == null) add('error', `${sit}: ${did.out} never left the Company in ${DAYS} days after being swapped out ${did.how}.`, where());
      else if (did.homeAt == null){ const rq = RJ.rejoinOf(g, did.out); if (!rq || rq.to !== 'hall') add('error', `${sit}: ${did.out} left the Company but is not on the way home (${rq ? RJ.rejoinLine(g, rq) : 'nowhere'}).`, where()); }
      // the conversations: the new mix can still talk (parts are cast by calling, sim/classes.js castParts; a line that names an
      // absent founder names whoever plays the part, sim/talk.js fillNames, checked live with a founder-free party)
      { const Tn = g.realm.trip, hs = ((Tn && Tn.party) || C.members).filter(x => g.heroes[x]).map(x => ({name: x, cls: g.heroes[x].cls})), ok = BN.CONVOS.filter(c => c.tags.includes('walk') && CL.castParts(hs, c.cast)).length;
        if (!ok) add('error', `${sit}: the Company after the swap (${hs.map(x => x.name).join(', ')}) cannot be cast in a single walking conversation.`, where()); }
      // the feed's lines read cleanly and name only the guild's heroes
      for (const e of (g.realm.feed || [])) for (const fl of lineFaults(e.text)) add('warn', `${sit}: a feed line has ${fl}: "${e.text}"`, where()); }
  }
  if (o.print) for (const l of report) console.log('  ' + l);
  if (!out.length) out.push(F('info', 'swap', `Swaps played in ${report.length} situations, no breaks. ${report.join('; ')}.`, 'tools/police/swap.mjs'));
  return out;
}

/* the user's own case (3 Nov): the founders swapped out for recruits, all four at once, and one of them back later.
   Their fixed voices and parts never go to anyone else; their colts, squires, kept gear and local names stay theirs; a
   tale of one of their own waits for them and goes on once they are back with the Company */
export async function founders(opts){
  const o = opts || {}, out = [], seen = new Set(), add = (sev, text, where) => { const k = sev + text.replace(/\d+/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F(sev, 'swap', text, where)); };
  const Re = await imp('src/sim/realm.js'), Co = await imp('src/sim/company.js'), Ct = await imp('src/sim/continuity.js'), I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), H = await imp('src/sim/hall.js'),
    RJ = await imp('src/sim/rejoin.js'), GE = await imp('src/sim/gear.js'), A = await imp('src/sim/arcs.js'), V = await imp('src/sim/voices.js'), BN = await imp('src/sim/banter.js'), CL = await imp('src/sim/classes.js'), P0 = await imp('src/sim/people.js');
  const { HOUR, DAY, dayNo, chart } = Re, FOUND = P0.FOUNDERS.map(f => f.name), report = [];
  const { g, advance } = await player(7919), where = () => `founders, day ${dayNo(g)} ${Math.floor((g.clock % DAY)/HOUR)}:00`;
  for (const [cls, n, tr] of SPARE) g.heroes[n] = {cls, lv: 24, xp: 0, perks: [], acumen: .65, traits: tr, gear: {}, mood: .1, duty: 'party', came: {by: 'start'}};
  for (const [n, h] of Object.entries(g.heroes)){ h.lv = 24; h.gear = I.starterKit(RNG.rng(n.length*7 + 3), h.cls, 24); }
  g.realm.renown = 16000; g.realm.rank = 'C'; g.rooms.maproom = 2; chart(g); g.gold = 20000;
  const C = Co.fixCompany(g), mark = {};
  // what is the founders' own: a colt, a squire, a local name, a piece kept for Wren, Odrin's own tale
  for (const f of FOUND){ const h = g.heroes[f]; h.colt = {name: f + '\'s colt', since: 1}; h.squire = {name: 'Squire of ' + f, since: 1, by: 'you', unpaid: 0, paidDay: 1}; h.epithets = [{place: 'reedmarsh', form: 'the Eel-Catcher', day: 1}];
    mark[f] = {voice: V.voiceFor(Object.assign({name: f}, h)), stamp: JSON.stringify(V.stampOf(f))}; }
  const ring = I.makeItem(RNG.rng(5), 26, 0, 'epi', {slot: 'ring', kind: 'ring'}); ring.uid = 'i' + (g.nextItem++); g.stash.push(ring);
  if (GE.keepPiece(g, ring.uid, 'Wren') !== 'ok') add('error', 'KEEP FOR Wren failed on a ring in the stash.', where());
  const Ar = A.fixArcs(g); Ar.touched = 'Odrin'; Ar.on.own_touched = {step: 1, since: 1, hours: 0}; g.qlog = g.qlog || {}; ((g.qlog.acc = g.qlog.acc || {}))['arc:own_touched'] = true;
  // all four out at the hall, in an order that keeps the seats (a cleric first, then a knight for the front)
  for (const [n, f] of [['Ysolde Marr', 'Odrin'], ['Garran Holt', 'Brann'], ['Pell Ashdown', 'Wren'], ['Corwen Lisle', 'Brynja']]){ const why = Co.swapWhy(g, n, f); if (why || !Co.promote(g, n, f)) add('error', `${n} could not take ${f}'s place at the hall (${why || 'refused'}).`, where()); }
  if (FOUND.some(f => C.members.includes(f))) add('error', `Founders still in the Company after all four were swapped out: ${C.members.join(', ')}.`, where());
  { const wrong = FOUND.filter(f => !['paladin', 'cleric'].includes(g.heroes[f].cls) && !Co.swapWhy(g, f, 'Ysolde Marr')); if (wrong.length) add('error', `Swapping out the Company's only healer for ${wrong.join(', ')} was allowed.`, where()); }
  let prev = Ct.snapshot(g), back = null, odrinWith = null, stepBefore = null;
  const check = () => {
    for (const b of Ct.continuity(g, prev)) add('error', `founders: ${b.k}: ${b.text}`, where()); prev = Ct.snapshot(g);
    for (const f of FOUND){ const h = g.heroes[f];
      if (!h.colt || h.colt.name !== f + '\'s colt') add('error', `${f}'s colt is gone or changed after the swaps.`, where());
      if (!h.squire || h.squire.name !== 'Squire of ' + f) { if (!(h.squire === null)) add('error', `${f}'s squire is gone or changed after the swaps.`, where()); }
      if (!(h.epithets || []).some(e => e.form === 'the Eel-Catcher')) add('error', `${f}'s local name is gone after the swaps.`, where());
      if (V.voiceFor(Object.assign({name: f}, h)) !== mark[f].voice || JSON.stringify(V.stampOf(f)) !== mark[f].stamp) add('error', `${f}'s voice changed after the swaps.`, where()); }
    for (const [n, h] of Object.entries(g.heroes)) if (!FOUND.includes(n)){ for (const f of FOUND) if (V.voiceFor(Object.assign({name: n}, h)) === mark[f].voice && JSON.stringify(V.stampOf(n)) === mark[f].stamp) add('error', `${n} speaks with ${f}'s own voice.`, where());
      for (const s of I.SLOTS) if (h.gear && h.gear[s] === ring) add('error', `The ring kept for Wren is worn by ${n}.`, where()); }
    const inStash = g.stash.includes(ring), worn = Object.values(g.heroes.Wren.gear || {}).includes(ring), packed = (((g.company || {}).pack || {}).items || []).includes(ring);
    if (!inStash && !worn && !packed) add('error', 'The ring kept for Wren was sold, salvaged or lost after the swaps.', where());
    const T = g.realm.trip; if (T && T.party && T.phase !== 'home') for (const f of FOUND) if (T.party.includes(f) && !C.members.includes(f) && !Co.keptWith(g).has(f)) add('error', `${f} goes with the Company though swapped out of it.`, where()); };
  for (let h = 0; h < (o.days || 10)*24; h++){
    // a founder comes back: Odrin in Pell's place once the Company rests away from the hall
    const T = g.realm.trip;
    if (!back && h > 48 && T && T.phase === 'home' && T.place && T.place !== 'hall'){ const why = Co.swapWhy(g, 'Odrin', 'Pell Ashdown'); if (why) add('error', `Odrin could not come back in Pell Ashdown's place (${why}).`, where());
      else { Co.promote(g, 'Odrin', 'Pell Ashdown'); back = g.clock; stepBefore = Ar.on.own_touched && Ar.on.own_touched.step;
        if (!A.ownAway(g, 'own_touched') && !(T.party || []).includes('Odrin')) add('error', 'Odrin\'s own tale went on the moment he was named, before he was with the Company.', where()); } }
    try { advance(HOUR); } catch (e){ add('error', `founders: the simulation crashed: ${e.message}`, `${where()} · ${String(e.stack).split('\n')[1] || ''}`.trim()); break; }
    check();
    if (!back && Ar.on.own_touched && Ar.on.own_touched.step !== 1) add('error', 'Odrin\'s own tale ("The Touched One") moved on while he was out of the Company.', where());
    if (!back){ const j = A.journal(g).open.find(x => x.id === 'own_touched'); if (j && !/waits for Odrin/.test(j.now)) add('error', 'The journal does not say Odrin\'s tale waits for him.', where()); }
    if (back && odrinWith == null && ((Ct.whereAll(g).Odrin || {}).with === 'company')) odrinWith = g.clock;
  }
  // the conversations of the Company now: castable, and no founder's own part given to a recruit
  { const hs = C.members.map(n => ({name: n, cls: g.heroes[n].cls})), ok = BN.CONVOS.filter(c => c.tags.includes('walk') && CL.castParts(hs, c.cast)).length;
    if (!ok) add('error', `The Company after the swaps (${C.members.join(', ')}) cannot be cast in a walking conversation.`, where());
    for (const h of hs) if (!FOUND.includes(h.name) && Object.keys(CL.FOUNDER_PART).includes(h.name)) add('error', `${h.name} plays a founder's own part.`, where()); }
  if (!back) add('warn', 'founders: the Company never rested away from the hall, so a founder coming back was not played.', where());
  else if (odrinWith == null){ const rq = RJ.rejoinOf(g, 'Odrin'); add('error', `Odrin, brought back into the Company, never reached it (${rq ? RJ.rejoinLine(g, rq) : 'no journey'}).`, where()); }
  report.push(`all four founders out at the hall for recruits; Odrin back ${back ? `after ${((back)/HOUR | 0)} h of play, with the Company ${odrinWith == null ? 'never' : `${((odrinWith - back)/HOUR).toFixed(0)} h later`}` : 'never'}; his tale ${Ar.on.own_touched ? `at step ${Ar.on.own_touched.step + 1}` : 'done'}`);
  if (o.print) for (const l of report) console.log('  ' + l);
  if (!out.length) out.push(F('info', 'swap', `Founders swapped out and back, no breaks: ${report.join('; ')}.`, 'tools/police/swap.mjs'));
  return out;
}

/* real contracts with the Company after founders are swapped out: no line names a founder who is not there, nobody speaks
   to themself by name (sim/talk.js fillNames, castParts) */
export async function live(opts){
  const out = [], seen = new Set(), R = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js'), P0 = await imp('src/sim/people.js'), FOUND = P0.FOUNDERS.map(f => f.name), FC = Object.fromEntries(P0.FOUNDERS.map(f => [f.name, f.cls]));
  const add = (sev, text, where) => { const k = sev + text.replace(/"[^"]*"/g, '').replace(/\d+/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F(sev, 'swap', text, where)); };
  const PARTIES = {'four recruits': [['Garran Holt', 'knight'], ['Ysolde Marr', 'cleric'], ['Pell Ashdown', 'rogue'], ['Corwen Lisle', 'bard']],
    'Brann and three recruits': [['Brann', FC.Brann], ['Hesta Brook', 'ranger'], ['Tamsin Vale', 'mage'], ['Garran Holt', 'knight']],
    'Wren and Brynja with two recruits': [['Wren', FC.Wren], ['Brynja', FC.Brynja], ['Ysolde Marr', 'cleric'], ['Tamsin Vale', 'mage']],
    'Odrin back with three recruits': [['Odrin', FC.Odrin], ['Garran Holt', 'knight'], ['Ysolde Marr', 'cleric'], ['Hesta Brook', 'ranger']]};
  for (const [label, P] of Object.entries(PARTIES)) for (const gr of (opts && opts.grades) || [1, 4]){
    const site = Re.SITES.filter(s => s.grade === gr)[0], G = Re.GRADES[gr], party = P.map(([name, cls]) => ({name, cls, lv: site.level, traits: []}));
    const run = R.newRun({seed: 4093 + gr*17 + label.length, level: site.level, grade: gr, floors: G.floors, finalBoss: G.final, deathmark: G.deathmark, party, site: site.id, name: site.name}), names = new Set(P.map(p => p[0])), heard = new Set(), where = `${site.name}, ${label}`;
    try { while (!run.result && run.t < 9000){ R.step(run);
      for (const b of run.bubbles) if (!heard.has(b)){ heard.add(b); const who = run.heroes.find(h => h.id === b.id);
        for (const f of FOUND) if (!names.has(f) && new RegExp('\\b' + f + '\\b').test(b.text)) add('error', `A line names ${f}, who is not in the Company (${[...names].join(', ')}): "${b.text.slice(0, 100)}"`, where);
        if (who && new RegExp('(^|[.!?] )' + who.name.split(' ')[0] + '[,!?.]|, ' + who.name.split(' ')[0] + '[.!?]').test(b.text)) add('error', `${who.name} speaks to themself by name: "${b.text.slice(0, 100)}"`, where); } } }
    catch (e){ add('error', `A contract crashed: ${e.message}`, where); continue; }
    if (!run.result) add('error', 'A contract did not end.', where); }
  if (!out.length) out.push(F('info', 'swap', `Contracts with founders swapped out (${Object.keys(PARTIES).join('; ')}): no line names an absent founder.`, 'tools/police/swap.mjs'));
  return out;
}
