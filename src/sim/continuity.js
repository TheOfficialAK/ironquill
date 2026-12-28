/* The logic and continuity engine (iq-m5-019, the user's ask, 28 Oct): "everything flows and makes sense".
   One place that knows where every hero physically is (whereAll), and a checker (continuity) that compares one moment
   with the one before and lists anything that would break the story:
   - teleport: a hero moved further than the fastest ship could carry them in the time (a wounded hero "appearing" at
     the hall while the Company camps far away, a stand-in joining the Company out of nowhere);
   - double: a hero in two groups at once (the Company and a squad, fighting and being carried);
   - wounded-fight: a wounded hero set out to fight;
   - long-wound: a wound that lasts more than a day (the user's rule);
   - ghost: a party, squad, town scene or quest that names a hero who does not exist;
   - gone-site: the Company bound for a dungeon that no longer exists;
   - company: more than four in the Company, or a member who does not exist;
   - dup-item: the same item in two places;
   - numbers: gold, levels or XP that are not numbers or out of range;
   - arrival: a hero who joined without coming to the hall (a recruit who never travelled, a courier home too soon);
   - courier: a courier who bought before reaching its town or delivered before it was home;
   - camp: the Company resting at a forward camp that is not there, or a camp where a chapter house stands (iq-m5-035);
   - pack: goods follow the Company (iq-m5-041, sim/pack.js): nothing bought or found away reaches the hall's stash before
     the Company (or a carrier or the camp's messenger) brings it; the pack is empty once the Company is home; its load
     stays within bounds;
   - chapter, works, dup-item (the Treasury, iq-m5-045): the Company rests only at a chapter house that stands, a
     commissioned piece exists once, a work never finishes before it begins, a place being rebuilt is not raided;
   - household: a helper is in one place at a time (in the Quarter, on an errand, walking in) and the household fits its
     beds (sim/household.js);
   - quest (iq-m5-058): a captive or an escort never anywhere without travelling there (sim/questdungeons.js qdFaults),
     a quest's own dungeon gone once its quest is done;
   - pick (iq-m5-052, the user's point 6): the player's next stop is obeyed: when the Company sets out with a pick
     waiting it goes there (or first to the healers, saying so), and it never sits on a pick for long without a reason
     the player can read (sim/trip.js pickWait). A walk turned back for the pick (iq-m5-062, T.turned) is on its way to it.
   - company (iq-m5-093, a change in the Company): no more than four travel and fight with it, and nobody goes with it
     who is neither of it nor keeping a seat for a member still on the way (sim/company.js keptWith);
   - worn (iq-m5-067j, sim/wear.js): nobody on the way to or inside a contract with gear still being mended; mending
     never left unreckoned, nor longer than the slowest pace allows.
   It changes nothing (it only reads), so it can run in the game (window.__iq.continuity()) and in tools/continuity.mjs,
   which plays guilds for weeks and must report no breaks before a release. */
import { bringFaults } from './bring.js';
import { learnFaults } from './learner.js';
import { lootOf } from './wreck.js';
import { epicPt, epicFaults } from './epic.js';
import { makersFaults } from './makers.js';      /* Larkspire's makers' pieces and leaf-runes (written in iq-m5-219, asked by nothing until the weave audit, iq-m5-275) */
import { HALL, SITES, siteById, along, DAY, HOUR, dayNo, blocked } from './realm.js';
import { placePt, fixCompany, keptWith, seatsFor } from './company.js';
import { FOUNDERS, SETTLE } from './people.js';
import { partyAt } from './trip.js';
import { squadAt, squadPt } from './squads.js';
import { questFaults } from './squadquests.js';
import { injured } from './hall.js';
import { ALL_SLOTS as SLOTS } from './items.js';      // (the keepsakes counted too, R8 G24)
import { holders, spotsOf, gearFaults } from './gear.js';
import { isCamp, campStands, chapterAt, theCamp } from './camps.js';
import { ledgerFaults } from './ledger.js';
import { chapterOpen } from './chapter.js';
import { rejoinPt, arrivedLately } from './rejoin.js';
import { loanAt } from './loans.js';
import { packFaults, companyAway, packUnfitted, packUnfitWho } from './pack.js';
const gearPack = g => (((g.company || {}).pack || {}).items || []);
import { members as householdOf, beds as householdBeds, errandsOut } from './household.js';
import { pickWait, readyFor } from './trip.js';
import { qdSnap, qdFaults } from './questdungeons.js';
import { wearFaults } from './wear.js';

