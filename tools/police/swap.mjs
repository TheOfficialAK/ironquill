// Checks for iq-m5-093, a Company of six (the user, 3 Nov): the four founders ride with the Company for good; rank C opens
// a fifth seat and rank A a sixth, filled, changed or emptied only by the player (the Steward suggests); and everything
// that follows a change in who sits in them.
//   data   seats by rank (4, 5 at C, 6 at A); a founder is never swapped out nor emptied; nothing past the rank's seats;
//          a newly opened seat brings the Steward's suggestion (the party rule first); an older save with a founder out
//          puts them back; the tips and the handbook page say what the seats are, how they open and how to fill them;
//          a tale of a hero's own waits while they are not with the Company; a bigger Company's dungeons
//   sim    a seasoned guild, an extra seat filled, changed or emptied in every situation: at the hall, resting in a
//          town far away, camped at a dungeon, inside a dungeon, on the road, with the one leaving carried wounded or
//          away with the healers, with the newcomer out on a squad's contract, at a forward camp, a change twice before
//          the newcomer arrives, a seat added and one emptied far from home, and six. Each is played on for days against
//          the continuity engine and held to the rules: never more than the seats go into a dungeon; the founders never
//          leave; the one leaving fights on only while keeping a newcomer's seat, then goes home by the roads (the
//          wounded once mended); the newcomer travels to the Company and joins it where it rests; squires and colts
//          stay with their hero; nothing in the pack lost or doubled; the feed reads cleanly
//   live   contracts with five and six: they finish, and no line names someone who is not there
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player, lineFaults } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], at = 'src/sim/company.js', Co = await imp('src/sim/company.js'), TI = await imp('src/view/tips.js'), HB = await imp('src/view/handbook.js'), G = await imp('src/sim/guild.js'), P0 = await imp('src/sim/people.js');
  for (const k of ['company', 'seats', 'founder']){ const t = TI.tipOf(k); if (!t || !t.how) out.push(F('error', 'swap', `The tip "${k}" is missing or has no HOW.`, 'src/view/tips.js')); }
  { const t = TI.tipOf('seats'); if (t && !(/\bC\b/.test(t.how) && /\bA\b/.test(t.how) && /ADD/.test(t.how))) out.push(F('error', 'swap', 'The seats\' tip does not say which ranks open them and how to fill them.', 'src/view/tips.js')); }
  const P = HB.HANDBOOK.find(p => p.id === 'company'); if (!P || !/rank C/.test(P.what) || !/ADD|CHANGE|EMPTY/.test(P.you) || !/home/i.test(P.guild)) out.push(F('error', 'swap', 'The handbook\'s Company page does not say what the seats are, how they open and what follows a change.', 'src/view/handbook.js'));
  const FOUND = P0.FOUNDERS.map(f => f.name), g = G.newGuild(); g.realm.seed = 9301; const C = Co.fixCompany(g);
  const add = (n, cls) => { g.heroes[n] = {cls, lv: 1, xp: 0, perks: [], acumen: .6, traits: ['curious'], gear: {}, mood: 0, duty: 'party', came: {by: 'start'}}; };
  add('Tamsin Vale', 'mage'); add('Ysolde Marr', 'cleric'); add('Garran Holt', 'knight');
  // seats by rank
  for (const [rk, n] of [['F', 4], ['D', 4], ['C', 5], ['B', 5], ['A', 6], ['S', 6]]){ g.realm.rank = rk; if (Co.seatsFor(g) !== n) out.push(F('error', 'swap', `Rank ${rk} gives ${Co.seatsFor(g)} seats, not ${n}.`, at)); }
  g.realm.rank = 'F';
  if (Co.promote(g, 'Tamsin Vale', null)) out.push(F('error', 'swap', 'A fifth hero joined the Company below rank C.', at));
  for (const f of FOUND){ if (!Co.swapWhy(g, 'Tamsin Vale', f)) out.push(F('error', 'swap', `${f}, a founder, could be swapped out.`, at)); if (Co.dismiss(g, f)) out.push(F('error', 'swap', `${f}, a founder, could be emptied out of the Company.`, at)); }
  g.realm.rank = 'C';
  if (!Co.promote(g, 'Tamsin Vale', null)) out.push(F('error', 'swap', `The fifth seat at rank C could not be filled (${Co.swapWhy(g, 'Tamsin Vale', null)}).`, at));
  if (Co.promote(g, 'Ysolde Marr', null)) out.push(F('error', 'swap', 'A sixth hero joined the Company at rank C.', at));
  if (!Co.promote(g, 'Ysolde Marr', 'Tamsin Vale') || C.members.includes('Tamsin Vale')) out.push(F('error', 'swap', 'CHANGE on the fifth seat did not put the new hero in the old one\'s place.', at));
  if (!Co.dismiss(g, 'Ysolde Marr') || C.members.length !== 4) out.push(F('error', 'swap', 'EMPTY on the fifth seat did not empty it.', at));
  // the Steward's suggestion when a seat opens: someone who heals when the Company lacks one (here it has the paladin), else a calling it lacks
  { g.realm.rank = 'A'; C.opened = 4; g.realm.seatAsk = null; const CM = await imp('src/sim/company.js'); CM.seatHour(g); const A = g.realm.seatAsk;
    if (!A || !A.n || A.seat !== 5) out.push(F('error', 'swap', 'A seat newly opened brought no suggestion from the Steward.', at));
    else { if (!/a calling the Company does not have|another/.test(A.why)) out.push(F('warn', 'swap', `The Steward's suggestion says "${A.why}".`, at)); CM.answerSeat(g, true); if (!C.members.includes(A.n)) out.push(F('error', 'swap', 'Taking the Steward\'s suggestion did not seat the hero.', at)); CM.seatHour(g); if (!g.realm.seatAsk || g.realm.seatAsk.seat !== 6) out.push(F('error', 'swap', 'The sixth seat brought no suggestion after the fifth was filled.', at)); } }
  // an older save: a founder swapped out before the Company of six takes their seat back
  { const g2 = G.newGuild(); g2.realm.seed = 9302; const C2 = Co.fixCompany(g2); g2.heroes['Garran Holt'] = {cls: 'knight', lv: 1, xp: 0, perks: [], acumen: .6, traits: [], gear: {}, mood: 0, duty: 'party', came: {by: 'start'}};
    C2.members[1] = 'Garran Holt'; Co.fixCompany(g2); if (!C2.members.includes(FOUND[1]) || C2.members.includes('Garran Holt')) out.push(F('error', 'swap', `An older save with ${FOUND[1]} swapped out did not put them back (${C2.members.join(', ')}).`, at)); }
  // WHO TAKES THE SEAT (view/companyswap.js, 429): it suggests only heroes who may take the seat and do its work, five at
  // most, and loses nobody: everyone outside the Company is on the list, whoever cannot with the reason
  { const CS = await imp('src/view/companyswap.js'), IT = await imp('src/sim/items.js'), CL = await imp('src/sim/classes.js'), R = await imp('src/sim/rng.js'), r = R.rng(429), g4 = G.newGuild(); g4.realm.seed = 9303; g4.realm.rank = 'A'; const C4 = Co.fixCompany(g4);
    const put = (n, cls, lv) => { g4.heroes[n] = {cls, lv, xp: 0, perks: [], acumen: .6, traits: [], gear: IT.starterKit(r, cls, lv), mood: 0, duty: 'party', came: {by: 'start'}}; };
    put('Aelred Northey', 'cleric', 20); C4.members.push('Aelred Northey'); CL.CALLINGS.forEach((c, i) => { put(`Ada Marsh${i}`, c, 22); put(`Bram Holt${i}`, c, 6 + i); }); g4.heroes[C4.members[0]].cls = 'knight';
    for (const o of ['Aelred Northey', null]){ const S = CS.swapList(g4, o), all = Object.keys(g4.heroes).filter(n => !C4.members.includes(n));
      if (S.rows.length !== all.length) out.push(F('error', 'swap', `Who takes the seat lists ${S.rows.length} of ${all.length} heroes.`, 'src/view/companyswap.js'));
      if (!S.best.length || S.best.length > CS.SWAP.best || S.best.some(q => q.no || !q.why || (o && !CL.isHealer(q.h.cls)))) out.push(F('error', 'swap', `Who takes the seat suggests ${S.best.map(q => `${q.n} (${q.h.cls}${q.no ? ', refused' : ''})`).join(', ') || 'nobody'} for ${o || 'the open seat'}.`, 'src/view/companyswap.js'));
      if (o && !S.rows.some(q => q.no) || S.rows.some(q => (q.no || null) !== (Co.swapWhy(g4, q.n, o) || null))) out.push(F('error', 'swap', 'Who takes the seat does not say who cannot, and why.', 'src/view/companyswap.js'));
      for (const q of S.rows) for (const t of [q.why, q.loss && q.loss[1]]) if (t && (lineFaults(t).length || /undefined|NaN/.test(t))) out.push(F('error', 'swap', `"${t}" reads badly.`, 'src/view/companyswap.js')); } }
  // a squad's open seat, its captain and the Party Finder's WHO COULD GO (433): the same rule for each list. It suggests only
  // heroes who may be picked, nobody out of another squad or the Company, loses nobody, and says the sim's own reason
  { const MS = await imp('src/view/mustersheet.js'), FL = await imp('src/view/finderlists.js'), FN = await imp('src/sim/finder.js'), MU = await imp('src/sim/muster.js'), IT = await imp('src/sim/items.js'), R = await imp('src/sim/rng.js'), SQ = await imp('src/sim/squads.js'), r = R.rng(433), g5 = G.newGuild(); g5.realm.seed = 9304; g5.realm.rank = 'C'; Co.fixCompany(g5);
    const put = (n, cls, lv, duty) => { g5.heroes[n] = {cls, lv, xp: 0, perks: [], acumen: .6, traits: [], gear: IT.starterKit(r, cls, lv), mood: 0, duty: duty || 'party', came: {by: 'start'}}; return n; }, av = 'src/view/mustersheet.js';
    const A = ['knight', 'cleric', 'ranger', 'mage'].map((c, i) => put(`Ada Marsh${i}`, c, 24)), B1 = ['knight', 'rogue', 'ranger'].map((c, i) => put(`Bram Holt${i}`, c, 18)); put('Cole Reed', 'rogue', 25); put('Dara Finch', 'bard', 21, 'train'); put('Edda Lowe', 'mage', 23, 'guard');
    const S5 = SQ.fixSquads(g5); S5.size = 5; S5.list.push({id: 1, name: 'Ada\'s Company', members: A.slice(), leader: A[0], seats: 4, cols: ['#fff', '#000'], record: {won: 0, lost: 0, gold: 0}}, {id: 2, name: 'Bram\'s Company', members: B1.slice(), leader: B1[0], seats: 3, cols: ['#fff', '#000'], record: {won: 0, lost: 0, gold: 0}});
    const q = S5.list[0], H = {guild: g5}, W = MS.seatList(H, q), want = Object.keys(g5.heroes).filter(n => !q.members.includes(n));
    if (W.rows.length !== want.length) out.push(F('error', 'swap', `A squad's open seat lists ${W.rows.length} of ${want.length} heroes.`, av));
    if (!W.best.length || W.best.length > MS.SEAT.best || W.best.some(z => z.no || !z.why || z.squad || Co.fixCompany(g5).members.includes(z.n))) out.push(F('error', 'swap', `A squad's open seat suggests ${W.best.map(z => z.n).join(', ') || 'nobody'}.`, av));
    if (!W.rows.some(z => z.no) || W.rows.some(z => z.no !== SQ.moveWhy(g5, z.n, 1))) out.push(F('error', 'swap', 'A squad\'s open seat does not say who cannot, and why.', av));
    for (const z of W.rows){ const g6 = JSON.parse(JSON.stringify(g5)), said = SQ.moveToSquad(g6, z.n, 1), in1 = g6.squads.list.find(s => s.id === 1).members.includes(z.n); if (z.no ? said !== z.no || in1 : !in1) out.push(F('error', 'swap', `${z.n}: the open seat says "${z.no || 'can join'}", and the move said "${said}".`, av)); }
    const C5 = MS.captainRows(g5, q); if (C5.can.length + C5.not.length !== q.members.length || C5.can.some(z => MU.captainWhy(g5, q, z.n)) || C5.not.some(z => !z.why)) out.push(F('error', 'swap', 'A squad\'s captain list loses someone, or does not say why they cannot lead.', av));
    // the arrows on a hero's page (433): their squad from its card, the Company for its own, everyone from the HEROES list
    { const HB = (await imp('src/view/hud.js')).heroBeside, eq = (a, b) => a.join() === b.join(), all = Object.keys(g5.heroes), fromSq = {k: 'ghero', prev: {k: 'squad', id: 1}}, ah = 'src/view/hud.js heroBeside';
      if (!A.every(n => eq(HB(g5, n, fromSq).L, q.members))) out.push(F('error', 'swap', 'A hero\'s page opened from their squad does not step through that squad.', ah));
      if (!eq(HB(g5, A[1], {k: 'ghero', prev: {k: 'roster'}}).L, all) || !eq(HB(g5, 'Cole Reed', fromSq).L, all) || !eq(HB(g5, A[1], {k: 'ghero', back: 'hallmap'}).L, q.members)) out.push(F('error', 'swap', 'A hero\'s page opened elsewhere steps through the wrong heroes.', ah));
      const co = Co.fixCompany(g5).members; if (!eq(HB(g5, co[0], {k: 'ghero', prev: {k: 'roster'}}).L, co)) out.push(F('error', 'swap', 'A Company hero\'s page does not step through the Company.', ah)); }
    const N = FL.candidates(g5), best = FL.whoBest(N); if (N.length !== Object.keys(g5.heroes).length) out.push(F('error', 'swap', `WHO COULD GO lists ${N.length} of ${Object.keys(g5.heroes).length} heroes.`, 'src/view/finderlists.js'));
    if (!best.length || best.length > FL.WHO_BEST || best.some(z => z.no || z.co) || N.some(z => !!z.no === FN.mayGo(g5, z.n, true) && !z.mend)) out.push(F('error', 'swap', `WHO COULD GO suggests ${best.map(z => z.n).join(', ') || 'nobody'}, or a refused hero has no reason.`, 'src/view/finderlists.js')); }
  // a tale of a hero's own waits while they are not with the Company (sim/arcs.js ownAway): the extra seat's hero emptied out
  { const A = await imp('src/sim/arcs.js'), QL = await imp('src/sim/questlog.js'), Ar = A.fixArcs(g), n = C.members.find(m => !FOUND.includes(m));
    Ar.touched = n; Ar.on.own_touched = {step: 1, since: 1, hours: 0}; Co.dismiss(g, n);
    if (A.arcSites(g).includes('hollowmere')) out.push(F('error', 'swap', `"The Touched One" still sends the Company to Hollowmere Deep with ${n} out of it.`, 'src/sim/arcs.js'));
    A.arcAfterContract(g, 'hollowmere', true); if (Ar.on.own_touched.step !== 1) out.push(F('error', 'swap', `"The Touched One" moved on without ${n}, whose tale it is.`, 'src/sim/arcs.js'));
    const j = A.journal(g).open.find(x => x.id === 'own_touched'); if (!j || !j.now.includes(`waits for ${n}`)) out.push(F('error', 'swap', 'The journal does not say a hero\'s own tale waits for them.', 'src/sim/arcs.js'));
    const q = QL.questLog(g).find(x => x.key === 'arc:own_touched'); if (!q || !(q.target && q.target.wait && q.target.wait.includes(n))) out.push(F('error', 'swap', 'The quest log sends the Company on a hero\'s own tale without them.', 'src/sim/questlog.js')); }
  // a newcomer settles in: bonds grow half again faster after shared fights, for a few contracts and only up to SETTLE.upTo
  { const PE = await imp('src/sim/people.js'), run = {bonds: {}}, a = {name: 'A', traits: []}, b = {name: 'B', traits: [], settling: true}, c = {name: 'C', traits: []};
    PE.bondEvent(run, a, b, .1); PE.bondEvent(run, a, c, .1); const ab = run.bonds['A|B'], ac = run.bonds['A|C'];
    if (!(ab > ac*1.3 && ab < ac*1.7)) out.push(F('error', 'swap', `A newcomer's bond does not grow a little faster (${ab} against ${ac}).`, 'src/sim/people.js SETTLE'));
    run.bonds['A|B'] = PE.SETTLE.upTo; PE.bondEvent(run, a, b, .1); if (Math.abs(run.bonds['A|B'] - PE.SETTLE.upTo - ac) > 1e-9) out.push(F('error', 'swap', 'A newcomer\'s faster bonds are not capped.', 'src/sim/people.js SETTLE'));
    const g3 = G.newGuild(); g3.realm.rank = 'C'; g3.heroes['Ysolde Marr'] = {cls: 'cleric', lv: 1, xp: 0, perks: [], acumen: .6, traits: [], gear: {}, mood: 0, duty: 'party', came: {by: 'start'}};
    Co.promote(g3, 'Ysolde Marr', null); if (g3.heroes['Ysolde Marr'].settling !== PE.SETTLE.contracts) out.push(F('error', 'swap', 'A newcomer to a seat is not settling in.', at)); }
  // heroes travelling alone camp by the road at night like everyone else (sim/rejoin.js trek)
  { const RJ = await imp('src/sim/rejoin.js'), g4 = G.newGuild(); g4.clock = 19*75; const J = RJ.trek(g4, 'hall', 'highmoor');
    if (!J.path || !J.path.legs || !J.path.legs.some(L => L.mode === 'camp')) out.push(F('error', 'swap', 'A long journey alone set out in the evening has no night by the road.', 'src/sim/rejoin.js trek')); }
  // a bigger Company's dungeons: the great places from Grade III, bigger floors, never for four
  { const Tr = await imp('src/sim/trip.js'), Re = await imp('src/sim/realm.js'), D = await imp('src/sim/dungeon.js');
    const big = Re.SITES.filter(s => !s.dyn && Tr.bigOf(s, 6)), small = Re.SITES.filter(s => !s.dyn && s.grade >= 3 && !Tr.bigOf(s, 6));
    if (!big.length || !small.length) out.push(F('error', 'swap', `Larger dungeons for a bigger Company: ${big.length} sites grow, ${small.length} of Grade III and up do not (some should, some not).`, 'src/sim/trip.js bigOf'));
    if (Re.SITES.some(s => Tr.bigOf(s, 4))) out.push(F('error', 'swap', 'A dungeon grows for a Company of four.', 'src/sim/trip.js bigOf'));
    const rooms = b => { let n = 0; for (let k = 0; k < 6; k++) n += D.generateFloor(5000 + k, 1, {floors: 4, grade: 5, sprawl: true, big: b}).rooms.length; return n; };
    const r0 = rooms(0), r2 = rooms(2); if (!(r2 > r0*1.1)) out.push(F('error', 'swap', `A bigger Company's floors are not larger (${r0} rooms over six floors, ${r2} for six).`, 'src/sim/dungeon.js'));
    out.push(F('info', 'swap', `Larger dungeons for five or six: ${big.length} lasting sites (${big.map(s => s.name).slice(0, 6).join(', ')}...); six sample floors ${r0} rooms for four, ${r2} for six.`, 'src/sim/trip.js bigOf')); }
  return out;
}

