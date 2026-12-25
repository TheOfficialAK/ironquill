/* The Party Finder (iq-m5-211; the user's point 21 of 11 Nov, designed in docs/designs/party-finder.md and signed off
   "party finder, all as recommended", A1 to G1, with one change to F1). A queue of the guild's free heroes for other
   guilds' dungeon runs, asks and offers both ways on the wall, the hero travelling there and back by the roads, going in
   with the other guild's real party on its real trip, and coming home with a share of the haul.
     A1  the player puts a hero on the queue, or the Steward does by the Charter's PARTY FINDER switch (OFF, YOUR CHOICE
         ONLY, THE STEWARD'S by default): the Steward only retainer heroes, never the Company's own, more under Bold.
     B1  both ways on the wall: a guild planning a trip posts an ask for a calling or a seat and a level (FINDER.ask), and
         our queue posts offers under the guild's own name (finderHour); either way the request card (g.realm.request,
         kind 'finder') with YES or NO, the Charter answering when its timer runs out (charterFinder).
     C1  watched as a lent hero is: the WATCH chip and the run's hardest fight (sim/beyond.js noteBeyond, kind 'finder'),
         the hero seen with the other guild's party on the realm map (sim/loans.js loanAt), met for real inside when the
         Company shares the dungeon (sim/meet.js planMeet: that party with our hero in it, and friendly).
     D1  lending folded in: a guild's request for a hero is now an ask for a hand on its real run (sim/rivals.js wallHour),
         the Steward's pick offered first and the player free to choose who goes (pickHero); the journey there and back
         is sim/loans.js's (kind 'finder').
     E1  renown only through the squads' pool and its ceiling (sim/muster.js: a finder run out counts a quarter of an
         earning squad, and what it brings is cut by poolK and noted with notePool).
     F1  a founder, or seat 5 or 6, only by the player's hand, never while the hall is under threat, never into a
         Deathmark (they step back at the lair door: FINDER.door). Amended by the user (11 Nov): "founder team can leave
         do runs themselves as long as there are 3 and with a healer (type) and tanker type. those that are out and about
         will rejoin the party when completed." So while one of the Company is out, the rest carry on with their own
         journey and contracts when at least three remain with someone who heals and someone who tanks (canCarryOn, read
         by sim/trip.js fieldable), no stand-in taken for the one away (sim/company.js companyParty); else it waits where
         it stays. When the run is done the hero travels back to the Company wherever it is now, by the roads, following
         it if it has moved on (sim/rejoin.js sendToCompany).
     G1  one out at a time at ranks F and E, two at D and C, three from B (FINDER.cap); never with a guild that counts us
         as Nemesis; a Rival or a raiding guild may short the share, and the request says so.
   What comes back, at a contract's rates shared by heads: gold (the haul's share, the fee when they asked), XP at the
   grade and length, a piece now and then that is an upgrade at home (the stash rule holds), standing (capped per guild a
   season), renown by the pool. Nobody is lost for good: a knock heals within a day, a hero who falls in a Deathmark
   battle is gravely wounded and goes to the healers.
   State g.realm.finder = {queue: [{name, you, at}], asks: [...], offer: {...} | null, n, log: [...], stand: {id: [season,
   gained]}, last: {name: clock}}. Deterministic: every draw on its own seeded stream; the sim never reads the view. */
import { markOwn } from './sentby.js';      // whose send: the player's own tap, or the Steward's (the owner, 15 Dec)
import { DAY, HOUR, dayNo, siteById, GRADES, powerAt, xpNeed, perLevel, renownFor, rankIndex, gradeTop, gainXp, SITES, capRarity } from './realm.js';
import { finderBonds } from './bonds.js';      // (iq-m5-332)
import { rng, hashSeed } from './rng.js';
import { earn } from './ledger.js';
import { isHealer, isTank, isFront, isRanged, className } from './classes.js';
import { injured } from './hall.js';
import { trek, sendToMend, sendToCompany, companyGoal } from './rejoin.js';
import { placeName } from './company.js';
import { fixLoans, lentNames } from './loans.js';
import { touchRival, standWord, avgLv, planHeldTrip, tripIn, tripOut, routeLen } from './rivals.js';
import { wallThread, wallPost } from './wall.js';
import { notePool, poolK } from './muster.js';
import { bossOdds, MOVES, DOOR_BAR } from './away.js';
import { HIGH } from './highdungeons.js';
import { starterKit, makeItem } from './items.js';
import { wantedBy, clearStash } from './guild.js';
import { noteBeyond, snapParty } from './beyond.js';
import { guildCols } from './heraldry.js';
import { noteBack } from './backs.js';
import { whole } from './numfmt.js';
import { noteFinderRun, heroBefore, tagFeed } from './runcards.js';      // the run's summary card (iq-m5-290)
const guildColOf = g => guildCols(g)[0];

/* the live contract's door, set by main.js: (g, name) => true when one of the Company has joined the contract being
   played (sim/run.js joinRun); null in the tools and in time away, where the contract is settled whole at its start */
export const FINDER_HOOKS = {join: null};
export const tryJoin = (g, n) => !!(FINDER_HOOKS.join && FINDER_HOOKS.join(g, n));

export const FINDER = {
  cap: [1, 1, 2, 2, 3, 3, 3],                       // runs out at once, by rank F, E, D, C, B, A, S (G1)
  ask: .55,                                         // the share of the old lend requests that are now asks on the wall (the rest stay trade, tip, truce)
  until: 6,                                         // hours a request waits for an answer
  hold: 12,                                         // a party holds the door at most this long for the hero (about half a day)
  offerEvery: 30, answer: [2, 6], answerOdds: .6,   // our offers: a hero posted at most this often, answered after a few hours, sometimes
  fee: 400, feeLost: .6, fallFee: .25,              // the fee when they asked, at the lending scale; cut on a loss; a run that falls through
  gold: 1300, share: {won: 1, lost: .15},           // the haul's gold a floor (as the other guilds' own), shared by heads
  xp: {won: 1, lost: .4},                           // a contract's XP at the grade and length
  item: .3,                                         // a piece the run found, an upgrade at home, now and then on a win
  renown: .25,                                      // a squad's quarter, then the pool (E1)
  door: .85,                                        // a founder steps back at a Deathmark lair door: a little smaller share
  grave: .3,                                        // a hero not of the Company who falls in a Deathmark battle lost: gravely wounded
  hurt: {won: [2, 6], wonOdds: .25, lost: [6, 14]}, // knocks, a day at most
  stand: {won: 12, lost: 5, asked: 1, short: -6, turned: -3, cap: 30},
  short: {odds: .35, k: .5},                        // a Rival or raiding guild may short the share
  steward: {Bold: 3, Steady: 2, Careful: 1},        // heroes the Steward keeps on the queue (A1)
  suicide: .6,                                      // a short Company with nobody in the seat takes no contract whose odds fall under this share of the Charter's bar
  keep: 8, asksKeep: 6};

