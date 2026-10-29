// Checks for Treasury I (iq-m5-045; the spec docs/m5-treasury-spec.md, "every engine's pass"):
//   data   every Treasury item has its words and its tip (what, for, how); every town work has its kind in the World
//          Builder, its art and its finished line; nothing reads "..."; costs scale with the guild (a work at day 300
//          and at day 4,000 is the same share of a week's income); every lasting place's works, all of them at once, fit
//          its layout building and finished (the World Builder places each, in the same spot, with room for its
//          builders); the overlap rules (chapter houses never hold the vault, the forge, the rooms or the raids; no
//          forward camp where one stands)
//   sim    a guild late in the road, played with a player's hand on every item (a work, a rebuilding, a chapter house,
//          a commission, scar care, the auction, the Games, the crusade fund) and then under each Purse with the
//          Steward's hand alone: the books balance every hour and every Treasury coin is in them; renown from the
//          Treasury stays under its season's cap; no work is funded twice; a place being rebuilt is never raided; the
//          Company rests only at a chapter house that stands; works never appear before they are paid and begun; a
//          commissioned piece exists once; the Steward never spends below the reserve; every feed line reads right
//   advise how much of the late surplus the Treasury absorbs on the long road (with --full), as proposals
import path from 'path';
import { ROOT, F, read, literals, prose } from './lib.mjs';
import { player, lineFaults } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], TR = await imp('src/sim/treasury.js'), WK = await imp('src/sim/works.js'), WW = await imp('src/world/works.js'), T = await imp('src/view/tips.js'), AU = await imp('src/sim/auction.js'), GA = await imp('src/sim/games.js');
  const W = await imp('src/sim/world.js'), TO = await imp('src/world/towns.js'), CA = await imp('src/sim/camps.js'), CH = await imp('src/sim/chapter.js'), G = await imp('src/sim/guild.js'), RE = await imp('src/sim/realm.js'), C = await imp('src/world/catalogue.js'), LE = await imp('src/sim/ledger.js');
  // words and tips
  for (const k of Object.keys(TR.TRE_ITEMS)){ const t = T.tipOf('tre:' + k); if (!t) out.push(F('error', 'treasury', `The Treasury item ${k} has no tip.`, 'src/sim/treasury.js TREASURY_TIPS'));
    else if (!t.how) out.push(F('warn', 'treasury', `The tip for ${k} does not say how to use it.`, 'src/sim/treasury.js TREASURY_TIPS')); }
  for (const k of ['treasury', 'treFloor', 'treRenown', 'out:treasury']) if (!T.tipOf(k)) out.push(F('error', 'treasury', `No tip for "${k}".`, 'src/sim/treasury.js'));
  if (!LE.OUT_KINDS.treasury) out.push(F('error', 'treasury', 'The ledger has no Treasury kind: Treasury spending would land in Other.', 'src/sim/ledger.js OUT_KINDS'));
  for (const [k, w] of Object.entries(WK.WORKS)){ if (!WW.WORK_KINDS[k]) out.push(F('error', 'treasury', `The work ${k} has no kind in the World Builder: it could be paid for and never seen.`, 'src/world/works.js WORK_KINDS'));
    const K = WW.WORK_KINDS[k]; if (K && K.piece && !C.entry(K.piece[0])) out.push(F('error', 'treasury', `The work ${k} is built as "${K.piece[0]}", which the catalogue does not know.`, 'src/world/catalogue.js'));
    if (!w.gives || /\.\.\.|…/.test(w.gives)) out.push(F('error', 'treasury', `The work ${k} has no plain words for what it gives.`, 'src/sim/works.js WORKS')); }
  for (const k of Object.keys(AU.AUCTION.reserve)) if (!AU.LOT_WORD[k]) out.push(F('error', 'treasury', `The auction's lot kind ${k} has no name.`, 'src/sim/auction.js LOT_WORD'));
  for (const f of ['src/sim/treasury.js', 'src/sim/works.js', 'src/sim/chapter.js', 'src/sim/auction.js', 'src/sim/games.js', 'src/view/treasurysheet.js']){ let src = ''; try { src = read(f); } catch (e) { continue; }
    for (const L of literals(src)) if (prose(L.s) && /\.\.\.|…/.test(L.s)) out.push(F('warn', 'treasury', `A Treasury line reads "...": "${L.s.slice(0, 80)}" (text is never cut short).`, `${f}:${L.line}`)); }
  // costs scale with the guild: a work's cost against a week's income, a third of the way and at the end of the road
  { const g = G.newGuild(); g.realm.seed = 5; const at = lv => { for (const h of Object.values(g.heroes)) h.lv = lv; return WK.workCost(g, 'town', 'fountain') / (7 * 5000 * RE.powerAt(lv)/720); };
    const a = at(40), b = at(85); if (Math.abs(a - b)/b > .15) out.push(F('warn', 'treasury', `A fountain costs ${(a*100).toFixed(0)}% of a week's income at level 40 but ${(b*100).toFixed(0)}% at level 85: the Treasury's costs do not scale with the guild.`, 'src/sim/treasury.js trePrice'));
    if (b < .1 || b > 1.5) out.push(F('warn', 'treasury', `A fountain costs ${(b*100).toFixed(0)}% of a late week's income: ${b < .1 ? 'too small to matter' : 'more than a week'}.`, 'src/sim/works.js WORKS')); }
  // every lasting place: its works offered now, all of them begun at once, then all finished, fit its layout
  const CM = await imp('src/view/citymap.js');
  for (const P of W.PLACES.filter(p => !p.dyn)){ const g = G.newGuild(); g.realm.seed = 11; const offers = WK.offers(g, P.id).map(o => o.kind);
    const list = offers.concat(CH.CHAPTER_KINDS.has(P.kind) ? ['chapterhouse'] : [], ['rebuild']).map((k, i) => ({id: k + '1', kind: k, start: i, done: false}));
    if (!list.length) continue;
    const A = CM.buildCity(P.id, list), B = CM.buildCity(P.id, list.map(w => Object.assign({}, w, {done: true, at: 10})));
    for (const w of list){ const a = A.works.find(q => q.work.id === w.id), b = B.works.find(q => q.work.id === w.id);
      if (!a || !b){ out.push(F('error', 'treasury', `${P.name}: ${WK.workName(w.kind).toLowerCase()} is offered but there is no room for it beside the town's other works (${a ? 'finished' : 'building'}).`, 'src/sim/works.js offers')); continue; }
      if (JSON.stringify(a.rect) !== JSON.stringify(b.rect)) out.push(F('error', 'treasury', `${P.name}: ${w.kind} is built in one place and finished in another.`, 'src/world/works.js'));
      if (a.site && !(a.spots && a.spots.length) && !WW.WORK_KINDS[w.kind].ground) out.push(F('warn', 'treasury', `${P.name}: the ${w.kind} site has nowhere for its builders to stand.`, 'src/world/works.js'));
      if (b.b && !b.b.out.length) out.push(F('error', 'treasury', `${P.name}: the finished ${w.kind} has no way in.`, 'src/world/works.js'));
      if (WW.WORK_KINDS[w.kind].piece && b.piece === null) out.push(F('error', 'treasury', `${P.name}: the finished ${w.kind} could not be placed.`, 'src/world/works.js')); }
    if (!(TO.TOWNS[P.id] || {}).canBuild) out.push(F('warn', 'treasury', `${P.name} has no canBuild in src/world/towns.js (run tools/townsummary.mjs).`, 'src/world/towns.js')); }
  // the overlap rules
  if (CA.BASES.chapter.vault || CA.BASES.chapter.forge || CA.BASES.chapter.rooms || CA.BASES.chapter.raids) out.push(F('error', 'treasury', 'A chapter house would hold the vault, the forge, rooms or raids: the hall is the one place for them.', 'src/sim/camps.js BASES'));
  { const g = G.newGuild(); g.realm.seed = 3; g.realm.chapters = {saltmere: {place: 'saltmere', opened: 1}}; if (CA.campFits(g, 'saltmere')) out.push(F('error', 'treasury', 'A forward camp may be set up where a chapter house stands.', 'src/sim/camps.js campFits')); }
  return out; }

