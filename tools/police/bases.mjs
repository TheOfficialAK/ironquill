// Checks for iq-m5-035: town services by place, couriers, forward camps and their overlap with the hall and the
// Treasury's chapter houses, and the hall's ledger.
//   data   every place's services make sense for its size and kind; prices sit near Greywater's and the hall's; the
//          bases' rule table keeps the vault, the forge, the rooms and the raids at the hall alone; the camp's layout
//   sim    guilds played with a player's hand (yes to every camp, a courier every few days, a hire in person): the books
//          balance against the gold every hour and nothing changes the gold unbooked; nothing a courier carries arrives
//          before it; the Steward never spends below the reserve on a camp or a courier; a camp never stands where a
//          chapter house does; camps and couriers stay modest gold sinks
//   advise what play shows about couriers and camps, as proposals
import path from 'path';
import { ROOT, F } from './lib.mjs';
import { player } from './sim.mjs';
const imp = f => import(path.join(ROOT, f));

export async function data(){
  const out = [], W = await imp('src/sim/world.js'), S = await imp('src/sim/services.js'), CA = await imp('src/sim/camps.js'), H = await imp('src/sim/hall.js'), T = await imp('src/sim/town.js'), G = await imp('src/sim/guild.js'), CO = await imp('src/sim/couriers.js'), I = await imp('src/sim/items.js');
  const g = G.newGuild(); g.realm.seed = 4242; g.realm.renown = 4000;
  for (const h of Object.values(g.heroes)) h.lv = 30;
  for (const k of Object.keys(S.SERVICE_USE)) if (!W.SERVICES[k] && k !== 'tradepost' && k !== 'board' && k !== 'market') out.push(F('error', 'services', `The service "${k}" is offered but sim/world.js does not name it.`, 'src/sim/services.js'));
  for (const P of W.PLACES){ const at = `src/sim/world.js (${P.id})`, L = S.servicesAt(P.id), what = new Set(L.map(s => s.what));
    if (!L.length){ out.push(F('error', 'services', `${P.name} offers the guild nothing at all.`, at)); continue; }
    if (P.kind !== 'village' && !what.has('recruits')) out.push(F('warn', 'services', `${P.name} (${P.kind}) has nobody looking for a guild: no tavern, inn or longhouse.`, at));
    if (P.kind !== 'village' && !what.has('gear')) out.push(F('warn', 'services', `${P.name} (${P.kind}) sells no gear.`, at));
    if (P.kind !== 'village' && !what.has('mend')) out.push(F('warn', 'services', `${P.name} (${P.kind}) cannot mend the wounded.`, at));
    if (P.kind === 'village' && L.length > 5) out.push(F('warn', 'services', `${P.name}, a village, offers ${L.length} services: more than a village has.`, at));
    // prices near Greywater's and the hall's (the guild's level, the kind of place, this week's prices)
    for (const s of L){ if (s.what === 'gear' && P.id !== 'town'){ for (const it of S.shelf(g, P.id, s.svc)){ const base = I.sellPrice(it)*4; if (!(it.price >= base*.6 && it.price <= base*1.8)) out.push(F('warn', 'services', `${it.name} at ${P.name}'s ${s.svc} costs ${it.price}, far from the ${Math.round(base)} a merchant would ask.`, at)); } }
      if (s.what === 'recruits') for (const p of S.recruitsAt(g, P.id, s.svc)){ const base = H.recruitFee(p.acumen, p.lv); if (!(p.fee >= base*.6 && p.fee <= base*1.5)) out.push(F('warn', 'services', `${p.name} at ${P.name} asks ${p.fee}, far from the ${base} the hall's tavern would.`, at));
        if (Math.abs(p.lv - H.guildLevel(g)) > 6) out.push(F('warn', 'services', `${p.name} at ${P.name} is level ${p.lv}, far from the guild's ${H.guildLevel(g)}.`, at)); }
      if (s.what === 'draughts'){ const c = S.draughtCost(g, P.id), base = T.draughtPrice(g); if (!(c >= base*.5 && c <= base*1.5)) out.push(F('warn', 'services', `A draught at ${P.name} costs ${c}, far from Greywater's ${base}.`, at)); } }
    // the camp: only at major places far from the hall; never at a village or Greywater
    const fit = CA.campFits(g, P.id); if (fit && (P.kind === 'village' || P.id === 'town')) out.push(F('error', 'camps', `A forward camp could be set up at ${P.name} (${P.kind}).`, at));
    if (!fit && CA.CAMP_KINDS.has(P.kind) && P.id !== 'town' && CA.hoursFromHall(g, P.id) >= CA.CAMP_TUNE.far) out.push(F('error', 'camps', `${P.name} is far and major, but no camp may be set up there.`, at));
    // a courier: a fee and a journey that make sense
    const cp = S.inPersonOnly(P) ? {fee: 1, hours: 1} : CO.courierPlan(g, P.id); if (!(cp.fee > 0 && cp.hours > 0 && cp.hours < 200)) out.push(F('error', 'couriers', `A courier to ${P.name}: ${cp.fee} gold, ${cp.hours} hours.`, at)); }
  // no courier offered where none rides (iq-m5-327, the user's screenshot of a caravan: the card said "by courier" and
  // there was no button for it): a caravan, a fair and a war camp are in person only, said in their own words; every line
  // offering a courier goes through services.js fromAfarLine, so a card cannot offer one where the button is hidden
  { const FS = await import('fs');
    for (const dyn of ['caravan', 'fair', 'war', 'village']){ const P = {id: 'dyn_test_' + dyn, name: 'The Test ' + dyn, dyn, kind: dyn === 'village' ? 'village' : dyn === 'fair' ? 'fair' : 'camp', services: ['market', 'board'], districts: ['camp'], pop: 12}, only = S.inPersonOnly(P), line = S.fromAfarLine(P), gone = S.fromAfarLine(P, true);
      if (dyn !== 'village' && !only) out.push(F('error', 'couriers', `A ${dyn} moves on or is gone in days, yet a courier may be sent to it.`, 'src/sim/services.js IN_PERSON_ONLY'));
      if (only && /courier/i.test(line + gone)) out.push(F('error', 'couriers', `A ${dyn} takes no courier, but its card says: "${line}"`, 'src/sim/services.js fromAfarLine'));
      if (only && !/only while the Company is here/.test(line)) out.push(F('error', 'couriers', `A ${dyn}'s card does not say its services are open only while the Company is there: "${line}"`, 'src/sim/services.js fromAfarLine'));
      if (!only && !/courier/.test(line)) out.push(F('error', 'couriers', `A ${dyn} takes a courier, but its card does not offer one: "${line}"`, 'src/sim/services.js fromAfarLine'));
      if (only){ W.PLACES.push(P); try { if (CO.courierPlan(g, P.id)) out.push(F('error', 'couriers', `A courier could be planned to a ${dyn}.`, 'src/sim/couriers.js courierPlan'));
        g.life = g.life || {}; g.life.places = Object.assign({}, g.life.places, {[P.id]: {visits: 1}}); if (!CO.whyNoCourier(g, P.id, [{k: 'draughts', n: 1}])) out.push(F('error', 'couriers', `A courier could be sent to a ${dyn}.`, 'src/sim/couriers.js whyNoCourier'));
        if (S.courierPlaces(g).includes(P.id)) out.push(F('error', 'couriers', `A ${dyn} is listed among the places a courier rides to.`, 'src/sim/services.js courierPlaces')); delete g.life.places[P.id]; }
        finally { W.PLACES.splice(W.PLACES.indexOf(P), 1); } } }
    for (const f of ['src/view/hud.js', 'src/view/servicesheet.js']){ const src = FS.readFileSync(path.join(ROOT, f), 'utf8');
      if (/services are open to you by courier/.test(src)) out.push(F('error', 'couriers', `${f} offers a courier in words of its own, not through fromAfarLine: a place with no courier button would be told to use one.`, f));
      if (/ORDER BY COURIER/.test(src) && !/inPersonOnly\(/.test(src)) out.push(F('error', 'couriers', `${f} offers ORDER BY COURIER without asking inPersonOnly.`, f)); } }
  // the overlap rule (the user, 29 Oct: forward camps, chapter houses and the hall must not overlap)
  for (const [k, B] of Object.entries(CA.BASES)) for (const q of ['vault', 'forge', 'rooms', 'raids']) if (k !== 'hall' && B[q]) out.push(F('error', 'bases', `A ${k} would hold the ${q}: the hall is the one place for raids, the vault, the forge and building rooms.`, 'src/sim/camps.js BASES'));
  if (!(CA.CAMP_TUNE.far < CA.CAMP_TUNE.need)) out.push(F('error', 'camps', 'The Steward would set camps up without asking nearer than it asks the player.', 'src/sim/camps.js CAMP_TUNE'));
  { const g2 = G.newGuild(); g2.realm.seed = 7; g2.realm.chapters = {highmoor: {at: 0}}; if (CA.campFits(g2, 'highmoor')) out.push(F('error', 'bases', 'A forward camp may be set up where the guild\'s chapter house stands.', 'src/sim/camps.js campFits')); }
  // the camp's scene: every piece placed through the World Builder, on the clearing, off the road
  const SC = await imp('src/sim/scene.js');
  for (const reg of Object.keys(W.REGIONS)) for (let s = 1; s <= 6; s++){ const d = SC.buildArea(s*7907, 'base', {terrain: W.REGIONS[reg].ground, region: reg}), L = d.objs.map(o => o.type), P = d.props.map(p => p.type);
    for (const t of ['wagon', 'anvil', 'grindstone', 'hitchrail', 'bannerpole', 'strongbox']) if (!L.includes(t)) out.push(F('error', 'camps', `The forward camp (${reg}, seed ${s}) has no ${t}: the placer refused it.`, 'src/sim/scene.js base'));
    if (L.filter(t => t === 'tent' || t === 'bigtent').length < 2 || !L.includes('pavilion')) out.push(F('error', 'camps', `The forward camp (${reg}, seed ${s}) has not its pavilion and two tents.`, 'src/sim/scene.js base'));
    if (!P.includes('campfire')) out.push(F('error', 'camps', `The forward camp (${reg}, seed ${s}) has no fire.`, 'src/sim/scene.js base'));
    for (const o of d.objs) for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) if (d.road[y*d.W + x] && ['tent', 'wagon', 'anvil', 'hitchrail', 'bannerpole'].includes(o.type)) out.push(F('error', 'camps', `The camp's ${o.type} stands on the road (${reg}, seed ${s}).`, 'src/sim/scene.js base')); }
  return out; }