const R_ = g => g && g.realm;
export function fixFinder(g){ const R = R_(g); if (!R) return null; const F = R.finder || (R.finder = {});
  for (const k of ['queue', 'asks', 'log']) if (!Array.isArray(F[k])) F[k] = [];
  if (!F.stand || typeof F.stand !== 'object') F.stand = {}; if (!F.last || typeof F.last !== 'object') F.last = {}; if (!(F.n >= 0)) F.n = 0; if (F.offer === undefined) F.offer = null;
  F.queue = F.queue.filter(e => e && g.heroes && g.heroes[e.name]); return F; }
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const hoursW = h => { const n = Math.max(1, Math.round(h)); return n === 1 ? 'an hour' : `${n} hours`; };
const siteName = id => (siteById(id) || {name: 'a dungeon'}).name;
const rivalsOf = g => ((R_(g).rivals || {}).list || []);
const rivalById = (g, id) => rivalsOf(g).find(z => z.id === id) || null;
const companyOf = g => new Set(((g.company && g.company.members) || []).filter(n => g.heroes[n]));

/* the Charter's switch (A1): 'off', 'you' (your choice only) or 'steward' (the default) */
export const FINDER_MODES = {off: 'OFF', you: 'YOUR CHOICE ONLY', steward: 'THE STEWARD\'S'};
export const finderMode = g => { const m = ((g && g.charter) || {}).finder; return FINDER_MODES[m] ? m : 'steward'; };
export function setFinderMode(g, m){ if (!FINDER_MODES[m]) return false; g.charter.finder = m; if (m === 'off'){ const F = fixFinder(g); F.queue = F.queue.filter(e => e.you); } else if (m === 'you'){ const F = fixFinder(g); F.queue = F.queue.filter(e => e.you); } return true; }

/* runs out now, and how many the rank allows (G1) */
export const finderRuns = g => ((R_(g) && R_(g).loans) || []).filter(L => L.kind === 'finder');
export const finderCap = g => FINDER.cap[Math.max(0, Math.min(6, rankIndex((R_(g) && R_(g).rank) || 'F')))];
export const finderOut = g => finderRuns(g).map(L => L.name);
export const isOnFinderRun = (g, n) => finderRuns(g).some(L => L.name === n);
const threat = g => { const RD = (R_(g) && R_(g).raids) || {}; return !!(RD.plan || RD.live); };
/* where the Company stays, or null while it is on the move (a founder sets out only from where it stays) */
const companyStay = g => { const T = R_(g).trip; return !T ? 'hall' : T.phase === 'home' ? (T.place || 'hall') : null; };
const onSquad = (g, n) => ((g.squads && g.squads.list) || []).some(q => (q.members || []).includes(n));
function awaySet(g){ const out = new Set(lentNames(g)); for (const q of R_(g).rejoin || []) out.add(q.name);
  const T = R_(g).trip; if (T && T.party && !(T.phase === 'home' && (T.place || 'hall') === 'hall')) for (const n of [...T.party, ...(T.carry || [])]) out.add(n);      /* (staying away too: one leaving the Company's seat stays with it there till the newcomer arrives, never lent from it; the extra-seats check, 14 Dec) */
  for (const s of (g.squads && g.squads.list) || []) if (s.trip) for (const n of s.trip.party || s.members) out.add(n);
  return out; }

/* why a hero cannot go out on a run now (words), or null: who may go on the queue and set out */
export function finderWhy(g, n, you){
  const h = g.heroes[n]; if (!h) return 'no such hero';
  if (isOnFinderRun(g, n)) return 'already out on a run';
  if (h.graveUntil && h.graveUntil > (g.clock || 0)) return 'mending a grave wound';
  if (injured(g, h)) return 'mending';
  if (h.duty === 'guard') return 'on a guard post';
  if (h.saveFor && !you) return 'saved for the Company: only you can send them';      /* SAVE FOR THE COMPANY (CQ4c) */
  if (onSquad(g, n)) return 'in a squad';
  const C = companyOf(g);
  if (C.has(n)){ if (!you) return 'of the Company: only you can send them';
    if (threat(g)) return 'the hall is under threat';
    const at = companyStay(g); if (!at) return 'the Company is on the move: only while it stays somewhere';
    const T = R_(g).trip; if (at !== 'hall' && T && !(T.party || []).includes(n)) return 'not with the Company now';
    return null; }
  if (awaySet(g).has(n)) return 'away from the hall';
  return null; }
export const mayGo = (g, n, you) => !finderWhy(g, n, you);

/* the queue (A1) */
export const queued = g => (fixFinder(g) || {queue: []}).queue.map(e => e.name);
export const onQueue = (g, n) => queued(g).includes(n);
export const queuedByYou = (g, n) => !!((fixFinder(g) || {queue: []}).queue.find(e => e.name === n && e.you));
export function putOnFinder(g, n, you){ const F = fixFinder(g); if (!F || !g.heroes[n] || onQueue(g, n)) return false;
  if (finderMode(g) === 'off' && !you) return false;
  const why = finderWhy(g, n, you); if (why && why !== 'mending' && why !== 'already out on a run') return false;      // (a hero mending may wait on the queue for when they are fit)
  F.queue.push({name: n, you: !!you, at: g.clock || 0}); return true; }
export function takeOffFinder(g, n){ const F = fixFinder(g); if (!F) return false; const i = F.queue.findIndex(e => e.name === n); if (i < 0) return false; F.queue.splice(i, 1); return true; }

/* what a guild wants, in words, and whether a hero fills it */
export const WANT_WORD = {heal: 'someone who heals', front: 'someone to hold the front', ranged: 'a ranged hand', any: 'a hand'};
export const fillsWant = (cls, w) => w === 'heal' ? isHealer(cls) : w === 'front' ? isFront(cls) : w === 'ranged' ? isRanged(cls) : true;
function wantOf(q){ const cl = (q.heroes || []).map(h => h.cls); if (!cl.some(isHealer)) return 'heal'; if (!cl.some(isFront)) return 'front'; if (!cl.some(isRanged)) return 'ranged'; return 'any'; }
const fitsAsk = (g, n, A) => { const h = g.heroes[n]; return !!h && fillsWant(h.cls, A.want) && (h.lv || 1) >= A.lv; };
/* who may go for an ask: the queue first (those who fit), then, unless the switch is off, any retainer hero who fits
   (the old lending, folded in: D1); the Steward's pick first (the nearest level above the ask, then the best) */
