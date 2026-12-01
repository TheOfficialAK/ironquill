/* Letting a hero go (iq-m5-280; signed off by the user, 13 Nov): a DISMISS button on a hero's own page (HEROES › the
   hero) lets a hero leave the guild for good.
   - Never one of the four founders (company.js isFounder).
   - Only while the hero is at the hall (the Guild Quarter) or in a town with the Company resting there: never on a
     contract, a squad's trip, a loan or a Party Finder run, in a dungeon, on the road, mending away from the hall, at a
     dungeon's camp or a forward camp, on an epic journey, standing in for someone with the Company, in the middle of a
     scene in town, or on guard while raiders are on their way or the hall is under attack. dismissWhy says why not in
     plain words, and the hero page greys the button with it.
   - Confirmed on its own card by holding a button for two seconds (TWO.hold, as NEW GAME on the start page).
   - What they wear goes to the guild: at the hall into the stash; in a town into the Company's pack, which carries it
     home to the stash (and when the pack has no room, a carrier takes those pieces home at the guild's cost, never
     dropped); each piece once, with its own id. Pieces kept for them or made for them are freed for anyone.
   - A week's wage as a parting gift, booked in the ledger as wages (never more than the coffers hold).
   - Out of the Company first (seat 5 or 6); out of their squad (a captain replaced from its members when one can lead
     it by the squads' own rules, else the squad breaks up and its heroes wait for a new one, as squads.js form does);
     off the Party Finder's queue and a waiting request, a trainer's lessons, an open wish, a thread in the rolls room,
     the towns' people's memory of them, the King's Lists' table; their squire goes home with them; their bonds go,
     and friends are a little downcast (a small dip, capped: DISMISS.cap).
   - Records keep their name: the Hall of Fame, the Annals, the feed, the logs and replays, a piece's maker's line. The
     Annals write the month's page with who was let go (A.cur.letGo); the feed says so; g.realm.letGo keeps the last
     few for the views (the walk out by the gate, view only) and the talk (sim/talkbank.js let_go).
   Deterministic: no dice. dismissWhy, dismissWords and giftOf only read the save; dismissHero runs only by your hand. */
import { isFounder, fixCompany, keptWith } from './company.js';
import { placeById } from './world.js';
import { dayNo, HOUR } from './realm.js';
import { gearSpot, storeOf } from './gear.js';
import { ALL_SLOTS as SLOTS } from './items.js';      // (the keepsakes go to the stash too, R8 G24)
import { heroWage } from './steward.js';
import { spend } from './ledger.js';
import { takeOffFinder } from './finder.js';
import { packCap } from './pack.js';
import { sendCarrier } from './couriers.js';
import { oldCap, lead } from './squads.js';
import { canCaptain } from './muster.js';
import { whole } from './numfmt.js';

/* hold: seconds the button is held (as NEW GAME's, sim/twosaves.js TWO.hold; the policing holds them the same); wage:
   days of wages as the gift; dip: friends' mood by the bond, at most cap; bond: the least bond that counts as a friend;
   talk: days the others talk of it; keep: let-go records kept; walk: game hours a view still walks them out */
export const DISMISS = {hold: 2, wage: 7, dip: .15, cap: .1, bond: .1, talk: 5, keep: 12, walk: 6};