/* guilds played with a player's hand, held every hour to the books, the couriers and the camps */
export async function sim(opts){
  const out = [], N = opts.guilds || 3, DAYS = opts.days || 30, seen = new Map();
  const add = (sev, area, text, where, fix) => { const k = sev + area + text.replace(/\d+/g, '#'); if (seen.has(k)){ seen.get(k).n++; return; } const f = F(sev, area, text, where, fix); f.n = 1; seen.set(k, f); out.push(f); };
  const L = await imp('src/sim/ledger.js'), CA = await imp('src/sim/camps.js'), CO = await imp('src/sim/couriers.js'), S = await imp('src/sim/services.js'), ST = await imp('src/sim/steward.js'), I = await imp('src/sim/items.js'), R = await imp('src/sim/realm.js'), CM = await imp('src/sim/company.js');
  let income = 0, sinks = 0, campsN = 0, couriersN = 0;
  for (let k = 0; k < N; k++){
    const {g, advance} = await player(5200 + k*977), HOUR = R.HOUR;
    if (k % 2 === 1){ for (const [n, h] of Object.entries(g.heroes)){ h.lv = 24; h.gear = I.starterKit((await imp('src/sim/rng.js')).rng(k*31 + n.length), h.cls, 24); } g.realm.renown = 16000; g.realm.rank = 'C'; g.rooms.maproom = 2; R.chart(g); }
    let lastCamp = null; const delivered = new Set();
    for (let h = 0; h < DAYS*24; h++){ const where = `guild ${k}, day ${R.dayNo(g)} ${h % 24}:00`;
      // the player's hand
      if (g.realm.campAsk && !g.realm.campAsk.answer) CA.answerCamp(g, true);
      if (k % 2 === 1 && h === 30) CM.setNext(g, 'highmoor');
      if (h % 60 === 20){ const K = S.knownPlaces(g), pl = K[(h/60 | 0) % K.length], SV = S.servicesAt(pl), lines = [];
        const sh = SV.find(q => q.what === 'gear'); if (sh){ const it = S.shelf(g, pl, sh.svc)[0]; if (it) lines.push({k: 'item', svc: sh.svc, uid: it.uid, name: it.name}); }
        if (SV.some(q => q.what === 'draughts')) lines.push({k: 'draughts', n: 2});
        if (lines.length) CO.sendCourier(g, pl, lines, 'you'); }
      try { advance(HOUR); } catch (e){ add('error', 'crash', `The simulation crashed: ${e.message}`, `${where} · ${String(e.stack).split('\n')[1] || ''}`.trim()); break; }
      // the books balance against the gold, and every change of gold was booked
      for (const f of L.ledgerFaults(g)) add('error', 'ledger', f, where, 'Book every change of gold through sim/ledger.js (earn, spend, move).');
      const B = g.realm.steward; if (B && B.unbooked > 0) add('error', 'ledger', `Gold changed without being booked (${Math.round(B.unbooked)} in all, last on day ${B.lastUnbooked && B.lastUnbooked.day}).`, where, 'Find the change (g.gold += / -=) and book it to its kind.');
      // couriers: nothing arrives before the journey is over, nothing is bought before the courier is there
      for (const c of (g.realm.couriers || {list: []}).list){ if (c.shopped != null && c.shopped < c.arrive - 1) add('error', 'couriers', `A courier bought in ${c.place} before it got there.`, where);
        if (c.state === 'done' && !delivered.has(c.id)){ delivered.add(c.id); couriersN++; if (c.doneAt < c.end - 1) add('error', 'couriers', `A ${c.kind} from ${c.place} delivered before it reached the hall.`, where); } }
      // camps: the Steward's never below the reserve; never where a chapter house stands
      const C = CA.theCamp(g); if (C && C !== lastCamp){ lastCamp = C; campsN++; if (C.by === 'steward' && g.gold < ST.reserve(g)) add('error', 'camps', `The Steward set up a forward camp and left the coffers (${g.gold}) below the reserve (${ST.reserve(g)}).`, where); }
      if (C && CA.chapterAt(g, C.place)) add('error', 'bases', `A forward camp stands where the guild's chapter house is (${C.place}).`, where);
      const T = g.realm.trip; if (T && T.phase === 'home' && CA.isCamp(T.place) && !CA.campStands(g, T.place) && g.clock < T.readyAt) add('error', 'camps', `The Company rests at ${T.place}, which is not standing.`, where);
      for (const q of (g.realm.couriers || {list: []}).list) if (q.by === 'steward' && (q.sent != null ? q.sent : q.start) === g.clock && (q.left != null ? q.left < q.res : g.gold < ST.reserve(g)))      /* (a rider riding on after the Company spends nothing: only its sending counts, iq-m5-327) */ add('error', 'couriers', 'The Steward sent a courier and left the coffers below the reserve.', where); }
    const A = ST.allBooks(g); income += Object.values(A.i || {}).reduce((a, v) => a + v, 0); sinks += (A.o || {}).couriers || 0; }
  if (income > 0 && sinks/income > .1) add('warn', 'economy', `Couriers and camps took ${Math.round(sinks/income*100)}% of the guilds' income: more than a modest sink.`, `${N} guilds, ${DAYS} days, a courier every few days`, 'Lower CAMP_TUNE or COURIER in src/sim/camps.js and src/sim/couriers.js.');
  out.push(F('info', 'bases', `${N} guilds, ${DAYS} days with a player's hand: ${campsN} forward camps, ${couriersN} couriers and walkers home, couriers and camps ${income ? Math.round(sinks/income*1000)/10 : 0}% of income.`, 'tools/police/bases.mjs'));
  for (const f of out) if (f.n > 1) f.text += ` (seen ${f.n} times)`;
  return out; }