export function picksFor(g, A){
  const Q = queued(g).filter(n => fitsAsk(g, n, A) && mayGo(g, n, queuedByYou(g, n)));
  const C = companyOf(g), rest = finderMode(g) === 'off' ? [] : Object.keys(g.heroes || {}).filter(n => !C.has(n) && !Q.includes(n) && fitsAsk(g, n, A) && mayGo(g, n, false));
  const by = (a, b) => ((g.heroes[a].lv || 1) - (g.heroes[b].lv || 1)) || (a < b ? -1 : 1);
  return Q.sort(by).concat(rest.sort(by)); }
/* the guild's own chances of fair dealing: a Rival guild or a raiding one may short the share */
export const mayShort = q => !!q && (standWord(q.stand || 0) === 'Rival' || q.style === 'raider');
const nemesis = q => !q || standWord(q.stand || 0) === 'Nemesis';

/* a site for a guild's run: as rivalsHour picks one for its party, for its level and rank */
function siteFor(g, q, r){ const R = R_(g), day = dayNo(g), lv = avgLv(q), ri = rankIndex(q.rank), top = lv + (q.style === 'glory' ? 2 : q.style === 'builder' ? -2 : 0);
  const c = SITES.filter(s => !s.gone && s.grade <= gradeTop(q.rank) && s.level <= top + 1 && (R.sites[s.id] || {}).state === 'charted' && !(s.dyn && s.until != null && day >= s.until)); if (!c.length) return null;
  return c.sort((a, b) => b.level - a.level)[Math.min(c.length - 1, r.int(0, 2))]; }
const gsOf = lv => powerAt(Math.max(1, Math.round(lv))) / 720;
/* how long a hero would be away for a run: there by the roads, the wait, inside, and back (hours, rounded) */
export function awayHours(g, n, A){ const from = companyOf(g).has(n) ? (companyStay(g) || 'hall') : 'hall', s = siteById(A.site); if (!s) return 0;
  const there = trek(g, from, A.site).h, q = rivalById(g, A.from), them = q ? routeLen(q, s) : there, ih = GRADES[s.grade].floors*.6;
  return Math.round(Math.max(there, them) + ih + there); }

/* ---------------------------------------------------------------- they ask for a hand (B1) */
/* a guild planning a trip posts an ask on the wall; with one of ours who fits, the request comes to you. Called from
   sim/rivals.js wallHour in place of the old request for a hero for a day. Returns true when an ask was posted */
export function postAsk(g, q, r, on){
  const F = fixFinder(g); if (!F || !q || q.trip || nemesis(q) || (q.heroes || []).length < 3) return false;
  const off = finderMode(g) === 'off';      // (switched off: the ask is still posted on the wall, but no request comes to you)
  const s = siteFor(g, q, r); if (!s) return false;
  const want = wantOf(q), lv = Math.max(1, Math.round(s.level - 2)), id = ++F.n, gs = gsOf(avgLv(q));
  const A = {id, from: q.id, guild: q.name, col: q.banner.cols[0], site: s.id, grade: s.grade, want, lv, fee: Math.round(FINDER.fee*gs), at: g.clock, until: g.clock + FINDER.until*HOUR, short: mayShort(q), young: (q.heroes || []).length < 4 || avgLv(q) < s.level - 1};
  F.asks.push(A); if (F.asks.length > FINDER.asksKeep) F.asks.splice(0, F.asks.length - FINDER.asksKeep);
  q.pfAsk = A.until;
  const cls = want === 'heal' ? 'healer' : want === 'front' ? 'front fighter' : want === 'ranged' ? 'ranged hand' : 'spare hand';
  const p = wallThread(g, q, 'pf_ask', {site: s.name, lv, cls, g: s.grade, town: 'Greywater'}, on); if (p){ p.pf = id; A.post = p.id; }
  const picks = picksFor(g, A);
  if (!off && !R_(g).request && picks.length && finderCap(g) > finderRuns(g).length) R_(g).request = requestOf(g, A, picks, 'ask');
  return true; }
function requestOf(g, A, picks, by){
  const n = picks[0], hrs = awayHours(g, n, A);
  const text = by === 'ask' ? `${A.guild} wants ${WANT_WORD[A.want]} of level ${A.lv} or better for a run at ${siteName(A.site)}. They pay {gold} gold and a share of the haul by heads.`
    : `${A.guild} will take ${n} on their run at ${siteName(A.site)}, a share of the haul by heads.`;
  return {from: A.from, name: A.guild, col: A.col, kind: 'finder', by, ask: A.id, until: g.clock + FINDER.until*HOUR, site: A.site, grade: A.grade, want: A.want, lv: A.lv, gold: by === 'ask' ? A.fee : 0,
    hero: n, picks: picks.slice(0, 6), hours: hrs, short: A.short, young: A.young, text: text.replace('{gold}', whole(by === 'ask' ? A.fee : 0))}; }
/* the player chooses who goes, from the request's picks */
export function pickHero(g, n){ const Q = R_(g).request; if (!Q || Q.kind !== 'finder' || !(Q.picks || []).includes(n)) return false; Q.hero = n; const A = askById(g, Q.ask); if (A) Q.hours = awayHours(g, n, A); return true; }
export const askById = (g, id) => ((fixFinder(g) || {asks: []}).asks).find(a => a.id === id) || null;
/* the Charter's answer when the timer runs out: a hero on the queue goes unless the Charter is Careful (or Push says yes
   to all work); one only offered from the retainer by the old rule of lending; never one of the Company */
export function charterFinder(g){ const Q = R_(g).request, C = g.charter || {}; if (!Q || Q.kind !== 'finder') return false;
  if (companyOf(g).has(Q.hero)) return false; if (finderMode(g) === 'you' && !queuedByYou(g, Q.hero)) return false;
  if (onQueue(g, Q.hero)) return C.temperament !== 'Careful' || C.care === 'Push';
  return C.care === 'Push' || C.temperament === 'Bold'; }