const SPEED = 360;                 // map px an hour: a little over the fastest ship (104.5 px/h x 3.2)

/* where each hero is: {name: {k, at, pt, with}} k: hall | road | dungeon | camp | place | squad-road | squad-dungeon */
export function whereAll(g){
  const out = {}, T = g.realm && g.realm.trip;
  for (const n of Object.keys(g.heroes || {})) out[n] = {k: 'hall', at: 'hall', pt: [HALL.x, HALL.y], with: null};
  const put = (n, v) => { if (!out[n]) out['?' + n] = Object.assign({ghost: true}, v); else if (out[n].with) out[n].dup = (out[n].dup || []).concat(v.with); else out[n] = v; };
  if (T && T.party){
    let k, at, pt;
    if (T.phase === 'out' || T.phase === 'back'){ const p = partyAt(g); k = 'road'; at = T.dest || T.site || 'hall'; pt = p ? along(p.p, p.f).slice(0, 2) : placePt(T.from || 'hall'); }
    else if (T.phase === 'delve'){ const s = siteById(T.site); k = 'dungeon'; at = T.site; pt = T.door ? placePt(T.door) : s ? [s.x, s.y] : [HALL.x, HALL.y]; }      // (in by a city's own way: it went down in the city, SF1)
    else if (T.phase === 'epic'){ k = 'epic'; at = 'epic:' + T.epic; pt = epicPt(g) || placePt(T.from || 'hall'); }      // on an epic journey (sim/epic.js, iq-m5-187)
    else { at = T.place || 'hall'; k = at === 'hall' ? 'hall' : siteById(at) ? 'camp' : 'place'; pt = placePt(at); }
    if (!(k === 'hall')){ for (const n of T.party) put(n, {k, at, pt, with: 'company'}); for (const n of T.carry || []) put(n, {k: k === 'dungeon' ? 'camp' : k, at, pt, with: 'company', hurt: true}); }
  }
  // a hero mending away from the Company, or on the road back to it (sim/rejoin.js): where they really are
  for (const q of (g.realm && g.realm.rejoin) || []) if (g.heroes[q.name]){ if (out[q.name] && out[q.name].with) out[q.name].dup = (out[q.name].dup || []).concat('a journey of their own'); else out[q.name] = {k: 'rejoin', at: q.to, pt: rejoinPt(g, q), with: null, phase: q.phase}; }
  // a hero lent to another guild (sim/loans.js, iq-m5-144): on the road there or back, or at the dungeon with them
  for (const q of (g.realm && g.realm.loans) || []) if (g.heroes[q.name]){ const A = loanAt(g, q); put(q.name, {k: 'loan', at: q.phase === 'back' ? (q.to || 'hall') : q.site, pt: A.pt || [HALL.x, HALL.y], with: 'a loan to ' + q.guild, phase: q.phase, run: q.kind === 'finder', home: q.home, to: q.to}); }
  for (const q of (g.squads && g.squads.list) || []){ if (!q.trip) continue; const a = squadAt(g, q); if (!a) continue;
    const pt = squadPt(g, q), at = q.trip.dest || q.trip.site;      // a contract's site, or where a quest of its own takes it (iq-m5-071)
    for (const n of q.trip.party || q.members) put(n, {k: a.phase === 'delve' ? (q.trip.sq && q.trip.sq.kind !== 'lair' ? 'squad-work' : 'squad-dungeon') : 'squad-road', at, pt, with: 'squad ' + q.name}); }
  return out;
}