/* what play shows (no player input): proposals */
export async function advise(opts){
  const out = [], R = await imp('src/sim/realm.js'), CA = await imp('src/sim/camps.js'), DAYS = opts.days || 60;
  let camps = 0, short = 0, idle = 0, couriers = 0, asked = 0, steward = 0;
  for (let k = 0; k < (opts.guilds || 2); k++){ const {g, advance} = await player(6100 + k*331); let last = null, lastAsk = null;
    for (let h = 0; h < DAYS*24; h++){ advance(R.HOUR); const C = g.realm.camp, A = g.realm.campAsk;
      if (A && A !== lastAsk){ lastAsk = A; asked++; }
      if (C && C !== last){ last = C; camps++; if (C.by === 'steward') steward++; }
      const L = g.realm.lastCamp; if (L && !L.seen){ L.seen = true; if (L.packedAt - L.at < R.DAY) short++; if (/nobody has used it/.test(L.why)) idle++; } }
    couriers += ((g.realm.couriers || {}).log || []).length + ((g.realm.couriers || {}).list || []).length; }
  const where = `${opts.guilds || 2} guilds, ${DAYS} days, no player input`;
  if (!asked && !camps) out.push(F('idea', 'camps', `No forward camp was asked for or set up in ${DAYS} days without a player: the Company seldom stays far from the hall that early.`, where, 'Measured, not a problem: camps are a mid-game tool. A first-visit tip in a far city could tell the player they exist.'));
  if (camps && short/camps > .4) out.push(F('idea', 'camps', `${short} of ${camps} forward camps packed up within a day of going up.`, where, 'Let the Steward prefer work near a standing camp for longer, or ask only when the Company has work nearby for several days.'));
  if (camps && idle) out.push(F('idea', 'camps', `${idle} camps packed up unused.`, where, 'The Steward could send the Company back to its camp after a stay in town.'));
  if (!couriers) out.push(F('idea', 'couriers', `The Steward sent no courier in ${DAYS} days.`, where, 'Measured: the Steward sends one only when the guild lacks a calling the hall\'s tavern cannot supply. It could also send for draughts before a hard contract.'));
  return out; }