/* ---------------------------------------------------------------- the answer: the hero sets out */
/* yes or no to the open finder request (from sim/rivals.js answerRequest); returns a line for the feed */
export function answerFinder(g, Q, yes){
  const q = rivalById(g, Q.from), A = askById(g, Q.ask);
  if (q && q.pfAsk) q.pfAsk = 0;
  if (!yes){ if (q) touchFinder(g, q, FINDER.stand.turned, `The «G» turned down their ${Q.by === 'ask' ? 'ask for a hand' : 'answer to an offer'}.`); return `The guild said no to ${Q.name}'s run at ${siteName(Q.site)}.`; }
  const n = Q.hero; if (!n || !mayGo(g, n, companyOf(g).has(n) || queuedByYou(g, n))) return `${n || 'Nobody'} could not go with ${Q.name} after all.`;
  if (finderRuns(g).length >= finderCap(g)) return `The guild already has as many out on runs as its rank allows; ${Q.name} goes without us.`;
  if (!q || !q.alive || q.trip) return `${Q.name} set out without waiting; the run goes on without us.`;
  const L = startRun(g, n, q, Q.site, {fee: Q.gold, by: Q.by, ask: Q.ask}); if (!L) return `${n} could not set out for ${siteName(Q.site)}.`;
  if (A) A.taken = n;
  touchFinder(g, q, FINDER.stand.asked, `The «G» sent ${n} to run ${siteName(Q.site)} with them.`);
  return null; }
/* standing with a guild from the finder, capped per guild per season */
function touchFinder(g, q, d, text){ const F = fixFinder(g), season = Math.floor(dayNo(g)/28), S = F.stand[q.id] && F.stand[q.id][0] === season ? F.stand[q.id] : (F.stand[q.id] = [season, 0]);
  let v = d; if (d > 0){ v = Math.max(0, Math.min(d, FINDER.stand.cap - S[1])); S[1] += v; } if (v) touchRival(g, q, v, 'request', text); return v; }

/* a hero sets out for a run with guild q at site: out by the roads, the other guild's trip planned to hold the door until
   they get there (G1: within FINDER.hold hours of the party) */
export function startRun(g, n, q, siteId, o){
  o = o || {}; const L = fixLoans(g), s = siteById(siteId); if (!s) return null;
  const C = companyOf(g), comp = C.has(n), from = comp ? (companyStay(g) || 'hall') : 'hall';
  const {path, h} = trek(g, from, siteId), arrive = g.clock + h*HOUR;
  const them = routeLen(q, s); if (h - them > FINDER.hold + 30) return null;      // (far beyond what a party would wait for, even camped by the road)
  const id = (R_(g).loanN = (R_(g).loanN || 0) + 1), T = planHeldTrip(g, q, siteId, arrive, id); if (!T) return null;
  const seed = hashSeed('finder', id, q.id | 0, R_(g).seed | 0) >>> 0;
  const run = {id, name: n, kind: 'finder', by: o.by || 'ask', from: q.id, guild: q.name, col: q.banner.cols[0], site: siteId, home: from, comp, gold: o.fee | 0, phase: 'out', start: g.clock, end: arrive, path, seed, inAt: tripIn(T), outAt: tripOut(T), short: mayShort(q)};
  L.push(markOwn(run));      /* (own: 1 when the player sent them himself, sim/sentby.js) */
  if (comp){ const TT = R_(g).trip; if (TT){ TT.party = (TT.party || []).filter(x => x !== n); if (g.life && g.life.acts) delete g.life.acts[n];      /* (out of the party at the hall too, iq-m5-306: the Company resting at home kept them on its list) */
      if (from === 'hall') { /* (at the hall the party is chosen afresh as it sets out; nobody rides to it) */ } else {
      // a stand-in may help out (the user, 11 Nov): the fittest free hero at the hall for the seat sets out by the roads
      // to the Company and fills the seat until the member is back (sim/rejoin.js joins them to it where it stays)
      const s = pickStandIn(g, n); if (s){ TT.stand = Object.assign({}, TT.stand || {}, {[n]: s}); sendToCompany(g, s, 'hall'); run.stand = s; } } } }
  else if (comp){ const s = pickStandIn(g, n); if (s) run.stand = s; }      // (at the hall: the stand-in simply goes with the Company, sim/company.js companyParty)
  takeOffFinder(g, n);
  feed(g, `${n} sets out for ${siteName(siteId)} to run it with ${q.name} (${hoursW(h)} by the roads; back in about ${hoursW((run.outAt - g.clock)/HOUR + h)}).${comp ? canCarryOn(g) ? ' The Company carries on without them meanwhile.' : ' The Company waits for them where it stays.' : ''}`, {col: run.col});
  return run; }

/* ---------------------------------------------------------------- the run itself, settled as they go in */
/* the mixed party: our hero with their gear, and the other guild's best three with the kit of their calling; each floor's
   guardian by the summary model's odds (sim/away.js bossOdds), the other guild's knowledge of the place read as theirs */