/* a guild late in the road (levels in the seventies, the hall built, gold to spare), played as time away plays it */
export async function lateGuild(seed, purse){
  const P = await player(seed), {g, M} = P, I = await imp('src/sim/items.js'), RNG = await imp('src/sim/rng.js'), H = await imp('src/sim/hall.js');
  for (const [n, h] of Object.entries(g.heroes)){ h.lv = 74; h.xp = 0; h.gear = I.starterKit(RNG.rng(RNG.hashSeed('late', n)), h.cls, 72); }
  for (const id of Object.keys(H.ROOMS)) g.rooms[id] = H.maxTier(id);
  Object.assign(g.realm, {rank: 'A', renown: 260000}); g.gold = 1500000; g.materials = {scrap: 400, dust: 200, essence: 40, ember: 10};
  M.Fo.fixForge(g).masters = ['hulda', 'brannoch', 'odo'];
  g.charter.purse = purse || 'Arm';
  for (const id of ['town', 'highmoor', 'saltmere', 'millbrook', 'reedmarsh']){ const L = g.life || (g.life = {}), PL = L.places || (L.places = {}); PL[id] = Object.assign({visits: 3, regard: 20, price: 1, fest: -1, last: -1}, PL[id] || {}); }
  return P; }

export async function sim(opts){
  const out = [], days = (opts && opts.days) || 40, TR = await imp('src/sim/treasury.js'), WK = await imp('src/sim/works.js'), CH = await imp('src/sim/chapter.js'), FO = await imp('src/sim/forge.js'), TO = await imp('src/sim/town.js'), AU = await imp('src/sim/auction.js'), GA = await imp('src/sim/games.js'), CU = await imp('src/sim/cult.js');
  const WW = await imp('src/world/works.js'), LE = await imp('src/sim/ledger.js'), ST = await imp('src/sim/steward.js'), RE = await imp('src/sim/realm.js'), CA = await imp('src/sim/camps.js'), CT = await imp('src/sim/continuity.js'), I = await imp('src/sim/items.js');
  const seen = new Set(), add = (sev, text, where) => { const k = sev + text.replace(/\d+/g, '#'); if (seen.has(k)) return; seen.add(k); out.push(F(sev, 'treasury', text, where)); };
  for (const [k, purse] of [[0, 'you'], [1, 'Build'], [2, 'Arm'], [3, 'Save']]){
    const {g, advance} = await lateGuild(6100 + k*977, purse === 'you' ? 'Arm' : purse), where = `${purse === 'you' ? 'the player\'s hand' : `the Steward by the ${purse} Purse`}, seed ${6100 + k*977}`;
    if (purse === 'you'){ g.charter.stewardBuilds = false;
      // the player's hand on every item
      const h0 = Object.keys(g.heroes)[0]; g.heroes[h0].scars = ['scar_limp'];
      const r = [WK.fundWork(g, 'town', 'gatehouse', 'you'), (WK.afterRaid(g, 'millbrook'), WK.fundWork(g, 'millbrook', 'rebuild', 'you')), CH.buyChapter(g, 'saltmere', 'you'),
        FO.orderCommission(g, 'hulda', h0, 'weapon', 'you'), TO.beginScarCare(g, h0, 'scar_limp', 'hall', 'you'), GA.hostGames(g, 'highmoor', 'you'), CU.giveCrusade(g, 50000, 'you')];
      r.forEach((x, i) => { if (x) add('error', `The player's ${['town work', 'rebuilding', 'chapter house', 'commission', 'scar care', 'Games', 'crusade gift'][i]} was refused: ${x}`, where); }); }
    const T0 = TR.fixTreasury(g), books0 = LE.tally(g), tre0 = Object.values(T0.spent).reduce((a, v) => a + v, 0); let prev = CT.snapshot(g), bidDone = false;
    const raidedDuring = []; const D0 = (g.realm.dyn || {}).raids ? g.realm.dyn.raids.length : 0;
    for (let hr = 0; hr < days*24; hr++){ const day0 = RE.dayNo(g), act0 = T0.lastAct, gold0 = g.gold; advance(RE.HOUR);
      if (purse === 'you' && !bidDone && AU.lotsFor(g).length){ for (const lot of AU.lotsFor(g)) AU.setBid(g, lot.id, lot.reserve*3, 'you'); bidDone = true; }
      for (const f of LE.ledgerFaults(g)) add('error', `The books: ${f}.`, where);
      if (T0.lastAct === RE.dayNo(g) && act0 !== T0.lastAct && g.gold < ST.reserve(g)) add('error', `The Steward spent Treasury gold below the reserve (${Math.round(g.gold)} left, reserve ${ST.reserve(g)}).`, where);
      // the Company rests only at a chapter house that stands
      const Tp = g.realm.trip; if (Tp && Tp.phase === 'home' && /chapter house/.test(Tp.why || '') && !CH.chapterOpen(g, Tp.place)) add('error', `The Company "${Tp.why}" but there is no open chapter house in ${Tp.place}.`, where);
      // works never seen before they are paid and begun
      for (const [pl, L] of Object.entries(g.realm.works || {})) for (const w of L){ if (w.begin != null && w.begin > Math.floor(g.clock/75) && WW.worksOf(g, pl).some(q => q.id === w.id)) add('error', `${pl}: ${w.kind} shows before its letter of credit has arrived.`, where); }
      for (const b of CT.continuity(g, prev)) add('error', `Continuity: ${b.text}`, where); prev = CT.snapshot(g); }
    // the books hold every Treasury coin
    const T = TR.fixTreasury(g), spent = Object.values(T.spent).reduce((a, v) => a + v, 0) - tre0, booked = (LE.tally(g).o.treasury || 0) - ((books0.o || {}).treasury || 0);
    if (Math.abs(spent - booked) > 1) add('error', `The Treasury spent ${Math.round(spent)} by item but the ledger shows ${Math.round(booked)}.`, where);
    // renown from the Treasury within the season's cap
    const room = TR.renownRoom(g); if (room.got > room.cap) add('error', `Renown from the Treasury this season (${room.got}) is over its cap (${room.cap}).`, where);
    // no work funded twice; a place being rebuilt never raided
    for (const [pl, L] of Object.entries(g.realm.works || {})){ const ks = L.map(w => w.kind); if (new Set(ks).size !== ks.length) add('error', `${pl}: a work was funded twice (${ks.join(', ')}).`, where);
      for (const w of L.filter(q => q.kind === 'rebuild')) for (const rd of ((g.realm.dyn || {}).raids || []).slice(D0)) if (rd.place === pl && rd.day*24 > w.begin && (w.done == null || rd.day*24 < w.done)) add('error', `${pl} was raided while being rebuilt.`, where); }
    // a commissioned piece exists once
    const cids = []; const look = it => { if (it && it.cid) cids.push(it.cid); };
    for (const it of g.stash) look(it); for (const h of Object.values(g.heroes)) for (const it of Object.values(h.gear || {})) look(it); for (const it of ((g.company || {}).pack || {}).items || []) look(it);
    if (new Set(cids).size !== cids.length) add('error', `A commissioned piece exists twice (${cids.join(', ')}).`, where);
    // chapter houses never hold the hall's things
    for (const C of Object.values(g.realm.chapters || {})) if (C.stash || C.vault || C.rooms) add('error', 'A chapter house holds a stash, a vault or rooms.', where);
    // every feed line reads right
    for (const e of g.realm.feed) for (const f of lineFaults(e.text)) add('warn', `A feed line has ${f}: "${e.text.slice(0, 140)}"`, where);
    // what happened, for the report
    const did = Object.entries(T.spent).filter(([, v]) => v > 0).map(([q, v]) => `${q} ${Math.round(v).toLocaleString('en')}`).join(', ');
    out.push(F('info', 'treasury', `${where}, ${days} days: spent ${did || 'nothing'}; works ${Object.values(g.realm.works || {}).flat().filter(w => w.done != null).length} finished; chapter houses ${CH.chaptersOpen(g).length}; commissions done ${FO.fixComm(g).filter(c => c.done).length}; auctions ${AU.fixAuction(g).results.length}; Games ${GA.fixGames(g).held.length}; crusade ${CU.fixFund(g).paid.toLocaleString('en')} paid; renown from the Treasury ${T.renownAll}.`, where));
    if (purse === 'you'){ const h0 = Object.keys(g.heroes)[0];
      if (!(g.heroes[h0].scarCare || {}).scar_limp) add('error', 'The scar tended at the hall was never finished.', where);
      if (!FO.fixComm(g).some(c => c.done)) add('error', 'The commission was never finished.', where);
      if (!CH.chapterOpen(g, 'saltmere')) add('error', 'The chapter house in Saltmere never opened.', where);
      if (!(g.realm.works.town || []).some(w => w.kind === 'gatehouse' && w.done != null)) add('error', 'The gatehouse in Greywater was never finished.', where);
      if (WK.scorched(g, 'millbrook')) add('error', 'Millbrook was rebuilt with the guild\'s gold but is still scorched.', where);
      if (!GA.fixGames(g).held.length) add('error', 'The Games were called but never held.', where);
      if (!AU.fixAuction(g).results.length) add('error', 'No auction was held in the weeks played.', where); }
    else if (!Object.values(T.spent).some(v => v > 0)) add('warn', `The Steward spent nothing on the Treasury by the ${purse} Purse in ${days} days with gold to spare.`, where); }
  return out; }