const T_ = g => (g.realm && g.realm.trip) || null;
const withTrip = (g, n) => { const T = T_(g); return !!(T && [...(T.party || []), ...(T.carry || [])].includes(n)); };
const feed = (g, text, o) => { const F = g.realm.feed || (g.realm.feed = []); F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const first = n => String(n).split(' ')[0];

/* why this hero cannot be let go now, in plain words (the end of a sentence after their name), or null when they can */
export function dismissWhy(g, n){
  const h = g && g.heroes && g.heroes[n]; if (!h) return 'is no longer of the guild';
  if (isFounder(g, n)) return 'is a founder: the founders ride with the Company for good';
  const R = g.realm || {}, T = T_(g), C = fixCompany(g);
  const L = (R.loans || []).find(q => q.name === n); if (L) return L.kind === 'finder' ? 'is out on another guild\'s run (the Party Finder): wait until they are home' : 'is lent to another guild: wait until they are home';
  const J = (R.rejoin || []).find(q => q.name === n);
  if (J && !(J.to === 'hall' && (J.phase === 'mend' || J.phase === 'wait'))) return J.phase === 'mend' ? 'is mending away from the hall: wait until they are back' : 'is on the road on their own: wait until they are at the hall or with the Company';
  const q = ((g.squads && g.squads.list) || []).find(s => s.trip && [...(s.trip.party || []), ...(s.members || [])].includes(n)); if (q) return `is out with ${q.name}: wait until the squad is home`;
  if (withTrip(g, n)){
    if (T.phase === 'delve') return 'is in a dungeon with the Company';
    if (T.phase === 'epic') return 'is on an epic journey with the Company';
    if (T.phase !== 'home') return 'is on the road with the Company: wait until it rests at the hall or in a town';
    const at = T.place || 'hall';
    if (at !== 'hall' && !placeById(at)) return String(at).startsWith('camp:') ? 'is at the forward camp with the Company: wait until it rests at the hall or in a town' : 'is camped at a dungeon with the Company: wait until it rests at the hall or in a town';
    if (!C.members.includes(n) && keptWith(g).has(n)) return 'is standing in with the Company: wait until they hand the seat back';
    const S = g.life && g.life.scene; if (S && (S.names || []).includes(n) && (g.clock || 0) < (S.start || 0) + (S.time || 0) + 2*HOUR) return 'is in the middle of something in town: wait until it is over'; }
  const V = R.raids || {}; if (V.live && (((V.live.inputs || {}).defenders) || []).some(d => d.name === n)) return 'is defending the hall from a raid';
  if (h.duty === 'guard' && (V.plan || V.live)) return V.live ? 'is on guard while the hall is under attack' : 'is on guard with raiders on their way';
  return null;
}
export const canDismiss = (g, n) => !dismissWhy(g, n);
/* the parting gift: a week of their wage, never more than the coffers hold */
export const giftOf = (g, n) => { const h = g.heroes[n]; return h ? Math.max(0, Math.min(DISMISS.wage*heroWage(h), Math.floor(g.gold || 0))) : 0; };
/* where they are when let go: 'hall', or the town the Company rests in */
const placeOf = (g, n) => withTrip(g, n) ? (T_(g).place || 'hall') : 'hall';
const wornOf = h => SLOTS.filter(s => (h.gear || {})[s]);

/* what the card says (view/dismisssheet.js), every line in full */
export function dismissWords(g, n){
  const h = g.heroes[n]; if (!h) return null; const at = placeOf(g, n), worn = wornOf(h).length, gift = giftOf(g, n), wage = DISMISS.wage*heroWage(h), f = first(n);
  const P = at === 'hall' ? null : placeById(at), into = at === 'hall' ? 'the hall\'s stash' : 'the Company\'s pack, which carries it home to the stash';
  const lines = [`${n} leaves the guild for good. There is no taking it back.`,
    worn ? `What ${f} wears (${worn} ${worn === 1 ? 'piece' : 'pieces'}) goes into ${into}.` : `${f} wears nothing of the guild's to hand back.`,
    gift >= wage ? `A week's wage, ${whole(gift)} gold, goes with them as a parting gift.` : gift > 0 ? `A week's wage would be ${whole(wage)} gold; the coffers hold ${whole(gift)}, and that goes with them as a parting gift.` : `A week's wage would be ${whole(wage)} gold, but the coffers are empty: they go without a parting gift.`,
    `They walk out ${P ? `of ${P.name} by its way in` : 'through the Quarter\'s gate'}. Friends will be a little downcast for a while.`,
    'Their name stays in the Hall of Fame and the Annals.'];
  const C = fixCompany(g); if (C.members.includes(n)) lines.push(`${f} gives up a seat in the Company first.`);
  const q = ((g.squads && g.squads.list) || []).find(s => s.members.includes(n)); if (q) lines.push(q.leader === n ? `${f} leads ${q.name}: another of it takes the lead if one can, else the squad breaks up.` : `${f} leaves ${q.name}.`);
  if (h.squire) lines.push(`${h.squire.name}, ${f}'s squire, goes home too.`);
  return {title: `LET ${f.toUpperCase()} GO`, hold: 'HOLD TO LET GO', lines};
}

/* the squad's new lead when theirs goes, by the squads' own rules (sim/squads.js form): past the first few squads only
   a captain may lead; null when nobody can (the squad breaks up) */
function nextLead(g, q){ const S = g.squads.list, past = S.slice().sort((a, b) => a.id - b.id).indexOf(q) >= oldCap(g);
  return q.members.filter(x => g.heroes[x] && (!past || canCaptain(g.heroes[x]))).sort((a, b) => lead(g.heroes[b]) - lead(g.heroes[a]) || (a < b ? -1 : 1))[0] || null; }

/* let the hero go: {ok: false, why} or {ok: true, gift, pieces, place, squad} */
export function dismissHero(g, n){
  const why = dismissWhy(g, n); if (why) return {ok: false, why: `${n} ${why}.`};
  const h = g.heroes[n], R = g.realm, T = T_(g), C = fixCompany(g), spot = gearSpot(g, n) === 'company' ? 'company' : 'hall', at = placeOf(g, n), day = dayNo(g);
  // gear: into the store where they are, each piece once, with its own id; in a town a full pack sends them home
  const pieces = [], carry = [];
  { const store = storeOf(g, spot), room = spot === 'company' ? Math.max(0, packCap(g).gear - store.filter(it => it.kind !== 'curio').length) : Infinity;
    for (const sl of SLOTS){ const it = (h.gear || {})[sl]; if (!it) continue; delete it.pinned; delete it.keepFor; if (!it.uid) it.uid = 'i' + (g.nextItem++);
      if (spot === 'company'){ if (!it.got) it.got = {at: g.clock || 0, where: at, how: 'worn'}; if (pieces.length - carry.length < room) store.push(it); else carry.push(it); } else store.push(it);
      pieces.push(it.uid); delete h.gear[sl]; }
    if (carry.length) sendCarrier(g, at, carry, 0); }
  const free = it => { if (!it) return; if (it.keepFor === n) delete it.keepFor; if (it.forHero === n) delete it.forHero; };
  for (const it of g.stash || []) free(it); for (const it of (((g.company || {}).pack || {}).items) || []) free(it);
  for (const o of Object.values(g.heroes)) for (const it of Object.values(o.gear || {})) free(it);
  // the parting gift
  const gift = giftOf(g, n); if (gift > 0) spend(g, gift, 'wages');
  // the Company: their seat, and anything that waited on them
  { const i = C.members.indexOf(n); if (i >= 0) C.members.splice(i, 1);
    for (const M of [C.left, C.hand, C.stand]) if (M && typeof M === 'object'){ delete M[n]; for (const k of Object.keys(M)) if (M[k] === n) delete M[k]; }
    if (T){ for (const k of ['party', 'carry']) if (Array.isArray(T[k])) T[k] = T[k].filter(x => x !== n);
      if (T.stand){ delete T.stand[n]; for (const k of Object.keys(T.stand)) if (T.stand[k] === n) delete T.stand[k]; } }
    R.rejoin = (R.rejoin || []).filter(q => q.name !== n);
    if (R.seatAsk && (R.seatAsk.n === n || R.seatAsk.name === n)) R.seatAsk = null;
    if (g.life && g.life.acts) delete g.life.acts[n]; }
  // the squads: out of theirs; a new lead if one can, else it breaks up
  let squad = null;
  { const S = (g.squads && g.squads.list) || [], q = S.find(s => s.members.includes(n));
    if (q){ squad = {name: q.name, was: q.leader === n}; q.members = q.members.filter(x => x !== n);
      if (q.leader === n){ const c = nextLead(g, q); if (c){ q.leader = c; squad.leader = c; } }
      if (q.leader === n || q.members.length < 3){ S.splice(S.indexOf(q), 1); squad.broke = true; } } }
  // queues, duties and the rest of what names them
  { takeOffFinder(g, n); const F = R.finder; if (F && F.last) delete F.last[n]; for (const A of (F && F.asks) || []) if (A.taken === n) A.taken = true;      /* (an ask they had taken stays answered, their name off it, iq-m5-297) */
    const Q = R.request; if (Q && Q.kind === 'finder' && ((Q.picks || []).includes(n) || Q.hero === n)){ Q.picks = (Q.picks || []).filter(x => x !== n);
      if (Q.hero === n){ if (Q.picks.length) Q.hero = Q.picks[0]; else { const z = ((R.rivals && R.rivals.list) || []).find(r => r.id === Q.from); if (z) z.pfAsk = 0; R.request = null; } } }
    const Tr = R.tre && R.tre.trainer; if (Tr && Tr.hours) delete Tr.hours[n];
    for (const w of (R.tre && R.tre.wishes) || []) if (w.hero === n && w.state === 'open') w.state = 'gone';
    if (R.loyal && R.loyal.ask && R.loyal.ask.hero === n) R.loyal.ask = null;      /* (a word they asked for goes with them; the log of answers is history and keeps its names, sim/loyalty.js; iq-m5-316) */
    if (R.pu){ if (R.pu.thread && R.pu.thread.hero === n) delete R.pu.thread; const Cu = R.pu.cut; if (Cu) for (const k of Object.keys(Cu)) if (Cu[k] && typeof Cu[k] === 'object') delete Cu[k][n]; }
    const Ls = R.lists && R.lists.table; if (Ls) for (const e of Ls) if (e.us && e.name === n){ e.us = false; e.city = true; }      /* (a champion still: they ride for the city now) */
    for (const b of R.backs || []) if (Array.isArray(b.names)) b.names = b.names.filter(x => x !== n);
    for (const e of (R.recent && R.recent.list) || []) if (e.ref && JSON.stringify(e.ref).includes(n)){ e.ref = {}; if (!e.passed) e.passed = `${n} has left the guild`; }      /* (RECENT keeps what was said, never a way back to them) */
    const Li = g.life; if (Li){ for (const k of ['epi', 'friends', 'fwalk']) if (Li[k]) delete Li[k][n];
      for (const p of Object.values(Li.npcs || {})) if (p && p.rel) delete p.rel[n]; } }
  // friends a little downcast, then the bonds go
  const sad = [];
  for (const k of Object.keys(g.bonds || {})){ const P = k.split('|'); if (!P.includes(n)) continue; const m = P.find(x => x !== n), v = g.bonds[k], o = g.heroes[m];
    if (o && v > DISMISS.bond){ o.mood = Math.max(-1, (o.mood || 0) - Math.min(DISMISS.cap, DISMISS.dip*v)); sad.push(m); } delete g.bonds[k]; }
  for (const k of Object.keys(g.bondLog || {})) if (k.split('|').includes(n)) delete g.bondLog[k]; { const N = g.realm && g.realm.bondNote; if (N && (N.a === n || N.b === n)) delete g.realm.bondNote; }      /* (the pair's history goes with the bond, iq-m5-332) */
  // the records: the feed, the Annals' month, the last few let go (for the walk out and the talk)
  const Lg = R.letGo || (R.letGo = []); Lg.push({name: n, cls: h.cls, lv: h.lv || 1, day, at: g.clock || 0, place: at, gift, pieces: pieces.length, sad: sad.slice(0, 6), squire: h.squire ? h.squire.name : null}); if (Lg.length > DISMISS.keep) Lg.splice(0, Lg.length - DISMISS.keep);
  { const A = R.annals && R.annals.cur; if (A){ (A.letGo || (A.letGo = [])).push(n); } }
  const where = at === 'hall' ? 'the hall' : (placeById(at) || {name: 'town'}).name;
  feed(g, `${n} leaves the guild for good from ${where}${gift > 0 ? ', with a parting gift of ' + whole(gift) + ' gold' : ''}${pieces.length ? ` and ${pieces.length === 1 ? 'one piece' : pieces.length + ' pieces'} of gear handed in` : ''}.${carry.length ? ` A carrier takes ${carry.length === 1 ? 'one of them' : carry.length + ' of them'} home: the pack was full.` : ''}${h.squire ? ` ${h.squire.name}, their squire, goes home too.` : ''}${squad ? squad.broke ? ` ${squad.name} breaks up; its heroes wait for a new squad.` : squad.leader ? ` ${squad.leader} takes the lead of ${squad.name}.` : '' : ''}`);
  delete g.heroes[n];
  return {ok: true, gift, pieces, place: at, squad, carried: carry.length};
}

/* the last let go within the talk's days (sim/talkbank.js let_go), or null */
export function lastLetGo(g, days){ const L = (g && g.realm && g.realm.letGo) || [], d = dayNo(g); for (let i = L.length - 1; i >= 0; i--) if (d - L[i].day <= (days == null ? DISMISS.talk : days)) return L[i]; return null; }
/* a walker the views should walk out as let go (view/hallmap.js, view/citymap.js): let go a little while ago and gone */
export const lettingGo = (g, n) => ((g && g.realm && g.realm.letGo) || []).some(e => e.name === n && (g.clock || 0) - e.at < DISMISS.walk*HOUR && !(g.heroes || {})[n]);

/* the tips (view/tips.js) */
export const DISMISS_TIPS = {
  dismiss: {title: 'Letting a hero go', what: 'A hero who is not a founder can leave the guild for good. What they wear goes to the stash (in a town, the Company\'s pack carries it home), and they take a week\'s wage as a parting gift.', forWhat: 'Parting with a hero you no longer want, to free their bed and their wage. Friends are a little downcast for a while; their name stays in the Hall of Fame and the Annals.',
    how: 'On their page under HEROES, tap DISMISS and hold its button two seconds (UNDO takes it back for a few seconds). Only while they are at the hall or in a town with the Company; never a founder.', page: 'heroes'},
  undoLetGo: {title: 'Undo', what: 'For a few seconds after a hero or one of the household is let go, UNDO puts everything back exactly as it was, and time waits meanwhile.', forWhat: 'A slip of the finger never costs a hero or a helper.',
    how: 'Tap UNDO on the bar above the tabs before its line runs out. Once it has gone, or you move to another screen, the letting go stands.', page: 'heroes'},
  dismissNo: {title: 'Not now', what: 'A hero can be let go only while they are at the hall, or in a town where the Company rests.', forWhat: 'Nobody leaves the guild halfway down a dungeon, on the road or on another guild\'s run: they come home first.',
    how: 'Wait until they are home (the line under the button says what they are doing), then hold DISMISS on their page. The founders never leave.', page: 'heroes'}};