/* a snapshot to compare against next time */
const awayCo = g => { const T = g.realm && g.realm.trip; return !!(T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')); };
const withCo = W => new Set(Object.entries(W).filter(([, w]) => w.with === 'company').map(([n]) => n));
export const snapshot = g => { const where = whereAll(g); return {unfit: packUnfitWho(g), clock: g.clock || 0, where, away: awayCo(g), co: withCo(where), heroes: new Set(Object.keys(g.heroes || {})), stash: new Set((g.stash || []).map(it => it.uid)), villages: new Set((((g.realm || {}).dyn || {}).places || []).filter(p => p.guild).map(p => p.id)),
  next: g.realm && g.realm.next ? g.realm.next.place : null, tstart: g.realm && g.realm.trip ? g.realm.trip.start : null, tgo: g.realm && g.realm.trip && g.realm.trip.phase !== 'home' ? (g.realm.trip.site || g.realm.trip.dest || null) : null, qd: qdSnap(g), hold: holders(g), spots: spotsOf(g), glog: (g.gearLog || []).length}; };

/* the breaks in the story between the snapshot before (or null) and now: [{k, who, text}] */
import { beastFaults } from './beasts.js';
import { ashFaults } from './ashcult.js';      // the Cult's web (iq-m5-346)
export function continuity(g, prev){
  const out = [], add = (k, who, text) => out.push({k, who, text, day: dayNo(g), hour: Math.floor(((g.clock || 0) % DAY)/HOUR)});
  const W = whereAll(g), T = g.realm && g.realm.trip;
  for (const [n, w] of Object.entries(W)){
    if (w.ghost) add('ghost', n.slice(1), `${n.slice(1)} is with ${w.with} but is not a hero of the guild`);
    if (w.dup) add('double', n, `${n} is with ${w.with} and with ${w.dup.join(', ')} at once`);
  }
  for (const t of learnFaults(g)) add('learn', null, t);
  for (const t of bringFaults(g)) add('bring', null, t);      // parties asked along beside the Company (sim/bring.js, 438)
  for (const t of ashFaults(g)) add('cult', null, t);      // the Cult's web: no scheme past its time, a fallen Herald's cells gone (sim/ashcult.js, iq-m5-346)
  for (const t of beastFaults(g)) add('beast', null, t);      // a great beast never vanishes, nor two roam at once (sim/beasts.js, iq-m5-277)
  for (const f of epicFaults(g)) add('epic', 'the Company', f);      // an epic journey's state (sim/epic.js, iq-m5-187)
  for (const f of makersFaults(g)) add('makers', null, f);      // the makers' pieces sold and the leaf-runes cut (sim/makers.js)
  if (prev){ const hrs = Math.max(0, ((g.clock || 0) - prev.clock)/HOUR);
    for (const [n, w] of Object.entries(W)){ const p = prev.where[n]; if (!p || w.ghost) continue;
      const d = Math.hypot(w.pt[0] - p.pt[0], w.pt[1] - p.pt[1]); if (d > SPEED*hrs + 40) add('teleport', n, `${n} went from ${p.k} (${p.at}) to ${w.k} (${w.at}), ${Math.round(d)} map px in ${hrs.toFixed(1)} h`); }
    // while the Company is away from the hall, nobody leaves it or joins it: they would have to cross the map alone
    if (prev.away && awayCo(g)){ const now = withCo(W);
      for (const n of prev.co) if (!now.has(n) && g.heroes[n] && W[n].k !== 'rejoin' && !(W[n].run && W[n].home === prev.where[n].at)) add('teleport', n, `${n} left the Company at ${prev.where[n].at} and is now at ${W[n].k} (${W[n].at})`);
      for (const n of now) if (!prev.co.has(n) && (prev.where[n] || {}).k !== 'rejoin' && !arrivedLately(g, n) && !((prev.where[n] || {}).run && (prev.where[n].to === W[n].at || [...prev.co].some(m => (prev.where[m] || {}).at === prev.where[n].to)))) add('teleport', n, `${n} joined the Company at ${W[n].at}, coming from ${(prev.where[n] || {}).k || 'nowhere'}`); } }
  for (const [n, h] of Object.entries(g.heroes || {})){
    if (injured(g, h) && h.injuredUntil - (g.clock || 0) > DAY*1.02 && !(h.graveUntil && h.graveUntil >= h.injuredUntil)) add('long-wound', n, `${n}'s wound lasts ${((h.injuredUntil - g.clock)/HOUR).toFixed(1)} h`);
    if (!(h.lv >= 1 && h.lv <= 100) || !Number.isFinite(h.xp || 0)) add('numbers', n, `${n} has level ${h.lv}, XP ${h.xp}`); }
  if (!Number.isFinite(g.gold) || g.gold < 0) add('numbers', null, `the guild's gold is ${g.gold}`);
  const C = fixCompany(g);
  if (C.members.length > seatsFor(g)) add('company', null, `the Company has ${C.members.length} members and ${seatsFor(g)} seats`);
  for (const f of FOUNDERS) if (g.heroes[f.name] && !C.members.includes(f.name)) add('company', f.name, `${f.name}, a founder, is not in the Company`);
  for (const n of C.members) if (!g.heroes[n]) add('company', n, `${n} is in the Company but is not a hero of the guild`);
  // nobody of the Company left behind (iq-m5-324): while the Company is away a member travels or fights with it, is
  // carried with it, mends at the healers or makes their way to it, or is out on a run by your hand; never just out
  // (a newcomer hurt with the squad they were out with when they joined mends at the hall first, then sets out: rejoin.js sendOut)
  if (T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')){ const mends = n => injured(g, g.heroes[n]) && g.heroes[n].settling === SETTLE.contracts, away = n => ((g.realm.rejoin || []).some(q => q.name === n)) || ((g.realm.loans || []).some(L => L.name === n)) || ((g.squads && g.squads.list) || []).some(s => s.trip && (s.trip.party || s.members).includes(n));
    for (const n of C.members) if (g.heroes[n] && !(T.party || []).includes(n) && !(T.carry || []).includes(n) && !away(n) && !mends(n) && !arrivedLately(g, n) && !((g.clock || 0) - (g.heroes[n].joined || -1e12) < 2*HOUR)) add('company', n, `${n} is of the Company but neither with it, on the way to it, mending nor out on a run`); }
  // a change in the Company (iq-m5-093): never more than four set out or fight, and nobody goes with it who is neither of
  // it nor keeping a seat for a member still on the way
  if (T && T.party && T.phase !== 'home'){ const fit = T.party.filter(n => g.heroes[n] && !injured(g, g.heroes[n])), keep = keptWith(g);
    if (fit.length > seatsFor(g)) add('company', null, `${fit.length} heroes travel and fight with the Company (${fit.join(', ')})`);
    for (const n of T.party) if (g.heroes[n] && !C.members.includes(n) && !keep.has(n)) add('company', n, `${n} goes with the Company though neither of it nor keeping anyone's seat`); }
  if (T && T.phase === 'out' && T.kind === 'contract'){ const s = siteById(T.site); if (!s || s.gone) add('gone-site', null, `the Company is bound for ${T.site}, which is gone`); }
  if (g.life && g.life.place && T && T.phase === 'home' && T.place === g.life.place) for (const n of Object.keys(g.life.acts || {})) if (!(T.party || []).includes(n)) add('ghost', n, `${n} is doing things in ${g.life.place} without being there with the Company`);
  // new heroes: every one came to the hall somehow, and a recruit from a town only after the journey (sim/couriers.js)
  const CL = (g.realm && g.realm.couriers) || {list: [], log: []};
  if (prev && prev.heroes) for (const n of Object.keys(g.heroes || {})){ if (prev.heroes.has(n)) continue; const h = g.heroes[n], c = h.came;
    if (!c) add('arrival', n, `${n} joined the guild without coming to the hall`);
    else if (c.by === 'courier' || c.by === 'walk'){ const q = CL.list.find(z => z.id === c.id) || CL.log.find(z => z.id === c.id);
      if (!q) add('arrival', n, `${n} came by ${c.by} from ${c.from}, but there was no such journey`);
      else if (q.end != null && (q.doneAt || g.clock) < q.end - 1) add('arrival', n, `${n} reached the hall from ${c.from} before the journey was over`); } }
  for (const q of CL.list){
    if (q.kind === 'courier' && q.shopped != null && q.shopped < q.arrive - 1) add('courier', null, `a courier bought in ${q.place} before it got there`);
    if (q.state === 'done' && q.doneAt < q.end - 1) add('courier', null, `a ${q.kind} from ${q.place} delivered before it reached the hall`);
    if (q.kind === 'rider' && q.state === 'done' && (g.realm.trip || {}).phase === 'delve' && q.doneAt === g.clock) add('courier', null, `the Steward's rider handed pieces to the Company inside a dungeon`);      // (iq-m5-324b: never into a dungeon)
    if (q.state !== 'done' && q.end != null && !(q.kind === 'rider' && q.state === 'ride') && ((g.realm.lastHour || 0) - 1)*HOUR > q.end) add('courier', null, `a ${q.kind} from ${q.place} is overdue at the hall and never arrives`); }
  // the forward camp: the Company rests in one only when it is there; never one where a chapter house stands
  if (T && T.phase === 'home' && isCamp(T.place) && !campStands(g, T.place) && (g.clock || 0) < (T.readyAt || 0)) add('camp', null, `the Company rests at ${T.place}, which is not standing`);
  { const C = theCamp(g); if (C && chapterAt(g, C.place)) add('camp', null, `a forward camp stands where the guild's chapter house is (${C.place})`); }
  for (const f of ledgerFaults(g)) add('ledger', null, f);
  // items: each uid once, in the stash or worn
  const seen = new Map(), mark = (it, where) => { if (!it || !it.uid) return; if (seen.has(it.uid)) add('dup-item', null, `${it.name} (${it.uid}) is both ${seen.get(it.uid)} and ${where}`); else seen.set(it.uid, where); };
  for (const it of g.stash || []) mark(it, 'in the stash');
  for (const L of lootOf(g)) for (const it of L.items) mark(it, `dragged off to ${L.name}`);
  { const C = theCamp(g); if (C) for (const it of C.stash || []) mark(it, 'in the forward camp\'s stash'); }
  for (const q of CL.list) if (q.state !== 'done') for (const it of (q.cargo && q.cargo.items) || []) mark(it, `with the ${q.kind} from ${q.place}`);
  for (const [n, h] of Object.entries(g.heroes || {})) for (const s of SLOTS) mark((h.gear || {})[s], `worn by ${n}`);
  // gear in the player's hands (iq-m5-063): a piece changes hands only between heroes in the same place (sim/gear.js)
  if (prev && prev.hold) for (const f of gearFaults(g, prev.hold, prev.spots || {})) add('gear-hand', null, f);
  // the Company's pack: goods follow the Company (sim/pack.js)
  const P = g.company && g.company.pack;
  if (P){ for (const it of P.items || []) mark(it, 'in the Company\'s pack');
    for (const f of packFaults(g)) add('pack', null, f);
    // a piece in the pack that one of the Company could put on and gains by stays there past a stop out of a dungeon
    // (iq-m5-324b, the user's point 7): the pack is tried on again every hour out of a dungeon (sim/pack.js refitPack)
    // (unfitted at the last look too, and the pack tried on since: that refit should have put it on)
    { const T1 = g.realm && g.realm.trip; const PK1 = (g.company || {}).pack || {}; if (prev && prev.unfit && T1 && T1.phase !== 'delve' && T1.phase !== 'epic' && PK1.refitAt != null && PK1.refitAt > (prev.clock || 0)) for (const [uid, who] of packUnfitWho(g)) if (prev.unfit.get && prev.unfit.get(uid) === who){ const it = gearPack(g).find(q => q.uid === uid); add('pack', null, `${it ? it.name : uid} sits in the pack though ${who}, with the Company, would wear it better`); } }
    if (!companyAway(g) && ((P.items || []).length || (P.gems || []).length || (P.relics || []).length)) add('pack', null, `the Company is home at the hall but its pack still holds ${(P.items || []).length} pieces`); }
  for (const it of g.stash || []){ if (it.got && it.home == null) add('pack', null, `${it.name}, got at ${it.got.where}, is in the hall's stash without having travelled home`);
    if (prev && prev.stash && !prev.stash.has(it.uid) && it.via === 'company' && !((P && P.homes) || []).includes(it.home)) add('pack', null, `${it.name} reached the hall's stash with the Company, but the Company did not come home then`); }
  // the Treasury (iq-m5-045): the Company rests only at a chapter house that stands; a commissioned piece exists once;
  // nothing a work builds is seen before its letter of credit arrives; a place being rebuilt is not raided
  if (T && T.phase === 'home' && /chapter house/.test(T.why || '') && !chapterOpen(g, T.place) && (g.clock || 0) < (T.readyAt || 0)) add('chapter', null, `the Company rests at a chapter house in ${T.place} that is not open`);
  { const cid = new Map(); const look = (it, where) => { if (!it || !it.cid) return; if (cid.has(it.cid)) add('dup-item', null, `the commissioned ${it.name} is both ${cid.get(it.cid)} and ${where}`); else cid.set(it.cid, where); };
    for (const it of g.stash || []) look(it, 'in the stash'); for (const [n, h] of Object.entries(g.heroes || {})) for (const s of SLOTS) look((h.gear || {})[s], `worn by ${n}`); for (const it of (P && P.items) || []) look(it, 'in the pack'); }
  { const H = Math.floor((g.clock || 0)/HOUR); for (const [pl, L] of Object.entries((g.realm && g.realm.works) || {})) for (const w of L){ if (w.done != null && w.begin != null && w.done < w.begin) add('works', null, `${w.kind} in ${pl} finished before it began`);
      if (w.kind === 'rebuild' && w.done == null && w.begin <= H) for (const rd of ((g.realm.dyn || {}).raids || [])) if (rd.place === pl && !rd.held && (rd.day - 1)*24 > w.begin) add('works', null, `${pl} was raided while being rebuilt`); } }
  // the Treasury, part II (iq-m5-046): a guild village never goes; a venture exists once; a wing, a road work or a statue
  // never finishes before it begins; a squire serves a hero the guild has
  { const now = new Set((((g.realm || {}).dyn || {}).places || []).filter(p => p.guild).map(p => p.id));
    if (prev && prev.villages) for (const id of prev.villages) if (!now.has(id)) add('village', null, `the guild's village ${id} is gone from the map`);
    const VT = ((g.realm || {}).tre || {}).ventures || [], ids = VT.map(v => v.id); if (new Set(ids).size !== ids.length) add('venture', null, 'a trade venture exists twice');
    for (const [id, w] of Object.entries(((g.realm || {}).tre || {}).wings || {})) if (w.done != null && w.done < w.start) add('works', null, `the ${id} wing finished before it began`);
    for (const [id, r] of Object.entries((g.realm && g.realm.roads) || {})) for (const k of ['pave', 'bridge', 'inn']) if (r[k] && r[k].done != null && r[k].done < r[k].start) add('works', null, `${k} on ${id} finished before it began`); }
  // the player's pick (iq-m5-052): obeyed when the Company sets out, and never waited on for long without a reason
  if (prev && prev.next && T && T.start != null && T.start !== prev.tstart && T.start >= prev.clock - 1 && T.phase !== 'home'){ const to = T.site || T.dest;
    // (a pick of the place the Company already stands in is met by being there: sim/trip.js clears it and the Steward chooses on)
    const gone = siteById(prev.next) && blocked(g, siteById(prev.next));      // (a picked dungeon that went or cannot be taken now: the Steward chooses, and says so)
    if (to !== prev.next && !T.mend && !T.turned && !gone && T.from !== prev.next && !(T.round && prev.tgo === to))      /* (iq-m5-216) a journey turned round a toll chain is re-timed, not a new one: a pick made on the way waits for its end */ add('pick', null, `you picked ${prev.next} for the Company's next stop, but it set out for ${to}${T.why ? ` (${T.why})` : ''}`); }
  { const N = g.realm && g.realm.next; if (N && T && T.phase === 'home'){ const since = Math.max(N.set || 0, T.arrived || 0), w = pickWait(g);
      if ((g.clock || 0) - since > 30*HOUR && !(w && /^(waits|has no|is short|stays to defend)/.test(w)) && (g.clock || 0) >= readyFor(g, T)) add('pick', null, `the Company has sat on your pick (${N.place}) for ${(((g.clock || 0) - since)/HOUR).toFixed(0)} hours at ${T.place || 'the hall'} without a reason${T.why ? ` (it says: ${T.why})` : ''}`); } }
  // worn gear (iq-m5-067j, sim/wear.js): nobody sets out on a contract with gear still being mended; mending never holds anyone for long
  for (const f of wearFaults(g)) add('worn', null, f);
  // the quest dungeons' people (iq-m5-058): never anywhere without travelling there
  for (const f of qdFaults(g, prev && prev.qd)) add('quest', null, f);
  // the squads' own quests (iq-m5-071): only real towns and sites, never one of the Company's quests or arcs
  for (const f of questFaults(g)) add('squad-quest', null, f);
  // the household: one place at a time, and no more than the beds
  { const HL = householdOf(g), E = errandsOut(g);
    if (HL.length > Math.max(householdBeds(g), 0) && HL.length) add('household', null, `the household has ${HL.length} helpers and ${householdBeds(g)} beds`);
    for (const m of HL){ const on = E.filter(e => e.who === m.id && e.start <= (g.clock || 0));
      if (on.length > 1) add('household', m.name, `${m.name} is on ${on.length} errands at once`);
      if (m.state === 'coming' && !E.some(e => e.who === m.id && e.kind === 'come') && (g.clock || 0) < (m.at || 0)) add('household', m.name, `${m.name} is coming to the hall without a journey`); } }
  return out;
}
/* a party about to go into a dungeon: nobody wounded among the fighters */
export function checkDelve(g, names){
  return (names || []).filter(n => g.heroes[n] && injured(g, g.heroes[n])).map(n => ({k: 'wounded-fight', who: n, text: `${n} goes into a dungeon wounded`, day: dayNo(g)}));
}