export function settleRun(g, L){
  const q = rivalById(g, L.from), s = siteById(L.site), h = g.heroes[L.name]; if (!q || !s || !h) return null;
  const r = rng(L.seed), G = GRADES[s.grade], lvS = s.level;
  const ours = {name: L.name, cls: h.cls, lv: h.lv || 1, acumen: h.acumen || .65, traits: h.traits, gear: h.gear || {}, stress: h.stress || 0};
  const theirs = (q.heroes || []).slice().sort((a, b) => b.lv - a.lv).slice(0, 3).map((x, i) => ({name: `${q.name}#${i}`, cls: x.cls, lv: x.lv, acumen: .5 + .3*(q.know || 0), gear: starterKit(rng(hashSeed(L.seed, i)), x.cls, Math.min(x.lv, lvS))}));
  const party = [ours, ...theirs], know = {}; for (const p of party) for (const kit of Object.keys(MOVES)) for (const m of MOVES[kit]) know[p.name + '.' + m] = 3*Math.min(.9, (q.know || 0)*(p === ours ? .5 : 1));
  const floors = G.floors; let won = true, fl = 0, stepped = false;
  for (fl = 0; fl < floors; fl++){ const last = fl === floors - 1, kit = last ? 'warden' : fl ? 'sentinel' : 'gravecaller';
    const fight = last && G.deathmark && L.comp ? theirs : party; if (last && G.deathmark && L.comp) stepped = true;      // (a founder steps back at a Deathmark lair door: F1)
    const p = Math.min(.99, bossOdds(fight, lvS, know, kit, fl, s.grade, last, 1, floors)); if (r() >= p){ won = false; break; } }
  const heads = party.length, gs = gsOf(lvS), share = won ? FINDER.share.won : FINDER.share.lost*Math.max(.3, fl/floors);
  let gold = Math.round(FINDER.gold*floors*gs*(.8 + r()*.4)*share/heads*(stepped ? FINDER.door : 1));
  const short = L.short && r() < FINDER.short.odds; if (short) gold = Math.round(gold*FINDER.short.k);
  const fee = Math.round((L.gold || 0)*(won ? 1 : FINDER.feeLost));
  let over = (h.lv || 1) - lvS - 2, k = over > 0 ? Math.max(.1, 1 - .12*over) : 1;
  const xp = Math.round(xpNeed(Math.max(1, Math.round(lvS)))/perLevel(lvS)*(won ? FINDER.xp.won : FINDER.xp.lost)*floors/3*k);
  const rn = renownFor(s, {won, floors: won ? floors : fl, stats: {lts: won ? floors - 1 : fl}}, false)/heads*FINDER.renown;
  const grave = !won && G.deathmark && !L.comp && fl === floors - 1 && r() < FINDER.grave;
  const hurt = grave ? 0 : won ? (r() < FINDER.hurt.wonOdds ? FINDER.hurt.won[0] + r()*(FINDER.hurt.won[1] - FINDER.hurt.won[0]) : 0) : FINDER.hurt.lost[0] + r()*(FINDER.hurt.lost[1] - FINDER.hurt.lost[0]);
  let item = null; if (won && r() < FINDER.item){ const rar = capRarity(s.grade, r() < .2 ? 'epi' : r() < .6 ? 'rar' : 'unc'); item = makeItem(r, lvS, floors - 1, rar); }
  return {won, floors: fl + (won ? 0 : 1), of: floors, gold, fee, xp, renown: Math.round(rn*100)/100, short, grave, stepped, hurt: Math.round(hurt*10)/10, item, heads}; }

/* the hour of a finder run (from sim/loans.js loansHour): out, waiting at the mouth, in, and back */
export function runHour(g, L){
  const h = g.heroes[L.name], q = rivalById(g, L.from), T = q && q.trip && q.trip.finder === L.id ? q.trip : null;
  if (L.phase === 'out' && g.clock >= L.end){ L.phase = 'wait'; L.path = null;
    if (!T){ fallThrough(g, L, `${q ? q.name : L.guild} never came to ${siteName(L.site)}; ${L.name} turns back`); return; }
    feed(g, `${L.name} reaches ${siteName(L.site)}${g.clock < L.inAt ? ` and waits at the mouth for ${L.guild}` : `, where ${L.guild} is holding the door`}.`, {col: L.col}); }
  if (L.phase === 'wait' && g.clock >= L.inAt){
    if (!T || !q.alive){ fallThrough(g, L, `${L.guild} fell apart before the run; ${L.name} turns back from ${siteName(L.site)}`); return; }
    L.res = settleRun(g, L); if (!L.res){ fallThrough(g, L, `the run at ${siteName(L.site)} fell through`); return; }
    T.fwon = L.res.won; L.phase = 'job'; L.start = g.clock; L.jobEnd = L.outAt;
    L.beyond = (noteBeyond(g, Object.assign({kind: 'finder', seed: L.seed, party: snapParty(g, [L.name]).concat((q.heroes || []).slice().sort((a, b) => b.lv - a.lv).slice(0, 3).map((z, i) => ({name: z.name || `${q.name.split(' ').pop()} ${['blade', 'bow', 'hand'][i]}`, cls: z.cls || 'knight', lv: z.lv || (h.lv || 1)}))),
      lv: (siteById(L.site) || {level: h.lv}).level, grade: (siteById(L.site) || {grade: 2}).grade, won: L.res.won, rival: L.guild, sub: `${L.name} with ${L.guild}`, line: `${L.name} runs ${siteName(L.site)} with ${L.guild}.`, site: L.site}, L.own ? {own: 1} : {})) || {}).id || null;      /* (the run's own mark carried to its note, sim/sentby.js) */
    feed(g, `${L.name} goes into ${siteName(L.site)} with ${L.guild}.`, {col: L.col, beyond: L.beyond}); return; }      // (WATCH on its line, the owner 15 Dec)
  if (L.phase === 'job' && g.clock >= L.jobEnd){ const res = L.res;
    if (res.grave){ h.injuredUntil = g.clock + 6*DAY; h.graveUntil = h.injuredUntil; }
    else if (res.hurt > 0) h.injuredUntil = Math.max(h.injuredUntil || 0, g.clock + Math.min(DAY*.98, res.hurt*HOUR));
    const to = L.comp ? companyGoal(g) : 'hall', {path, h: hrs} = trek(g, L.site, to); Object.assign(L, {phase: 'back', to, start: g.clock, end: g.clock + hrs*HOUR, path});
    feed(g, res.won ? `${L.name} comes out of ${siteName(L.site)} with ${L.guild}, the run won${res.stepped ? ' (they stepped back at the lair door, as the guild\'s rule says)' : ''}.` : `${L.name} and ${L.guild} are beaten back at ${siteName(L.site)}${res.grave ? `; ${L.name} is carried out gravely wounded` : res.hurt ? `; ${L.name} is bruised` : ''}.`, {col: L.col, bad: !res.won});
    if (res.grave){ const i = fixLoans(g).indexOf(L); if (i >= 0) fixLoans(g).splice(i, 1); payOut(g, L, q); sendToMend(g, L.name, L.site); }
    return; }
  if (L.phase === 'back' && g.clock >= L.end){ const i = fixLoans(g).indexOf(L); if (i >= 0) fixLoans(g).splice(i, 1); if (L.off) feed(g, `${L.name} is ${L.comp ? 'back with the Company' : 'home again'}.`, {col: L.col}); else payOut(g, L, q); if (L.comp) backToCompany(g, L); }
}
function backToCompany(g, L){ const T = R_(g).trip, at = L.to || 'hall';
  if (T && T.phase === 'delve' && (T.site === at || (T.door && T.door === at)) && tryJoin(g, L.name)){ feed(g, `${L.name} goes into ${siteName(T.site)} after the Company and catches up with it, one more for the rest of the contract${(T.stand || {})[L.name] ? `; ${T.stand[L.name]} stays to the end and goes home after` : ''}.`, {good: true}); return; }
  if (T && T.phase === 'home' && (T.place || 'hall') === at && at !== 'hall'){ if (!(T.party || []).includes(L.name)) (T.party = T.party || []).push(L.name); feed(g, `${L.name} rejoins the Company at ${placeName(at)}.`, {good: true}); return; }
  if (at === 'hall' && (!T || (T.phase === 'home' && (T.place || 'hall') === 'hall'))) return;      // home with the Company at the hall
  const q = sendToCompany(g, L.name, at); if (q) q.run = true; }