/* the extra heroes a seasoned guild has for the extra seats: one of each kind, and a spare */
const SPARE = [['rogue', 'Pell Ashdown', ['curious']], ['cleric', 'Ysolde Marr', ['pious']], ['knight', 'Garran Holt', ['brave']], ['bard', 'Corwen Lisle', ['cheerful']], ['ranger', 'Hesta Brook', ['vigilant']]];
const SITUATIONS = ['hall', 'town', 'sitecamp', 'delve', 'road', 'carried', 'healers', 'onsquad', 'camp', 'twice', 'add', 'empty', 'six'];

export async function sim(opts){
  const o = opts || {}, out = [], seen = new Map(), add = (sev, text, where) => { const k = sev + text.replace(/\d+/g, '#'); if (seen.has(k)) return; seen.set(k, 1); out.push(F(sev, 'swap', text, where)); };
  const Re = await imp('src/sim/realm.js'), Co = await imp('src/sim/company.js'), Ct = await imp('src/sim/continuity.js'), I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), H = await imp('src/sim/hall.js'),
    RJ = await imp('src/sim/rejoin.js'), Ba = await imp('src/sim/camps.js'), BN = await imp('src/sim/banter.js'), CL = await imp('src/sim/classes.js'), W = await imp('src/sim/world.js'), P0 = await imp('src/sim/people.js'), Tr = await imp('src/sim/trip.js');
  const { HOUR, DAY, dayNo, siteById, chart } = Re, report = [], SW = Co.swapWhy, FOUND = P0.FOUNDERS.map(f => f.name);
  for (const sit of o.only || SITUATIONS){
    const P = await player(7300 + SITUATIONS.indexOf(sit)*131), { g, advance, hooks } = P, where = () => `${sit}, day ${dayNo(g)} ${Math.floor((g.clock % DAY)/HOUR)}:00`;
    // seasoned: level 24, rank C (A for six), the map charted, five more heroes at the hall; the fifth seat filled at the start
    for (const [cls, n, tr] of SPARE) g.heroes[n] = {cls, lv: 24, xp: 0, perks: [], acumen: .65, traits: tr, gear: {}, mood: .1, duty: 'party', came: {by: 'start'}};
    for (const [n, h] of Object.entries(g.heroes)){ h.lv = 24; h.gear = I.starterKit(RNG.rng(n.length*7 + 3), h.cls, 24); }
    g.realm.renown = sit === 'six' ? 200000 : 16000; g.realm.rank = sit === 'six' ? 'A' : 'C'; g.rooms.maproom = 2; chart(g); g.gold = 20000;
    const C = Co.fixCompany(g); C.opened = Co.seatsFor(g);      // (the seats are filled by hand here, not by the Steward's card)
    if (sit !== 'add' && !Co.promote(g, 'Pell Ashdown', null)) add('error', `${sit}: the fifth seat could not be filled at the hall.`, where());
    if (sit === 'six' && !Co.promote(g, 'Hesta Brook', null)) add('error', 'six: the sixth seat could not be filled at rank A.', where());
    let prev = Ct.snapshot(g), did = null, fault = 0, setNextOnce = false, maxParty = 0;
    const breaks = () => { for (const b of Ct.continuity(g, prev)){ add('error', `${sit}: ${b.k}: ${b.text}`, where()); fault++; } prev = Ct.snapshot(g); };
    const busy = n => ((g.squads && g.squads.list) || []).some(q => q.trip && (q.trip.party || q.members).includes(n)) || RJ.rejoinOf(g, n);
    const extra = list => list.filter(m => !FOUND.includes(m));
    // what to change: an extra seat's hero, for a spare outside the Company
    const pickPair = (fromList) => { for (const any of [false, true]) for (const out1 of extra(fromList)) for (const [, n] of SPARE){ if (C.members.includes(n) || (!any && busy(n))) continue; if (!SW(g, n, out1)) return [n, out1]; } return null; };      // (one at the hall first, else one out on a squad's contract)
    const doSwap = (n, out1, how) => { if (out1){ const h1 = g.heroes[out1]; h1.squire = h1.squire || {name: 'Tobin Reed', since: dayNo(g), by: 'you', unpaid: 0, paidDay: dayNo(g)}; h1.colt = h1.colt || {name: 'Bramble', since: dayNo(g)}; }
      const ok = n ? Co.promote(g, n, out1) : Co.dismiss(g, out1); if (!ok){ add('error', `${sit}: ${n ? `${n} in ${out1 || 'an open seat'}` : `emptying ${out1}'s seat`} was refused (${n ? SW(g, n, out1) : 'no reason'}).`, where()); return; }
      did = {n, out: out1, at: g.clock, how, joinedAt: n ? null : g.clock, leftAt: out1 ? null : g.clock, homeAt: out1 ? null : g.clock}; };
    hooks.delve.push(T => {
      const fit = (T.party || []).filter(n => g.heroes[n] && !H.injured(g, g.heroes[n])); maxParty = Math.max(maxParty, fit.length);
      if (fit.length > Co.seatsFor(g)) add('error', `${sit}: ${fit.length} heroes go into ${T.site} with the Company (${fit.join(', ')}), more than its ${Co.seatsFor(g)} seats.`, where());
      const keep = Co.keptWith(g); for (const n of T.party || []) if (!C.members.includes(n) && !keep.has(n)) add('error', `${sit}: ${n} goes into ${T.site} with the Company though not of it nor keeping anyone's seat.`, where());
      if (sit === 'delve' && !did && dayNo(g) >= 3){ const pr = pickPair(C.members.filter(m => (T.party || []).includes(m))); if (pr) doSwap(pr[0], pr[1], 'inside a dungeon'); } });
    hooks.settled.push(() => { const T = g.realm.trip; if (did || !T || !T.party) return;
      const m = extra(C.members).find(n => T.party.includes(n)); if (!m || dayNo(g) < 3) return;
      if (sit === 'carried'){ g.heroes[m].injuredUntil = g.clock + 14*HOUR; did = {pending: m}; }
      if (sit === 'healers'){ g.heroes[m].injuredUntil = g.heroes[m].graveUntil = g.clock + 5*DAY; did = {pending: m}; } });
    const DAYS = o.days || 12;
    for (let h = 0; h < DAYS*24; h++){
      const T = g.realm.trip;
      if (!setNextOnce && ['town', 'camp', 'road', 'add', 'empty'].includes(sit) && h === 6){ Co.setNext(g, sit === 'camp' ? 'highmoor' : W.PLACES.filter(p => !p.dyn && !p.north && p.id !== 'town').map(p => [p, Co.legHours(g, Co.pathBetween('hall', p.id, g))]).sort((a, b) => b[1] - a[1])[3][0].id); setNextOnce = true; }
      if (g.realm.campAsk && !g.realm.campAsk.answer) Ba.answerCamp(g, true);
      if (!did && (h >= 4 || sit === 'hall')){
        const away = T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall'), restIn = q => away && T.phase === 'home' && q(T.place), here = () => C.members.filter(m => T.party.includes(m));
        if (sit === 'hall' && (!T || (T.phase === 'home' && (T.place || 'hall') === 'hall'))){ const pr = pickPair(C.members); if (pr) doSwap(pr[0], pr[1], 'at the hall'); }
        if (sit === 'town' && restIn(p => W.placeById(p) && p !== 'town')){ const pr = pickPair(here()); if (pr) doSwap(pr[0], pr[1], `resting in ${T.place}`); }
        if (sit === 'add' && restIn(p => W.placeById(p) && p !== 'town')) doSwap('Ysolde Marr', null, `added resting in ${T.place}`);
        if (sit === 'empty' && restIn(p => W.placeById(p) && p !== 'town') && here().includes('Pell Ashdown')) doSwap(null, 'Pell Ashdown', `emptied resting in ${T.place}`);
        if ((sit === 'twice' || sit === 'six') && restIn(p => siteById(p))){ const pr = pickPair(here()); if (pr){ doSwap(pr[0], pr[1], `camped at ${T.place}`); did.first = pr[0]; } }
        if (sit === 'sitecamp' && restIn(p => siteById(p))){ const pr = pickPair(here()); if (pr) doSwap(pr[0], pr[1], `camped at ${T.place}`); }
        if (sit === 'road' && away && T.phase === 'out' && g.clock - T.start > HOUR && T.end - g.clock > 3*HOUR){ const pr = pickPair(here()); if (pr) doSwap(pr[0], pr[1], 'on the road'); }
        if (sit === 'camp' && restIn(p => g.realm.camp && !g.realm.camp.packed && (Ba.isCamp(p) || p === g.realm.camp.place))){ const pr = pickPair(here()); if (pr) doSwap(pr[0], pr[1], `at the forward camp ${T.place}`); }
        if (sit === 'onsquad'){ const S = (g.squads && g.squads.list) || [], q = S.find(z => z.trip && (g.clock < z.trip.arrive)); if (q){ const n = (q.trip.party || q.members).find(x => g.heroes[x] && !C.members.includes(x)), out1 = extra(C.members).find(m => !SW(g, n, m)); if (n && out1) doSwap(n, out1, `with ${n} out on a squad's contract`); } }
      }
      if (sit === 'twice' && did && did.first && !did.second && g.clock - did.at > 2*HOUR){ const a = did.first, Wn0 = Ct.whereAll(g);
        if ((Wn0[a] || {}).with === 'company') did.second = 'too late'; else { const b = SPARE.map(x => x[1]).find(x => x !== did.out && !C.members.includes(x) && !busy(x) && !SW(g, x, a)); if (b){ const out0 = did.out; did.second = b; if (!Co.promote(g, b, a)) add('error', `twice: ${b} could not take the seat of ${a}, who was still on the way.`, where());
          else { did.n = b; did.out = out0; did.extra = a; } } } }
      if (did && did.pending){ const m = did.pending, Tn = g.realm.trip; const carried = (Tn.carry || []).includes(m), healing = RJ.rejoinOf(g, m);
        if ((sit === 'carried' && carried && Tn.phase === 'home') || (sit === 'healers' && healing)){ did = null; const pr = pickPair([m]); if (pr) doSwap(pr[0], pr[1], sit === 'carried' ? 'with the one leaving carried wounded' : 'with the one leaving away with the healers'); } }
      const was = T && T.phase === 'home' && T.place && T.place !== 'hall' ? T.place : null, comers = was ? (g.realm.rejoin || []).filter(q => C.members.includes(q.name) && !q.home && q.phase === 'road' && q.to === was && q.end - g.clock < (Tr.NEAR_JOIN - 1)*HOUR).map(q => q.name) : [];
      try { advance(HOUR); } catch (e){ add('error', `${sit}: the simulation crashed: ${e.message}`, `${where()} · ${String(e.stack).split('\n')[1] || ''}`.trim()); break; }
      breaks();
      { const T2 = g.realm.trip; if (comers.length && T2 && T2.phase !== 'home' && !((g.realm.raids || {}).plan || (g.realm.raids || {}).live) && comers.every(n => !(T2.party || []).includes(n))) add('error', `${sit}: the Company set out from ${was} while ${comers.join(' and ')} were under ${Tr.NEAR_JOIN} hours from joining it there.`, where()); }
      for (const f of FOUND) if (!C.members.includes(f)) add('error', `${sit}: ${f}, a founder, is out of the Company.`, where());
      if (C.members.length > Co.seatsFor(g)) add('error', `${sit}: the Company has ${C.members.length} members and ${Co.seatsFor(g)} seats.`, where());
      if (process.env.SWAPV && did && !did.pending){ const T2 = g.realm.trip; console.log(sit, h, ((g.clock - did.at)/HOUR).toFixed(0), T2 && T2.phase, T2 && (T2.place || T2.site || T2.dest), JSON.stringify(T2 && T2.party), JSON.stringify(T2 && T2.carry), JSON.stringify((g.realm.rejoin || []).map(q => [q.name, q.phase, q.to, q.home])), JSON.stringify(C.hand)); }
      if (did && !did.pending){ const Wn = Ct.whereAll(g), Tn = g.realm.trip, homeNow = !Tn || (Tn.phase === 'home' && (Tn.place || 'hall') === 'hall');
        if (did.n && did.joinedAt == null && (homeNow ? !!(Tn && (Tn.party || []).includes(did.n)) : (Wn[did.n] || {}).with === 'company')) did.joinedAt = g.clock;
        if (did.out){
          if (did.leftAt == null && (Wn[did.out] || {}).with !== 'company' && !(Tn && (Tn.party || []).includes(did.out) && !homeNow)) did.leftAt = g.clock;
          if (did.homeAt == null && ['hall', 'squad-road', 'squad-dungeon', 'squad-work'].includes((Wn[did.out] || {}).k) && !(Tn && (Tn.party || []).includes(did.out) && !homeNow) && !RJ.rejoinOf(g, did.out)) did.homeAt = g.clock;
          const h1 = g.heroes[did.out]; if (!h1.squire) add('error', `${sit}: ${did.out}'s squire went missing after leaving the seat.`, where());
          if (!h1.colt) add('error', `${sit}: ${did.out}'s colt went missing after leaving the seat.`, where());
          for (const [m, h2] of Object.entries(g.heroes)) if (m !== did.out && h2.squire && h2.squire.name === 'Tobin Reed') add('error', `${sit}: ${did.out}'s squire moved to ${m}.`, where());
          // the one leaving: never in the party once the newcomer is with it (an hour's grace while they rest)
          if (did.joinedAt != null && Tn && Tn.phase === 'home' && (Tn.party || []).includes(did.out) && !homeNow && g.clock - Math.max(did.joinedAt, did.at) > 2*HOUR && !H.injured(g, h1)) add('error', `${sit}: ${did.out} is still with the Company at ${Tn.place} two hours after ${did.n || 'their seat was emptied'}.`, where()); }
      }
      if (fault > 20) break;
    }
    if (sit === 'six' && maxParty < 6) add('warn', `six: the Company never went into a dungeon six strong (at most ${maxParty}).`, sit);
    if (!did || did.pending) add('warn', `${sit}: the situation never came up in ${DAYS} days, so the change was not played.`, sit);
    else { const hrs = v => v == null ? 'never' : `${((v - did.at)/HOUR).toFixed(0)} h`; report.push(`${sit} (${did.how}): ${did.n ? `${did.n} with the Company after ${hrs(did.joinedAt)}` : 'nobody new'}, ${did.out ? `${did.out} away from it after ${hrs(did.leftAt)} and home after ${hrs(did.homeAt)}` : 'nobody leaving'}`);
      if (did.n && did.joinedAt == null){ const rq = RJ.rejoinOf(g, did.n); add('error', `${sit}: ${did.n} never reached the Company in ${DAYS} days after the change ${did.how}${rq ? ` (${RJ.rejoinLine(g, rq)})` : ''}.`, where()); }
      if (did.extra){ const rq = RJ.rejoinOf(g, did.extra), W2 = Ct.whereAll(g); if ((W2[did.extra] || {}).with === 'company' || (rq && rq.to !== 'hall')) add('error', `twice: ${did.extra}, changed again before reaching the Company, did not go home (${rq ? RJ.rejoinLine(g, rq) : 'with the Company'}).`, where()); }
      if (did.out && did.leftAt == null) add('error', `${sit}: ${did.out} never left the Company in ${DAYS} days after leaving the seat ${did.how}.`, where());
      else if (did.out && did.homeAt == null){ const rq = RJ.rejoinOf(g, did.out); if (!rq || rq.to !== 'hall') add('error', `${sit}: ${did.out} left the Company but is not on the way home (${rq ? RJ.rejoinLine(g, rq) : 'nowhere'}).`, where()); }
      /* (417, Alastair's "deploy 417 with the three check changes": the cast from those of the Company with it and fit, not the walking party alone) */
      { const Tn = g.realm.trip, Wc = Ct.whereAll(g), withUs = C.members.filter(x => g.heroes[x] && (Wc[x] || {}).with === 'company' && !H.injured(g, g.heroes[x])), hs = (withUs.length ? withUs : (Tn && Tn.party) || C.members).filter(x => g.heroes[x]).map(x => ({name: x, cls: g.heroes[x].cls})), ok = BN.CONVOS.filter(c => c.tags.includes('walk') && CL.castParts(hs, c.cast)).length;
        if (!ok) add('error', `${sit}: the Company (${hs.map(x => x.name).join(', ')}) cannot be cast in a single walking conversation.`, where()); }
      for (const e of (g.realm.feed || [])) for (const fl of lineFaults(e.text)) add('warn', `${sit}: a feed line has ${fl}: "${e.text}"`, where()); }
  }
  if (o.print) for (const l of report) console.log('  ' + l);
  if (!out.length) out.push(F('info', 'swap', `Changes to the extra seats played in ${report.length} situations, no breaks. ${report.join('; ')}.`, 'tools/police/swap.mjs'));
  return out;
}

/* real contracts with five and six, the founders and the extra seats' heroes: they finish, the bigger dungeons too, and no
   line names someone who is not there or has a hero speak to themself by name */
export async function live(opts){
  const out = [], seen = new Set(), R = await imp('src/sim/run.js'), Re = await imp('src/sim/realm.js'), Tr = await imp('src/sim/trip.js'), P0 = await imp('src/sim/people.js'), FOUND = P0.FOUNDERS.map(f => f.name), FC = Object.fromEntries(P0.FOUNDERS.map(f => [f.name, f.cls]));
  const add = (sev, text, where) => { const k = sev + text.replace(/"[^"]*"/g, '').replace(/\d+/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F(sev, 'swap', text, where)); };
  const four = FOUND.map(n => [n, FC[n]]), OTHER = ['Ysolde Marr', 'Garran Holt', 'Pell Ashdown', 'Corwen Lisle', 'Tamsin Vale'];
  const PARTIES = {'five': [...four, ['Ysolde Marr', 'cleric']], 'six': [...four, ['Garran Holt', 'knight'], ['Pell Ashdown', 'rogue']]};
  for (const [label, P] of Object.entries(PARTIES)) for (const gr of (opts && opts.grades) || [1, 5]){
    const site = Re.SITES.filter(s => s.grade === gr && !s.dyn).find(s => Tr.bigOf(s, P.length)) || Re.SITES.filter(s => s.grade === gr)[0], G = Re.GRADES[gr], big = Tr.bigOf(site, P.length), NF = G.floors + (big >= 2 ? 1 : 0);
    const party = P.map(([name, cls]) => ({name, cls, lv: site.level, traits: []}));
    const run = R.newRun({seed: 4093 + gr*17 + label.length, level: site.level, grade: gr, floors: NF, big, finalBoss: G.final, deathmark: G.deathmark, party, site: site.id, name: site.name}), names = new Set(P.map(p => p[0])), heard = new Set(), where = `${site.name}${big ? ' (larger)' : ''}, ${label}`;
    try { while (!run.result && run.t < 14000){ R.step(run);
      for (const b of run.bubbles) if (!heard.has(b)){ heard.add(b); const who = run.heroes.find(h => h.id === b.id);
        for (const f of [...FOUND, ...OTHER]) if (!names.has(f) && new RegExp('\\b' + f.split(' ')[0] + '\\b').test(b.text)) add('error', `A line names ${f}, who is not here (${[...names].join(', ')}): "${b.text.slice(0, 100)}"`, where);
        if (who && new RegExp('(^|[.!?] )' + who.name.split(' ')[0] + '[,!?.]|, ' + who.name.split(' ')[0] + '[.!?]').test(b.text)) add('error', `${who.name} speaks to themself by name: "${b.text.slice(0, 100)}"`, where); } } }
    catch (e){ add('error', `A contract crashed: ${e.message}`, `${where} · ${String(e.stack).split('\n')[1] || ''}`); continue; }
    if (!run.result) add('error', `A contract did not end in ${Math.round(run.t)} seconds.`, where);
    else if (run.result.fallen.length && !G.deathmark) add('error', `${run.result.fallen.join(', ')} died outside a Deathmark battle.`, where); }
  // others in the dungeon with six (sim/others.js, meet.js): every temper meets them, ends, kills nobody, and a team-up's
  // split by heads never takes more than its cap (MEET.split) of what was found
  { const RO = await imp('tools/realopts.mjs'), MT = await imp('src/sim/meet.js'), site = Re.SITES.find(q => q.grade === 4 && !q.dyn), ENDS = ['ahead', 'back', 'beaten', 'boss', 'robbed', 'beat'];
    for (const temper of ['friendly', 'trader', 'needy', 'neutral', 'greedy', 'cutthroat']){ const seed = 5300 + temper.length*13, rival = temper.length % 2 === 0;
      const M = {temper, who: rival ? 'rival' : 'hunter', id: rival ? 1 : null, name: rival ? 'The Silver Keys' : 'Corvin Ash', cols: rival ? ['#3a5a9a', '#e8d8a0'] : null, n: rival ? 4 : 2, cls: rival ? ['knight', 'ranger', 'mage', 'cleric'] : ['ranger', 'rogue'], lv: site.level, siteLv: site.level, kind: temper, head: .2, brawl: rival, pace: 1, uid: 7};
      const run = R.newRun(Object.assign({seed, party: PARTIES.six.map(([name, cls]) => ({name, cls, lv: site.level})), heard: new Set()}, RO.realOpts(site, seed, 1), {meet: M})), spare = new Set(); let deaths = 0;
      while (!run.result && run.t < 14000){ R.step(run); for (const f of run.foes) if (f.spare) spare.add(f.id); for (const e of run.events) if (e.type === 'die' && spare.has(e.id)) deaths++; }
      const where = `${site.name}, six, others ${temper}`, Q = run.result && run.result.meet;
      if (!run.result){ add('error', 'A contract with six and others in it never finished.', where); continue; }
      if (Q && !ENDS.includes(Q.end)) add('error', `The meeting with six has no ending (${Q.end}).`, where);
      if (deaths) add('error', 'One of the others was killed in a meeting with six (the beaten yield).', where);
      if (Q && Q.split > Math.ceil((run.result.gold + Q.split)*MT.MEET.split) + 1) add('error', `A team-up with six took ${Q.split} of ${run.result.gold + Q.split} gold, past its cap.`, where); } }
  // quest dungeons with six: the captive or the escort walks with them (never jumps), the contract never a dead end
  { const QT = await imp('tools/questtest.mjs'), site = Re.SITES.filter(q => q.grade === 3 && !q.dyn)[1], six = PARTIES.six.map(([name, cls]) => ({name, cls, lv: site.level, traits: []}));
    for (const kind of ['lair', 'rescue', 'escort', 'relic']){ const run = QT.questRun(site, kind, 211, {party: six}); let last = null, jumps = 0;
      while (!run.result && run.t < 14000){ R.step(run); const C = run.qnpc; if (C){ if (last && last.id === C.id && !C.downed && !last.downed && Math.hypot(C.x - last.x, C.y - last.y) > 1.2 && run.floorIdx === last.f) jumps++; last = {id: C.id, x: C.x, y: C.y, downed: C.downed, f: run.floorIdx}; } }
      if (!run.result) add('error', `A ${kind} quest dungeon with six never finished: a dead end.`, `${site.name}, six`);
      if (jumps) add('error', `In a ${kind} quest dungeon with six the one they lead jumped ${jumps} times.`, `${site.name}, six`); } }
  if (!out.length) out.push(F('info', 'swap', `Contracts with five and six (the larger dungeons where they grow) finish, every line names only who is there.`, 'tools/police/swap.mjs'));
  return out;
}