/* the advisor: how much of the late surplus the Treasury absorbs on the long road (only with --full: minutes) */
export async function advise(opts){
  const out = [], days = (opts && opts.days) || 2600, LE = await imp('src/sim/ledger.js'), RE = await imp('src/sim/realm.js');
  const {g, advance} = await player(opts && opts.seed || 4100); let mark = null;
  while (RE.dayNo(g) < days){ advance(RE.HOUR); if (!mark && RE.dayNo(g) >= days - 500) mark = {t: LE.tally(g), gold: g.gold, day: RE.dayNo(g)}; }
  const now = LE.tally(g), d = (side, k) => (now[side][k] || 0) - ((mark.t[side] || {})[k] || 0), sum = side => Object.keys(now[side]).reduce((a, k) => a + d(side, k), 0);
  const inT = sum('i'), outT = sum('o'), tre = d('o', 'treasury'), net = inT - outT, span = RE.dayNo(g) - mark.day;
  const share = tre / Math.max(1, tre + net);
  out.push(F('info', 'treasury', `The long road, days ${mark.day} to ${RE.dayNo(g)}: ${Math.round(inT/span).toLocaleString('en')} gold a day in, ${Math.round(outT/span).toLocaleString('en')} out, of which the Treasury ${Math.round(tre/span).toLocaleString('en')}; gold grew ${Math.round(net/span).toLocaleString('en')} a day to ${Math.round(g.gold).toLocaleString('en')}; the Treasury took ${(share*100).toFixed(0)}% of what would have been banked. Rank ${g.realm.rank}, renown ${Math.round(g.realm.renown).toLocaleString('en')}.`, `seed 4100, ${days} days`));
  if (share < .4) out.push(F('idea', 'treasury', `The Treasury takes only ${(share*100).toFixed(0)}% of the late surplus: gold still piles up (${Math.round(g.gold).toLocaleString('en')} at day ${days}).`, 'src/sim/treasury.js TRE_TUNE', 'Lower the margin the Steward wants in hand, or let it act more than once a day while the surplus is large.'));
  if (net < 0) out.push(F('idea', 'treasury', 'Late in the road the coffers shrink with the Treasury: the Steward spends more than the guild earns.', 'src/sim/treasury.js TRE_TUNE', 'Raise the floor or the margin.'));
  return out; }