function fallThrough(g, L, line){ const to = L.comp ? companyGoal(g) : 'hall', {path, h} = trek(g, L.site, to); L.res = {fell: true, won: false, gold: 0, fee: Math.round((L.gold || 0)*FINDER.fallFee), xp: 0, renown: 0};
  Object.assign(L, {phase: 'back', to, start: g.clock, end: g.clock + h*HOUR, path}); feed(g, line + '.', {col: L.col, bad: true}); }

/* what comes back, once home: gold, the fee, XP, a piece, standing, renown into the pool, the wall's words */
function payOut(g, L, q){ const res = L.res || {}, h = g.heroes[L.name], F = fixFinder(g), was = heroBefore(g, [L.name]), st0 = q ? q.stand || 0 : null;      /* (as they were, for the run's card: iq-m5-290) */
  const gold = (res.gold || 0) + (res.fee || 0); if (gold > 0) earn(g, gold, 'finder');
  if (res.xp && h) gainXp(h, L.name, res.xp, g);
  let piece = null; if (res.item){ const it = res.item; it.uid = 'i' + (g.nextItem++); it.at = Date.now(); if (wantedBy(g, it)){ g.stash.push(it); piece = it.name; clearStash(g); } }
  let rn = 0; if (res.renown > 0){ rn = Math.round(res.renown*poolK(g)*100)/100; g.realm.renown = (g.realm.renown || 0) + rn; notePool(g, rn); }
  if (q && !res.fell){ if (res.short) touchFinder(g, q, FINDER.stand.short, `${q.name} shorted the «G»'s share.`); else touchFinder(g, q, res.won ? FINDER.stand.won : FINDER.stand.lost, `${L.name} of the «G» ran ${siteName(L.site)} with them${res.won ? '' : ', and it went badly'}.`);
    const on = rivalsOf(g).filter(z => z.alive && z.banner); wallThread(g, q, res.short ? 'pf_short' : res.won ? 'pf_thanks' : 'pf_grumble', {site: siteName(L.site), name: L.name, cls: (h && h.cls) || 'hero', town: 'Greywater'}, on); }
  if (h){ h.finderRuns = (h.finderRuns || 0) + 1; if (res.won) h.finderWon = (h.finderWon || 0) + 1; }
  if (h && !res.fell){ const mates = [...new Set(((g.realm && g.realm.loans) || []).filter(o => o !== L && o.kind === 'finder' && o.from === L.from && o.site === L.site && o.name !== L.name).map(o => o.name)
    .concat((F.log || []).filter(e => e.guild === L.guild && e.site === L.site && e.name !== L.name && (g.clock || 0) - (e.at || 0) < 2*DAY).map(e => e.name)))];
    finderBonds(g, L.name, mates, !!res.won); }      // heroes of ours who went in with the same party (sim/bonds.js, iq-m5-332)
  noteBack(g, {names: [L.name], from: 'loan', guild: L.guild, won: !!res.won, since: L.start});      // (the reunion talk reads it, sim/talkbank.js)
  const where = L.comp ? 'back with the Company' : 'home';
  feed(g, res.fell ? `${L.name} is ${where} from a run that fell through: +${whole(res.fee || 0)} gold for the trouble.` : `${L.name} is ${where} from the run with ${L.guild}: +${whole(gold)} gold${res.short ? ' (they shorted the share)' : ''}${piece ? `, and ${piece} for the stash` : ''}.`, {col: L.col, good: !!res.won});
  { const s0 = siteById(L.site); tagFeed([g.realm.feed[g.realm.feed.length - 1]], noteFinderRun(g, L, {before: was, gold, renown: rn, piece, siteName: siteName(L.site), grade: s0 ? s0.grade : null, stand: q ? {from: st0, to: q.stand || 0} : null})); }
  F.log.push({id: L.id, name: L.name, guild: L.guild, site: L.site, won: !!res.won, fell: !!res.fell, gold, xp: res.xp || 0, renown: rn, piece, short: !!res.short, at: g.clock}); if (F.log.length > FINDER.keep) F.log.splice(0, F.log.length - FINDER.keep); }

/* ---------------------------------------------------------------- stand-ins (the user's refinement of 11 Nov) */
/* "stand-in can help out. but will leave when the main hero is returning": the fittest free hero at the hall for the
   member's seat (a healer for a healer, someone who tanks for a tank, else the same calling, else the best), never one
   of the Company, a squad, a guard post or anyone away */
export function pickStandIn(g, n){ const h0 = g.heroes[n]; if (!h0 || FINDER_HOOKS.noStand) return null; const C = companyOf(g), away = awaySet(g), T = R_(g).trip, held = new Set(Object.values((T && T.stand) || {}));      // (noStand: the policing reads the rule without stand-ins)
  const pool = Object.entries(g.heroes).filter(([m, h]) => !C.has(m) && m !== n && !away.has(m) && !held.has(m) && !onSquad(g, m) && h.duty !== 'guard' && !injured(g, h) && !onQueue(g, m) && !isOnFinderRun(g, m));
  const seat = c => (isHealer(h0.cls) && isHealer(c) ? 4 : 0) + (isTank(h0.cls) && isTank(c) ? 4 : 0) + (c === h0.cls ? 2 : 0) + (isFront(h0.cls) && isFront(c) ? 1 : 0);
  pool.sort((a, b) => seat(b[1].cls) - seat(a[1].cls) || (b[1].lv || 1) - (a[1].lv || 1) || (a[0] < b[0] ? -1 : 1));
  return pool.length ? pool[0][0] : null; }
/* a member out on a run with nobody in their seat */
export const unfilled = (g, stand) => companyOutOnRun(g).filter(L => !Object.prototype.hasOwnProperty.call(stand || {}, L.name)).map(L => L.name);
/* never a suicide mission (the user: "if no stand-in available, they should only agree to enter a dungeon or otherwise if
   it isnt a suicide mission"): the Steward's read of a short Company's odds at every floor's guardian (sim/away.js bossOdds,
   as at the lair door), against the Charter's bar; well under it (FINDER.suicide of the bar), the contract is not taken */
export function longOdds(g, site, names, bark = FINDER.suicide){ const s = typeof site === 'string' ? siteById(site) : site; if (!s) return false; const G = GRADES[s.grade]; if (!G) return false;
  const party = names.filter(n => g.heroes[n]).map(n => { const h = g.heroes[n]; return {name: n, cls: h.cls, lv: h.lv || 1, acumen: h.acumen || .65, traits: h.traits, gear: h.gear || {}, stress: h.stress || 0}; });
  if (party.length === 3) party.three = true;
  let p = 1; for (let fl = 0; fl < G.floors; fl++){ const last = fl === G.floors - 1; p *= Math.min(.99, bossOdds(party, s.level, g.know || {}, last ? 'warden' : fl ? 'sentinel' : 'gravecaller', fl, s.grade, last, s.wits ? HIGH.read : 1, G.floors)); }
  const bar = (DOOR_BAR[(g.charter || {}).temperament] || DOOR_BAR.Steady)*bark;
  return p < bar ? {p, bar} : false; }

/* ---------------------------------------------------------------- the Company carries on (F1, amended) */
/* while one or more of the Company are out on a finder run, the rest carry on with at least three of them and someone
   who heals and someone who tanks (sim/classes.js isHealer, isTank: a paladin fills both); names: those with it now */
export function canCarryOn(g, names){ const C = companyOf(g), out = new Set(finderOut(g)), T = R_(g).trip, ST = (T && T.stand) || {};
  const left = (names || [...C].filter(n => !out.has(n) && g.heroes[n] && !injured(g, g.heroes[n])).concat([...out].map(n => ST[n]).filter(s => s && g.heroes[s] && !injured(g, g.heroes[s])))).filter(n => g.heroes[n]).map(n => g.heroes[n].cls);
  return left.length >= 3 && left.some(isHealer) && left.some(isTank); }
export const companyOutOnRun = g => { const C = companyOf(g); return finderRuns(g).filter(L => C.has(L.name)); };
/* the Company's card and the HEROES list: who is out, with whom, when back */
export function runLine(g, L){ const hrs = Math.max(1, Math.round(((L.phase === 'back' ? L.end : L.phase === 'job' ? L.jobEnd : L.outAt) - g.clock)/HOUR));
  const back = Math.max(1, Math.round((L.outAt + (L.end - L.start) - g.clock)/HOUR));      // (out there, wait, inside, and the same road back)
  const T = R_(g).trip, st = L.comp && T && (T.stand || {})[L.name], sIn = st ? `; ${st} stands in for them until they are back` : '';      // (who is standing in for whom, and until when: the user, 11 Nov)
  if (L.phase === 'out') return `${L.name} is on the way to ${siteName(L.site)} to run it with ${L.guild} (back in about ${back} h)${sIn}`;
  if (L.phase === 'wait') return `${L.name} waits at ${siteName(L.site)} for ${L.guild} (back in about ${back} h)${sIn}`;
  if (L.phase === 'job') return `${L.name} is inside ${siteName(L.site)} with ${L.guild} (about ${hrs} h left)${sIn}`;
  return `${L.name} is on the way back from ${L.guild}'s run at ${siteName(L.site)} (${hrs} h)${st ? `; ${st} hands back the seat when they arrive` : ''}`; }
export function waitLineFinder(g){ const out = companyOutOnRun(g); if (!out.length) return null;
  return out.map(L => runLine(g, L)).join('; '); }

/* ---------------------------------------------------------------- our offers, the Steward's queue, the hour */
export function finderHour(g){
  const F = fixFinder(g), R = R_(g); if (!F || !R.rivals) return;
  const H = Math.floor((g.clock || 0)/HOUR), r = rng(hashSeed('finder', H, R.seed | 0));
  F.asks = F.asks.filter(a => g.clock < a.until + 2*DAY);
  for (const q of rivalsOf(g)) if (q.pfAsk && g.clock >= q.pfAsk) q.pfAsk = 0;
  if (R.request && R.request.kind === 'finder' && R.request.hero && !mayGo(g, R.request.hero, companyOf(g).has(R.request.hero) || queuedByYou(g, R.request.hero))){      // the chosen hero is no longer free: the next who fits, or the request lapses
    const A = askById(g, R.request.ask), p = A ? picksFor(g, A) : []; if (p.length){ R.request.picks = p.slice(0, 6); R.request.hero = p[0]; } else { const q = rivalById(g, R.request.from); if (q) q.pfAsk = 0; R.request = null; } }
  // the Steward's queue (A1): once a day, retainer heroes only, more under Bold
  if (finderMode(g) === 'steward' && H % 24 === 7 && F.day !== dayNo(g)){ F.day = dayNo(g); stewardQueue(g); }
  F.queue = F.queue.filter(e => e.you || (finderMode(g) === 'steward' && !companyOf(g).has(e.name) && !onSquad(g, e.name) && (g.heroes[e.name] || {}).duty !== 'guard'));
  if (finderMode(g) === 'off') return;
  // an offer answered: a guild whose next trip fits the hero takes them on
  const O = F.offer;
  if (O && g.clock >= O.answerAt){ F.offer = null; const q = rivalById(g, O.from);
    if (q && q.alive && !q.trip && !nemesis(q) && !R.request && onQueue(g, O.name) && mayGo(g, O.name, queuedByYou(g, O.name)) && finderCap(g) > finderRuns(g).length){
      const id = ++F.n, A = {id, from: q.id, guild: q.name, col: q.banner.cols[0], site: O.site, grade: (siteById(O.site) || {grade: 1}).grade, want: 'any', lv: 1, fee: 0, at: g.clock, until: g.clock + FINDER.until*HOUR, short: mayShort(q), young: (q.heroes || []).length < 4, offer: true};
      F.asks.push(A); if (F.asks.length > FINDER.asksKeep) F.asks.splice(0, F.asks.length - FINDER.asksKeep);
      q.pfAsk = A.until; const p = wallPost(g, q, 'pf_take', {site: siteName(O.site), name: O.name}, r, O.post || undefined); if (p){ p.pf = id; A.post = p.id; }
      R.request = requestOf(g, A, [O.name], 'offer'); } }
  // we offer one: a hero on the queue, posted under the guild's own name now and then
  if (!F.offer && !R.request && finderCap(g) > finderRuns(g).length && r() < .25){
    const free = queued(g).filter(n => mayGo(g, n, queuedByYou(g, n)) && (g.clock - (F.last[n] || -1e9))/HOUR >= FINDER.offerEvery); if (!free.length) return;
    const n = free[r.int(0, free.length - 1)], h = g.heroes[n]; F.last[n] = g.clock;
    const fits = rivalsOf(g).filter(q => q.alive && !q.trip && !nemesis(q) && (q.heroes || []).length >= 3 && Math.abs(avgLv(q) - (h.lv || 1)) <= 8);
    const us = {id: 0, name: '«G»', style: 'us', banner: {cols: [guildColOf(g)]}}, p = wallPost(g, us, 'pf_offer', {cls: className(h.cls).toLowerCase(), lv: h.lv || 1, name: n}, r); if (p){ p.pf = 'offer'; p.us = 1; }
    if (fits.length && r() < FINDER.answerOdds){ const q = fits[r.int(0, fits.length - 1)], s = siteFor(g, q, r); if (s){ F.offer = {name: n, from: q.id, site: s.id, answerAt: g.clock + (FINDER.answer[0] + r()*(FINDER.answer[1] - FINDER.answer[0]))*HOUR, post: p ? p.id : null}; q.pfAsk = F.offer.answerAt + FINDER.until*HOUR; } } }      // (the guild that will answer waits for it before it sets out)
}
function stewardQueue(g){ const F = fixFinder(g), want = FINDER.steward[(g.charter || {}).temperament] || FINDER.steward.Steady, C = companyOf(g);
  const have = F.queue.filter(e => !e.you).length; if (have >= want) return;
  const free = Object.keys(g.heroes || {}).filter(n => !C.has(n) && !onQueue(g, n) && mayGo(g, n, false)).sort((a, b) => (g.heroes[b].lv || 1) - (g.heroes[a].lv || 1) || (a < b ? -1 : 1));
  for (const n of free.slice(0, want - have)) F.queue.push({name: n, you: false, at: g.clock || 0}); }

/* the HEROES › FINDER sheet's lists */
export function finderView(g){ const F = fixFinder(g) || {queue: [], asks: [], log: []};
  return {queue: F.queue.map(e => ({name: e.name, you: e.you, why: finderWhy(g, e.name, e.you)})), asks: F.asks.filter(a => g.clock < a.until && !a.taken), out: finderRuns(g).map(L => ({name: L.name, guild: L.guild, site: L.site, line: runLine(g, L), comp: L.comp})), log: F.log.slice().reverse(), cap: finderCap(g), mode: finderMode(g)}; }

/* the continuity engine's eyes: a run's hero in one place, the Company's rule kept */
export function finderFaults(g){ const out = [], C = companyOf(g), T = R_(g).trip;
  const runs = finderRuns(g); if (runs.length > finderCap(g)) out.push(`${runs.length} out on finder runs past the rank's ${finderCap(g)}`);
  for (const L of runs){ const q = rivalById(g, L.from);
    if (T && (T.party || []).includes(L.name)) out.push(`${L.name} is out on a finder run and with the Company`);
    if (((g.squads && g.squads.list) || []).some(s => s.trip && (s.trip.party || s.members).includes(L.name))) out.push(`${L.name} is out on a finder run and with a squad`);
    if (q && nemesis(q) && L.start === g.clock) out.push(`a run with ${q.name}, who count the guild Nemesis`);
    if (L.comp && L.res && L.res.grave) out.push(`${L.name} of the Company gravely wounded on a finder run`); }
  for (const e of (fixFinder(g) || {queue: []}).queue) if (C.has(e.name) && !e.you) out.push(`${e.name} of the Company on the finder by the Steward`);
  return out; }

export const FINDER_TIPS = {
  finder: {title: 'The Party Finder', what: 'A queue of the guild\'s free heroes for other guilds\' dungeon runs. Guilds ask on the wall for a hand, and our queue offers heroes there too.', forWhat: 'A hero who goes walks there by the roads, runs the dungeon with the other guild\'s party and comes home with a share of the haul, XP, the guild\'s goodwill and a little renown through the squads\' pool.',
    how: 'HEROES, then FINDER: put a hero on the queue, or leave it to the Steward by the Charter\'s PARTY FINDER switch. When a guild asks, a request comes to you: choose who goes, then ACCEPT or DECLINE. Away, the Charter answers.', page: 'finder'},
  finderQueue: {title: 'On the finder', what: 'This hero is on the Party Finder\'s queue: free for another guild\'s run. They stay at the hall on the retainer until a run takes them.', forWhat: 'Guilds see them offered on the wall, and their asks for a hand come to you when one of ours fits.',
    how: 'PUT ON THE FINDER or TAKE OFF THE FINDER on the hero\'s page or the FINDER tab of HEROES. The Steward only puts heroes outside the Company and the squads on it; the Company\'s own go only by your hand.', page: 'finder'},
  finderRun: {title: 'Out on a run', what: 'Out with another guild on their run: there by the roads, in with their party, and back.', forWhat: 'What they earn comes when they are back: a share of the haul by heads, a fee if the guild asked, XP, standing and renown through the squads\' pool. A knock heals within a day; a lost Deathmark battle can leave a grave wound.',
    how: 'Follow them on the realm map there and back; the feed tells how the run went. One of the Company comes back to the Company wherever it is by then.', page: 'finder'},
  finderCompany: {title: 'The Company carries on', what: 'While one of the Company is out on a run, the rest carry on with their own journey and contracts if at least three remain with someone who heals and someone who holds the line as a tank; no stand-in is taken for the one away.', forWhat: 'Otherwise the Company waits where it stays until they are back. When the run is done they travel back and rejoin it wherever it is.',
    how: 'Send one of the Company from their page or the FINDER tab while the Company is staying somewhere and the hall is not threatened. They never go into a Deathmark battle: they step back at the lair door.', page: 'finder'},
  finderMode: {title: 'Party Finder', what: 'Who puts heroes on the Party Finder\'s queue: OFF (no asks come to you), YOUR CHOICE ONLY (only those you put on it), or THE STEWARD\'S (he keeps one to three heroes outside the Company and the squads on it, more if Bold).', forWhat: 'The Company\'s own only ever go by your hand.',
    how: 'Change it on the Charter.', page: 'finder'},
  finderCap: {title: 'Runs at once', what: 'How many of the guild may be out on finder runs at once: one at ranks F and E, two at D and C, three from B.', forWhat: 'It keeps the finder a side road beside the Company and the squads.', how: 'Rise in rank for more.', page: 'finder'}};
