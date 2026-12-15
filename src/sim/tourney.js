/* The Guild Tourney (iq-m5-344, design 10A, signed off by the user 28 Nov, all as recommended: "the Guild Tourney in
   Highmoor's tiltyard once a season: guilds enter a party of four, bracket bouts fought on the combat engine (nobody hurt
   for long), a trophy, a banner for the hall and standing; you pick the four or the Steward does").
   - Once a season, on the 15th of its middle month (Seedtide, Haysel, Mistmoon, Deepwinter), in the King's tiltyard at
     Highmoor, from rank D. The heralds cry it a week before (TOURNEY.herald): the field is eight guilds, the realm's
     greatest by renown that have four to send, and the «G» when it enters.
   - The guild's four: yours (THE GUILD TOURNEY sheet, CHOOSE THE FOUR), else the Steward's, the best four at the hall who
     are free (never the Company, which keeps to its journey; never a guard on post, a squad's, the wounded). Yours are
     queued by name, free or not (iq-m5-404): a pick away when the four ride follows when free if the road still gets them
     there before the bouts, and takes the place back; your reserves, then the Steward's best free, stand in. The entry
     band: every rider on both sides within TOURNEY.band levels of the lists' level, set by the «G»'s four when it is cried. Three days
     before (TOURNEY.ride) they ride to Highmoor by the roads (a journey of the loans' kind 'tourney', sim/loans.js: away
     from the hall the whole time, seen on the realm map), wait there, fight, and ride home. THE GUILD TOURNEY sheet's
     switch says who picks: THE STEWARD'S, MINE or STAY OUT.
   - The bracket: eight seeded by strength (their four's power; last season's champion, T.holder, seeded first to defend
     the title), three rounds on the day. A bout of the «G» is fought on the combat engine (sim/run.js resolveScene, the
     scene 'tourney' on the tiltyard's map): four against four, each of the other guild's four a whole hero (their own
     kit, path, skills and passives, raiderHero), never scaled to ours (iq-m5-403). Both sides fight by the same rules,
     tactics and fight plan included: gear, skills, levels and the plan decide it, no dice and no flat bonus (the user,
     12 Dec: "it's not about odds right it's about equipment and skills etc"). The beaten go down to a knee and yield;
     at the judges' time (BOUT.judge) the side with more of its health left takes it. Nobody killed, nobody wounded
     after: bruises and a little mood. Bouts between other guilds go to the stronger four.
   - What it brings (why send heroes at all, iq-m5-403): the King's purse for each bout won (TOURNEY.purse, coin by the
     level of the four, ledger 'tourney') and the champion's purse on top; the regard of Highmoor and a little of the
     beaten guild's respect; the champion's cup for the trophy hall (look 'tourney'), a banner for the hall and the title
     to defend next season; and each hero's own record (h.tourney: bouts, won, cups), with a name in the lists ('the
     Lance') for a hero who wins often; and renown for what the «G» wins (the owner, 15 Dec: "tourney wins give guild
     renown"): the cup, the archery and the melee each count, TOURNEY.renown.base + .win a win as the old Games gave,
     within the season's renown cap (sim/treasury.js treRenown). What it costs: the four are away from the hall for the
     week of the ride, and a lost bout is a little mood. Never XP (the user's cap), never a hero lost. Deterministic:
     everything from the save and its seeds.
   - After the joust, the archery and the melee (sim/tourneyevents.js): real fights on the combat engine for every guild,
     ours kept to watch with the bouts.
   - Nothing seen tells a result before its bout has played (the owner, 15 Dec): the day is settled at its hour, but each
     result carries when it is told, and every view reads it through sim/tourneyseen.js, so the sheet, the trophy hall,
     the banners, the titles, the heroes' records and the feed show a bout as still to come until it has been fought
     before the crowd.
   - The oval arena (iq-m5-404; the user, 12 Dec, on the plan: "yes, go ahead"; "the oval arena should be large enough so
     we feel the depth. and perhaps have crowds and stuff overlooking"): the bouts are fought on the sand of Highmoor's
     great oval arena (sim/arenamap.js, the scene map 'oval'), under stone tiers and balconies of crowd, with gates at each
     end. Before the final, the beast round: each guild still in faces the same great beast (beastOf, its strength fixed
     by the lists' level), ours on the combat engine, the others by the same reckoning (beastBout); driven back, it pays a
     bout's purse and the four ride into the final fresh, else they start it bruised (no less than TOURNEY.beast.floor of
     their health), the same on both sides. Nobody killed. After the final, the joust when the guild has signed up
     (T.joust): one rider a guild, one on one in the King's tiltyard (the scene 'joust', the map 'lists').
   State g.realm.tourney = {mode: 'steward' | 'you' | 'never', pick: [names], cur: {season, day, at, field, ours, rounds,
   done, champ, beast, joust} | null, log: [...], won, banners: [...], joust: bool, jouster: name | null}. */
import { rng, hashSeed } from './rng.js';
import { DAY, HOUR, dayNo, powerAt, rankIndex, gradeOfLevel } from './realm.js';
import { resolveScene, raiderHero, heroFight } from './run.js';
import { earn } from './ledger.js';
import { noteDeed } from './epithets.js';
import { stepOf } from './places.js';
import { SCENES } from './scene.js';
import { partyOf, charterOf } from './placescenes.js';
import { lendable } from './loans.js';
import { trek } from './rejoin.js';
import { touchRival } from './rivals.js';
import { addRegard } from './places.js';
import { fixVault } from './vault.js';
import { noteBack } from './backs.js';
import { dateOf, MONTHS } from './calendar.js';
import { injured } from './hall.js';
import { tourneyEvents } from './tourneyevents.js';      // the archery and the melee, the old Games (the menu merges, 15 Dec)
import { treRenown } from './treasury.js';      // what the «G» wins brings renown (15 Dec)
import { curSeen, logSeen, bannersSeen, holderSeen, wonSeen, knownAt } from './tourneyseen.js';      // nothing seen tells a result before its bout has played (15 Dec)

export const TOURNEY = {rank: 'D', season: 84, herald: 35, ride: 39, day: 42, hour: 14, field: 8, four: 4, place: 'highmoor',
  regard: {win: 4, champ: 12}, stand: {beat: 2, champ: 4}, mood: {won: .05, lost: -.03, champ: .12}, keep: 8,
  purse: {bout: 2400, champ: 3},                 // (iq-m5-403) the King's purse: a bout won pays bout x the level's power/720 (about 550 at 30, a quarter of a Grade III contract); the champion's purse champ bouts more
  gap: 40, showFor: 1800, keepBouts: 16,
  band: 5, reserves: 2,
  beast: {kill: 40, last: 36, rate: 1.6, floor: .4, purse: 1, drive: .8, judge: 100},      // (iq-m5-404) the beast round: how long the lists' reference four takes to drive the beast back (kill s) and it to knock them down (last s); its blow every rate s; a four beaten by it starts the final with each hero at no less than floor of their health; beating it pays purse bouts' worth
  joust: {purse: .5, champ: 2},
  renown: {base: 8, win: 8}};      // (15 Dec) what the «G» wins at a tourney brings renown as the old Games did: base + win for each of the cup, the archery and the melee won, within the season's cap (sim/treasury.js treRenown)      // (iq-m5-404) the joust: each pass won pays purse of a bout's purse, its champion champ bouts' worth      // (iq-m5-404) every rider within band levels of the lists' level; up to reserves picked to stand in                       // (iq-m5-349) game seconds between our bouts shown in the tiltyard; how long a played bout is kept to watch
export const TOURNEY_MODES = ['steward', 'you', 'never'];
export const TOURNEY_WORD = {steward: 'THE STEWARD\'S', you: 'MINE', never: 'STAY OUT'};
export const ROUND_WORD = ['the first round', 'the half-final', 'the final'];
const SEASON_WORD = {spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter'};

const R_ = g => g && g.realm;
const rivals = g => ((R_(g).rivals || {}).list || []);
const rivalById = (g, id) => rivals(g).find(z => z.id === id) || null;
const feed = (g, text, o) => { text = text.charAt(0).toUpperCase() + text.slice(1); const F = g.realm.feed;      /* (a line opening on 'the Summer's Tourney' starts with its capital, iq-m5-349) */ F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
export const seasonDay = day => ((Math.floor(day) - 1) % TOURNEY.season + TOURNEY.season) % TOURNEY.season;
export const seasonNo = day => Math.floor((Math.floor(day) - 1)/TOURNEY.season);
export const tourneyOpen = g => !!R_(g) && rankIndex(R_(g).rank || 'F') >= rankIndex(TOURNEY.rank);
export function fixTourney(g){ const R = R_(g); if (!R) return null; const T = R.tourney || (R.tourney = {});
  if (!TOURNEY_MODES.includes(T.mode)) T.mode = 'steward'; if (!Array.isArray(T.pick)) T.pick = []; if (!Array.isArray(T.reserve)) T.reserve = []; if (!Array.isArray(T.log)) T.log = []; if (!Array.isArray(T.banners)) T.banners = [];
  if (T.cur === undefined) T.cur = null; if (!(T.won >= 0)) T.won = 0; if (typeof T.joust !== 'boolean') T.joust = false; if (T.jouster !== null && typeof T.jouster !== 'string') T.jouster = null; return T; }
export const tourneyName = day => `the ${SEASON_WORD[dateOf(day).season] || 'Season'}'s Tourney`;
/* the day of this season's tourney (or next season's when this one is past) */
export function nextTourneyDay(g){ const d = dayNo(g), sd = seasonDay(d); return sd <= TOURNEY.day ? d - sd + TOURNEY.day : d - sd + TOURNEY.season + TOURNEY.day; }
/* fair bouts (iq-m5-403, the user: outcomes "about equipment and skills etc", the same rules both sides, no dice and no
   flat bonus): another guild's four are whole heroes, their kit rolled once a season from the game's own loot at the grade
   their guild's rank reaches, their path, skills and passives the Steward's way (sim/run.js raiderHero); ours are ours */
export function boutHeroes(g, C, e){ if (e.us) return e.four.map(h => g.heroes[h.name] ? Object.assign({}, g.heroes[h.name], {name: h.name}) : h);
  return e.four.map((h, i) => { const X = raiderHero({name: h.name, cls: h.cls, lv: h.lv, rank: e.rank || null}, rng(hashSeed('tourneyhero', g.realm.seed, C.season, e.id, i))).hero;
    return {name: h.name, cls: h.cls, lv: h.lv || 1, gear: X.gear, sub: X.sub}; }); }
/* a four's worth in a fight, by the fight's own numbers (heroFight: what their gear, path, passives and level do): what they
   deal and mend a second, times what it takes to bring them all down. Seeds the bracket and settles the bouts we do not fight */
export function fourRating(H){ let out = 0, tough = 0; for (const h of H){ const F = heroFight(h); out += F.dps + .7*F.hps; tough += F.tough; } return Math.sqrt(Math.max(0, out*tough)); }
/* another guild's four: its best by level */
export const inBand = (lv, L) => L == null || Math.abs((lv || 1) - L) <= TOURNEY.band;
export function fourOf(q, L, near){ return (near ? (q.heroes || []).slice().sort((a, b) => Math.abs((a.lv || 1) - L) - Math.abs((b.lv || 1) - L) || (b.lv || 1) - (a.lv || 1))      /* (near: a guild called to fill the field sends its four nearest the lists' level, iq-m5-404) */
    : (q.heroes || []).filter(h => inBand(h.lv, L)).sort((a, b) => (b.lv || 1) - (a.lv || 1))).slice(0, TOURNEY.four)
  .map((h, i) => ({name: h.name || `${['A captain', 'A blade', 'An archer', 'A sister'][i]} of ${q.name.replace(/^The /, '')}`, cls: h.cls || 'knight', lv: h.lv || 1})); }
/* who may ride for the guild: free at the hall (sim/loans.js lendable: never the Company, a guard, a squad's, the wounded) */
export const freeFour = g => lendable(g, true);      /* (the Games are no lending: a hero saved for the Company still rides) */
/* the guild's four by the switch: yours where they are free, filled by the Steward; or null with why */
/* (iq-m5-404, the user: "queue my heroes of choice, not only if they are idling in the hall") your four are picked by name,
   free or not: those free at the hall when the four ride go at once; a pick who is away then (on a run, on the road, mending)
   is queued and follows when free, if there is still time to reach Highmoor before the bouts (follow, hourly), and takes the
   place back from whoever stood in. Stand-ins: your reserves first (TOURNEY.reserves), then the Steward's best free. Every
   rider within TOURNEY.band levels of the lists' level. Returns {names, mine, queued} or {why, queued} */
export function ourFour(g, L){ const T = fixTourney(g); if (T.mode === 'never') return {why: 'the guild stays out this season (your choice on THE GUILD TOURNEY)', queued: []};
  if (L === undefined) L = bandOf(g);
  const ok = n => g.heroes[n] && inBand(g.heroes[n].lv, L), free = freeFour(g).filter(ok), you = T.mode === 'you';
  const picks = you ? T.pick.filter(n => g.heroes[n]) : [], res = you ? T.reserve.filter(n => g.heroes[n]) : [];
  const mine = picks.filter(n => free.includes(n)), stand = res.filter(n => free.includes(n) && !mine.includes(n));
  const names = mine.concat(stand, free.filter(n => !mine.includes(n) && !stand.includes(n))).slice(0, TOURNEY.four), queued = picks.filter(n => ok(n) && !free.includes(n));
  if (names.length < TOURNEY.four) return {why: `only ${names.length} of the guild's heroes at home are free to ride${L != null ? ` at levels ${L - TOURNEY.band} to ${L + TOURNEY.band}, the lists' band` : ''} (the Company keeps to its journey)`, queued};
  return {names, mine: mine.length, queued}; }
/* the lists' level (iq-m5-404, the entry band): the heralds match the field to the «G»'s four, the middle of their levels
   (your picks first, away or not), and every rider on both sides is within TOURNEY.band levels of it; fixed when it is cried
   (C.lv). Null when the «G» sends nobody: the field's own best four then */
export function listsLevel(g){ const T = fixTourney(g), O = ourFour(g, null), want = (T.mode === 'you' ? T.pick.filter(n => g.heroes[n]) : []).concat(O.names || []).filter((n, i, a) => a.indexOf(n) === i).slice(0, TOURNEY.four);
  if (want.length < TOURNEY.four) return null; const v = want.map(n => g.heroes[n].lv || 1).sort((a, b) => a - b); return Math.round((v[1] + v[2])/2); }
export function bandOf(g){ const C = tCurOf(g); if (C && !C.done && C.season === seasonNo(dayNo(g)) && C.lv !== undefined) return C.lv; return listsLevel(g); }
/* where one of your picks stands (THE GUILD TOURNEY's cards): AT THE HALL, AWAY (with why), RIDING, AT HIGHMOOR, FOLLOWS, STANDS
   BY, OUT OF THE LISTS */
export function pickState(g, n){ const H = g.heroes[n]; if (!H) return 'GONE'; const C = tCurOf(g), L = bandOf(g), loan = (g.realm.loans || []).find(q => q.kind === 'tourney' && q.name === n);
  if (loan) return loan.phase === 'out' ? 'RIDING' : loan.phase === 'wait' ? 'AT HIGHMOOR' : 'HOME BOUND';
  if (C && C.ours && C.ours.out && !C.done && (C.ours.queue || []).includes(n)) return 'FOLLOWS';
  if (!inBand(H.lv, L)) return 'OUT OF THE LISTS';
  if (freeFour(g).includes(n)) return 'AT THE HALL';
  if (((g.company || {}).members || []).includes(n)) return 'ON THE JOURNEY';
  if (injured(g, H)) return 'MENDING'; if (H.duty === 'guard') return 'ON GUARD'; return 'AWAY'; }
/* one hero's place in the tourney queue, for their own page (iq-m5-404): null when they are not in it */
const PLACE_WORDS = {'AT HIGHMOOR': 'at Highmoor', 'RIDING': 'on the road to Highmoor', 'HOME BOUND': 'on the way home', 'FOLLOWS': 'away now, and follows when free if there is time', 'AT THE HALL': 'free at the hall',
  'ON THE JOURNEY': 'with the Company, and follows if back in time', 'MENDING': 'mending, and follows when well if there is time', 'ON GUARD': 'on guard, and follows when free if there is time', 'AWAY': 'away, and follows when back if there is time', 'OUT OF THE LISTS': 'outside the lists\' levels, so cannot ride this season'};
export function queuePlace(g, n){ const T = R_(g) && R_(g).tourney; if (!T || !g.heroes[n]) return null; const Q = queueOf(g, fixTourney(g), ourFour(g)).find(q => q.name === n); if (!Q) return null;
  const st = PLACE_WORDS[Q.st] || Q.st.toLowerCase(), k = T.pick.indexOf(n), r = T.reserve.indexOf(n);
  const role = Q.role === 'four' ? (k >= 0 ? `pick ${k + 1} of your four` : 'one of the Steward\'s four') : Q.role === 'stand' ? 'standing in for a pick' : Q.role === 'follow' ? `pick ${k + 1} of your four` : `reserve ${r + 1}`;
  return {role: Q.role, st: Q.st, line: `In the Guild Tourney queue: ${role}, ${st}.`}; }
export function setTourneyMode(g, m){ if (TOURNEY_MODES.includes(m)) fixTourney(g).mode = m; }
/* choose the four (THE GUILD TOURNEY sheet): a name in or out; four at most */
export function togglePick(g, n){ const T = fixTourney(g), H = g.heroes[n]; if (!H) return 'No such hero.';
  const i = T.pick.indexOf(n), j = T.reserve.indexOf(n);
  if (i >= 0){ T.pick.splice(i, 1); if (T.reserve.length < TOURNEY.reserves) T.reserve.push(n); return null; }      /* (a tap moves one of the four to the reserves, a reserve out: iq-m5-404) */
  if (j >= 0){ T.reserve.splice(j, 1); return null; }
  const C = tCurOf(g); if (C && !C.done && C.lv != null && !inBand(H.lv, C.lv)) return `${n.split(' ')[0]} (level ${H.lv || 1}) is outside this season's lists: levels ${C.lv - TOURNEY.band} to ${C.lv + TOURNEY.band}.`;
  if (T.pick.length < TOURNEY.four){ T.pick.push(n); T.mode = 'you'; return null; }
  if (T.reserve.length < TOURNEY.reserves){ T.reserve.push(n); T.mode = 'you'; return null; }
  return `Four ride and ${TOURNEY.reserves} stand by at most: take one out first.`; }

/* once a day (sim/changes.js worldDay): the heralds, the ride to Highmoor */
export function tourneyDay(g){ if (!tourneyOpen(g)) return; const T = fixTourney(g), d = dayNo(g), sd = seasonDay(d), sn = seasonNo(d);
  if (sd === TOURNEY.herald && !(T.cur && T.cur.season === sn)) herald(g, T, d, sn);
  const C = T.cur; if (C && C.season === sn && sd === TOURNEY.ride && C.ours && !C.ours.out) ride(g, T, C); }
function herald(g, T, d, sn){
  const day = d + TOURNEY.day - TOURNEY.herald, at = (day - 1)*DAY + TOURNEY.hour*HOUR;
  const L = listsLevel(g), O = ourFour(g, L), n = O.names ? TOURNEY.field - 1 : TOURNEY.field;
  const field = rivals(g).filter(q => q.alive && !q.cult).map(q => ({q, four: fourOf(q, L)})).filter(x => x.four.length >= TOURNEY.four)      /* (each guild sends its best four within the lists' band, iq-m5-404) */
    .sort((a, b) => (b.q.renown || 0) - (a.q.renown || 0) || a.q.id - b.q.id).slice(0, n)
    .map(({q, four}) => ({id: q.id, name: q.name, cols: (q.banner || {}).cols || ['#8a8a8a'], rank: q.rank || null, four}));
  /* too few guilds with four in the band: the heralds call the guilds nearest in level to fill the field, each sending its
     four nearest the lists' level (iq-m5-404). Same rules in the lists; the sheet names them as called */
  if (L != null && field.length < n){ const has = new Set(field.map(x => x.id));
    const near = rivals(g).filter(q => q.alive && !q.cult && !has.has(q.id) && (q.heroes || []).length >= TOURNEY.four).map(q => { const four = fourOf(q, L, true);
      return {q, four, gap: four.reduce((t, h) => t + Math.abs((h.lv || 1) - L), 0)}; })
      .sort((a, b) => a.gap - b.gap || (b.q.renown || 0) - (a.q.renown || 0) || a.q.id - b.q.id).slice(0, n - field.length);
    for (const {q, four} of near) field.push({id: q.id, name: q.name, cols: (q.banner || {}).cols || ['#8a8a8a'], rank: q.rank || null, four, near: true}); }
  T.cur = {season: sn, day, at, lv: L, field, ours: O.names ? {names: O.names.slice(), out: false} : null, why: O.why || null, rounds: [], done: false, champ: null};
  const nm = tourneyName(day), band = L != null ? `, riders of levels ${L - TOURNEY.band} to ${L + TOURNEY.band}` : '';
  feed(g, O.names ? `The heralds cry ${nm} on Highmoor's tourney ground in a week: ${field.length + 1} guilds, four a side${band}. The «G» will send ${O.names.join(', ')}.`
    : `The heralds cry ${nm} on Highmoor's tourney ground in a week: ${field.length} guilds, four a side${band}. The «G» sends nobody: ${O.why}.`, {tourney: true});
  const outside = T.mode === 'you' ? T.pick.concat(T.reserve).filter(n => g.heroes[n] && !inBand(g.heroes[n].lv, L)) : [];      /* (iq-m5-404) */
  const called = field.filter(x => x.near);
  if (called.length) feed(g, `Too few guilds have four riders in those levels, so the heralds call ${called.map(x => x.name).join(', ')}, nearest in level, to fill the field.`, {tourney: true});
  if (outside.length) feed(g, `${outside.map(n => `${n} (level ${g.heroes[n].lv || 1})`).join(', ')} ${outside.length > 1 ? 'are' : 'is'} outside the lists' levels and cannot ride this season.`, {tourney: true}); }
function ride(g, T, C){ const O = ourFour(g, C.lv); if (!O.names){ C.ours = null; C.why = O.why; feed(g, `The «G» withdraws from ${tourneyName(C.day)}: ${O.why}.`, {tourney: true}); return; }
  const queue = (O.queued || []).filter(n => !O.names.includes(n)); C.ours = Object.assign({names: O.names.slice(), out: true, queue, late: []}, T.mode === 'you' ? {own: 1} : {});      /* (the four you picked yourself ride as your own send, the Steward's pick as his: sim/sentby.js) */
  const h = sendOff(g, C, O.names);
  feed(g, `${O.names.join(', ')} ride for Highmoor and ${tourneyName(C.day)} (about ${Math.max(1, Math.round(h))} hours by the roads).`, {tourney: true});
  if (queue.length){ const sub = O.names.filter(n => !(T.pick || []).includes(n));      /* (iq-m5-404) the queued picks */
    feed(g, `${queue.join(', ')} ${queue.length > 1 ? 'are' : 'is'} away now and will follow when free, if there is time to reach Highmoor before the bouts${sub.length ? `; until then ${sub.join(', ')} stand${sub.length > 1 ? '' : 's'} in` : ''}.`, {tourney: true}); } }
/* riders set out from the hall for Highmoor (journeys of the loans' kind 'tourney'); the hours on the road */
function sendOff(g, C, names){ const L = (g.realm.loans || (g.realm.loans = [])), {path, h} = trek(g, 'hall', TOURNEY.place);
  for (const n of names){ const id = (g.realm.loanN = (g.realm.loanN || 0) + 1);
    L.push(Object.assign({id, name: n, kind: 'tourney', season: C.season, site: TOURNEY.place, phase: 'out', start: g.clock, end: g.clock + h*HOUR, path, home: 'hall', to: 'hall', t0: g.clock}, C.ours && C.ours.own ? {own: 1} : {})); }
  return h; }
/* the queue, hourly (iq-m5-404): a queued pick who is free at the hall rides at once while the road still gets them there
   before the bouts; one who cannot make it in time drops out of the queue, and the stand-in keeps the place */
function follow(g, C){ const Q = C && C.ours && C.ours.out && !C.done ? C.ours.queue : null; if (!Q || !Q.length) return;
  const now = g.clock || 0, free = freeFour(g), {h} = trek(g, 'hall', TOURNEY.place);
  for (const n of Q.slice()){ const H = g.heroes[n];
    if (!H || !inBand(H.lv, C.lv)){ Q.splice(Q.indexOf(n), 1); continue; }
    if (now + h*HOUR > C.at){ Q.splice(Q.indexOf(n), 1); feed(g, `${n} cannot reach Highmoor before the bouts of ${tourneyName(C.day)}: the stand-in keeps the place.`, {tourney: true}); continue; }
    if (free.includes(n)){ Q.splice(Q.indexOf(n), 1); sendOff(g, C, [n]); C.ours.late.push(n); feed(g, `${n} is free and rides for Highmoor to take a place in the four (about ${Math.max(1, Math.round(h))} hours by the roads).`, {tourney: true}); } } }

/* the journey, hourly (sim/loans.js loansHour for kind 'tourney'): out, waiting at Highmoor, home */
export function tourneyLoanHour(g, q){ const L = g.realm.loans, T = fixTourney(g), C = T.cur;
  if (q.phase === 'out' && g.clock >= q.end){ q.phase = 'wait'; q.path = null; q.start = g.clock; feed(g, `${q.name} reaches Highmoor for the tourney.`, {tourney: true}); return; }
  if (q.phase === 'wait' && (!C || C.season !== q.season || (C.done && !showing(C, g.clock || 0)))){      /* (they stay in the tiltyard until their last bout has been fought before the crowd, iq-m5-349) */ const {path, h} = trek(g, TOURNEY.place, 'hall'); Object.assign(q, {phase: 'back', start: g.clock, end: g.clock + h*HOUR, path}); return; }
  if (q.phase === 'back' && g.clock >= q.end){ L.splice(L.indexOf(q), 1); noteBack(g, {names: [q.name], from: 'tourney', since: q.t0 || q.start, won: !!(C && C.champ === 'us')}); } }
export const tourneyLoanLine = (g, q) => q.phase === 'out' ? 'On the way to Highmoor for the Guild Tourney' : q.phase === 'wait' ? 'At Highmoor for the Guild Tourney' : 'On the way home from the Guild Tourney';
export const tourneyLoanWhere = (g, q) => q.phase === 'wait' ? 'AT THE TOURNEY' : q.phase === 'out' ? 'TO THE TOURNEY: ON THE ROAD' : 'HOME FROM THE TOURNEY';

/* once an hour (sim/camps.js basesHour): the day's bouts at their hour */
export function tourneyHour(g){ const T = R_(g) && R_(g).tourney, C = T && T.cur; if (!C) return; follow(g, C); tellDue(g, C); if (C.done || (g.clock || 0) < C.at) return; bracket(g, T, C); tellDue(g, C); }
/* watched live (iq-m5-349; the user: "the Guild Tourney watchable live"): the day is settled at its hour as before, every
   result fixed then; our bouts are then fought again before the crowd in Highmoor's tiltyard one after another, each on the
   very options it was settled with (sim/run.js newScene replays it to the same end), and the heralds' words for each bout
   and the champion are cried as its bout ends (C.tell), so the feed never tells a bout before it is fought. C.show: [{o,
   time, start}], let go a while after the last (TOURNEY.showFor) */
const showEnd = C => { const S = C && C.show; return S && S.length ? S[S.length - 1].start + S[S.length - 1].time : -1; };
const showing = (C, now) => !!(C && C.show && C.show.length && now <= showEnd(C) + 2);
/* the heralds' words due by now, cried into the feed (sim/camps.js basesHour hourly, and main.js advance as the clock runs,
   so a bout's opening line comes as it begins) */
export function tourneyTell(g){ const C = tCurOf(g); if (C && (C.tell || C.show)) tellDue(g, C); }
/* a bout kept to watch (live while it is fought, again afterwards: the feed's line, main.js watchBout) */
export const boutById = (g, id) => (((R_(g) || {}).tourney || {}).bouts || []).find(b => b.id === id) || null;
export const boutLive = (g, b) => !!b && (g.clock || 0) >= b.start && (g.clock || 0) <= b.start + b.time + 2;
function tellDue(g, C){ const now = g.clock || 0; while (C.tell && C.tell.length && C.tell[0].at <= now){ const x = C.tell.shift(); feed(g, x.text, x.o); }
  if (C.tell && !C.tell.length) delete C.tell; if (C.show && now > showEnd(C) + TOURNEY.showFor) delete C.show; }
/* the bout being fought now in the tiltyard, for the view (main.js sceneView: the realm card's and the Quarter's WATCH chip;
   watching changes nothing): {e: {scene: {o, time}}, at, place, chip}, or null */
export function tourneySceneNow(g){ const C = tCurOf(g); if (!C || !C.show) return null; const now = g.clock || 0;
  for (const s of C.show){ const at = now - s.start; if (at >= 0 && at <= s.time + 2) return {e: {scene: {o: s.o, time: s.time}}, at, place: TOURNEY.place, chip: true}; }
  return null; }
const tCurOf = g => { const T = R_(g) && R_(g).tourney; return T && T.cur ? T.cur : null; };
/* a bout of ours is before the crowd or waiting its turn today (the talk, the sheet) */
export const tourneyShowing = g => { const C = tCurOf(g); return showing(C, (g && g.clock) || 0) ? C : null; };
/* our bout on the combat engine: true when the «G» wins it */
function ourBout(g, C, foe, ri, names, x){ x = x || {}; const four = names.map(n => ({lv: (g.heroes[n] || {}).lv || 1})), lv = Math.max(1, Math.round(four.reduce((a, h) => a + h.lv, 0)/four.length));
  const hs = x.hpStart || null, kk = foe.hpk != null && foe.hpk < 1 ? foe.hpk : null, H = x.heroes || boutHeroes(g, C, foe);      /* (iq-m5-404: a four come to the final bruised from the beast round; a joust is one hero of theirs) */
  const o = {seed: hashSeed(x.id || 'tourneybout', g.realm.seed, C.season, ri, foe.id) >>> 0, id: x.id || 'tourney', map: x.id === 'joust' ? 'lists' : 'oval', land: {terrain: 'farm', region: 'heartland'}, level: lv, party: partyOf(g, names), luck: 0, grade: Math.max(1, gradeOfLevel(lv)), night: false, charter: charterOf(g),
    foes: H.map(h => Object.assign({kind: 'tourneyer', n: 1, at: 'set', hero: h, name: h.name, banner: foe.cols, spare: true}, kk != null ? {hpk: kk} : {})), noMatch: true, npcs: (x.id === 'joust' ? SCENES.joust : SCENES.tourney).npcs(),
    vars: {foe: x.id === 'joust' ? H[0].name : foe.name, guild: foe.name, hero: names[0], round: ROUND_WORD[ri] || ''}, title: x.id === 'joust' ? 'THE JOUST' : 'THE GUILD TOURNEY', sub: x.sub || `${tourneyName(C.day)}: the «G» against ${foe.name}, ${ROUND_WORD[ri]}`, place: TOURNEY.place};
  if (hs) o.hpStart = hs;
  const run = resolveScene(o), won = !run.result.lost;
  return {won, o, time: run.result.time, downed: [...(run.result.downed || [])]}; }
/* the beast of the beast round (iq-m5-404): one great beast, the troll in one season and the wyrm in the next, its strength
   fixed by the lists' level and nothing else, the same for every guild that faces it. It is set against the lists'
   reference four (a knight, a ranger, a mage and a cleric at that level in the heralds' plain kit): they would take
   TOURNEY.beast.kill seconds to drive it back and it TOURNEY.beast.last to knock them down, so a four a little better than
   plain beats it and a four a little worse does not. Its worth by the same reckoning as a four's (fourRating): how hard it
   hits times what it takes */
const BEASTS = new Map();      // (by level and kind: the same beast every time, worked out once)
export function beastOf(g, C){ const L = Math.max(1, C.lv != null ? C.lv : 1), kind = C.season % 2 ? 'arenawyrm' : 'arenatroll', key = L + kind;
  if (!BEASTS.has(key)){ if (BEASTS.size > 64) BEASTS.clear(); BEASTS.set(key, beastAt(L, kind)); } return BEASTS.get(key); }
function beastAt(L, kind){ const B = TOURNEY.beast;
  const ref = ['knight', 'ranger', 'mage', 'cleric'].map((cls, i) => { const X = raiderHero({name: 'ref' + i, cls, lv: L, rank: null}, rng(hashSeed('tourneyref', L, cls))).hero; return {name: 'ref' + i, cls, lv: L, gear: X.gear, sub: X.sub}; });
  let out = 0, tough = 0; for (const h of ref){ const F = heroFight(h); out += F.dps + .7*F.hps; tough += F.tough; }
  const hp = B.kill*out, dps = tough/B.last;
  return {kind, name: kind === 'arenawyrm' ? 'the ash wyrm' : 'the cave troll', hp: Math.round(hp), dps, hit: dps*B.rate, rate: B.rate, rate0: Math.sqrt(out*tough), worth: Math.sqrt(hp*dps), lv: L}; }
/* another guild's four against the beast, by the same rules as ours on the sand (sim/run.js, the beast round's fight): the
   beast is driven back once beaten down to TOURNEY.beast.drive of its health; at TOURNEY.beast.judge seconds a beast still
   standing has won. {won, left: the health the four keep} */
export function beastBout(H, B){ const T = TOURNEY.beast; let out = 0, tough = 0; for (const h of H){ const F = heroFight(h); out += F.dps + .7*F.hps; tough += F.tough; }
  const tK = T.drive*B.hp/Math.max(1e-6, out), tD = tough/Math.max(1e-6, B.dps);
  if (tK <= Math.min(tD, T.judge)) return {won: true, left: Math.max(T.floor, 1 - tK/tD)};
  return {won: false, left: tD <= T.judge ? T.floor : Math.max(T.floor, 1 - T.judge/tD)}; }
/* our four against the beast on the sand: {won, hp: {name: health left}, o, time} */
function ourBeast(g, C, B, names){ const lv = lvOf(g, names);
  const o = {seed: hashSeed('tourneybeast', g.realm.seed, C.season) >>> 0, id: 'tourneybeast', map: 'oval', land: {terrain: 'farm', region: 'heartland'}, level: lv, party: partyOf(g, names), luck: 0, grade: Math.max(1, gradeOfLevel(lv)), night: false, charter: charterOf(g),
    foes: [{kind: B.kind, n: 1, at: 'pit', spare: true, fix: {hp: B.hp, hit: B.hit, rate: B.rate}, name: B.name.charAt(0).toUpperCase() + B.name.slice(1)}], noMatch: true, npcs: SCENES.tourneybeast.npcs(),
    vars: {beast: B.name, foe: B.name}, title: 'THE BEAST ROUND', sub: `${tourneyName(C.day)}: the «G» against ${B.name}, before the final`, place: TOURNEY.place};
  const run = resolveScene(o), won = !run.result.lost;
  return {won, o, time: run.result.time, hp: Object.assign({}, run.result.hp || {})}; }
/* a single rider's worth for the joust (the same reckoning as a four's, for one) */
export const riderRating = h => { const F = heroFight(h); return Math.sqrt(Math.max(0, (F.dps + .7*F.hps)*F.tough)); };
/* our jouster (iq-m5-404): your pick when they fought in the four, else the best rider of the four by the fight's numbers */
export function jousterOf(g, here){ const T = fixTourney(g); if (T.jouster && here.includes(T.jouster) && g.heroes[T.jouster]) return T.jouster;
  return here.filter(n => g.heroes[n]).map(n => ({n, r: riderRating(Object.assign({}, g.heroes[n], {name: n}))})).sort((a, b) => b.r - a.r || a.n.localeCompare(b.n)).map(x => x.n)[0] || null; }
const riderOf = e => String(e.rider).includes(e.name) ? e.rider : `${e.rider} of ${e.name}`;      /* (a rider whose name already says their guild is not named twice) */
export function setJoust(g, on){ fixTourney(g).joust = !!on; }
export function setJouster(g, n){ const T = fixTourney(g); T.jouster = n && g.heroes[n] && T.jouster !== n ? n : null; }
/* a bout between two other guilds (iq-m5-403): the better four by the fight's own numbers takes it, no dice; a dead level to the
   higher seed */
const otherBout = (a, b, hk) => rateNow(a, hk) >= rateNow(b, hk) ? a : b;
/* a four's worth as it comes to a bout: bruised from the beast round, less of it stands up (the same reckoning both sides, iq-m5-404) */
const rateNow = (e, hk) => (e.rate || 0)*Math.sqrt(hk && hk.has(e.id) ? hk.get(e.id) : 1);
/* the King's purse for a bout won (iq-m5-403): by the four's level, as the realm's pay is */
export const purseOf = lv => Math.round(TOURNEY.purse.bout*powerAt(Math.max(1, lv))/720);
const lvOf = (g, names) => Math.max(1, Math.round(names.reduce((a, n) => a + ((g.heroes[n] || {}).lv || 1), 0)/Math.max(1, names.length)));
/* each hero's own tourney record (iq-m5-403): bouts fought, won, cups; shown on their page */
function record(g, n, won, cup, say){ const h = g.heroes[n]; if (!h) return; const R = h.tourney || (h.tourney = {bouts: 0, won: 0, cups: 0});
  if (cup) R.cups++; else { R.bouts++; if (won) R.won++; }
  if (won && !cup && g.life){ const P = (g.life.places || {})[TOURNEY.place]; noteDeed(g, g.life, n, TOURNEY.place, 'tourney', 1, stepOf((P || {}).regard || 0), (t, good) => (say || ((x, o) => feed(g, x, o)))(t, good ? {good: true, tourney: true} : {tourney: true})); } }      /* (say: told as the bout ends before the crowd, 15 Dec) */
function bracket(g, T, C){ C.done = true;
  const show = [], tell = []; let tAt = g.clock || 0;
  const when = () => show.length ? tAt - TOURNEY.gap : (g.clock || 0);      /* (when a result is told: as the last bout kept to watch ends, 15 Dec) */
  const cry = (text, o) => { const at = when(); if (show.length) tell.push({at, text, o}); else feed(g, text, o); return at; };      /* (said as its bout ends before the crowd, iq-m5-349) */
  /* nothing seen tells a result before its bout has played (the owner, 15 Dec): what the sheet, the hall and the heroes'
     pages showed before the day (each of ours' tourney record, the holder, the cups won) kept until the show is over
     (sim/tourneyseen.js) */
  C.prevHolder = T.holder || null; C.prevWon = T.won || 0; C.pre = {};
  const there = C.ours ? C.ours.names.concat(C.ours.late || []).filter(n => { const L = (g.realm.loans || []).find(q => q.kind === 'tourney' && q.name === n); return L && L.phase === 'wait'; }) : [];
  /* the four who fight (iq-m5-404): your picks who reached Highmoor, then your reserves, then the rest; any over four watch from the stands */
  const rank = n => { const i = T.mode === 'you' ? T.pick.indexOf(n) : -1, j = T.mode === 'you' ? T.reserve.indexOf(n) : -1; return i >= 0 ? i : j >= 0 ? 10 + j : 20 + there.indexOf(n); };
  const here = there.slice().sort((a, b) => rank(a) - rank(b)).slice(0, TOURNEY.four), aside = there.filter(n => !here.includes(n));
  if (C.ours) C.ours.fought = here.slice();
  for (const n of there) if (g.heroes[n]) C.pre[n] = JSON.parse(JSON.stringify(g.heroes[n].tourney || {bouts: 0, won: 0, cups: 0}));
  if (aside.length) feed(g, `${tourneyName(C.day)}: ${aside.join(', ')} stand${aside.length > 1 ? '' : 's'} aside for ${here.filter(n => (C.ours.late || []).includes(n)).join(', ') || 'the four'} and watch${aside.length > 1 ? '' : 'es'} from the stands.`, {tourney: true});
  const us = C.ours && here.length ? {id: 'us', name: 'the «G»', four: here.map(n => ({name: n, cls: g.heroes[n].cls, lv: g.heroes[n].lv || 1})), us: true} : null;
  if (C.ours && !us) feed(g, `The «G»'s four did not reach Highmoor in time: they forfeit ${tourneyName(C.day)}.`, {tourney: true, bad: true});
  let E = C.field.slice().concat(us ? [us] : []); for (const e of E) e.rate = Math.round(fourRating(boutHeroes(g, C, e)));
  const holder = T.holder || null;      /* the reigning champions defend the title: seeded first (iq-m5-403) */
  E.sort((a, b) => (b.id === holder) - (a.id === holder) || b.rate - a.rate || String(a.id).localeCompare(String(b.id)));
  if (holder && E[0] && E[0].id === holder) feed(g, `${tourneyName(C.day)}: ${E[0].us ? 'the «G»' : E[0].name} ride in as the reigning champions, seeded first.`, {tourney: true});
  if (E.length < 2){ feed(g, `${tourneyName(C.day)} is called off: too few guilds came.`, {tourney: true}); return; }
  const SEED = [0, 7, 3, 4, 1, 6, 2, 5]; let round = SEED.map(i => E[i] || null);
  C.order = round.map(e => e ? {name: e.name, cols: (e.cols || []).slice(0, 2), us: !!e.us} : null);      /* the bracket as drawn on THE GUILD TOURNEY (iq-m5-403) */
  const hk = new Map(); let ourHs = null;      /* (iq-m5-404) what the beast round leaves each finalist: their health fraction, and ours by name */
  const stage = (S0, startLine, oo) => { if (C.ours && C.ours.own) S0.own = 1;      /* (a bout of the four you picked: your own, played by itself, main.js autoWatch) */ S0.start = tAt; if (show.length) tell.push({at: tAt, text: startLine, o: oo}); else feed(g, startLine, oo); show.push(S0); (T.bouts || (T.bouts = [])).push(S0); if (T.bouts.length > TOURNEY.keepBouts) T.bouts.splice(0, T.bouts.length - TOURNEY.keepBouts); tAt += S0.time + TOURNEY.gap; };
  for (let ri = 0; ri < 3 && round.length > 1; ri++){ const next = [];
    /* the beast round (iq-m5-404): before the final, each guild still in faces the same great beast on the sand. Driven back,
       it pays the King's purse and the guild rides into the final fresh; beaten by it, the guild's four are knocked down
       (nobody killed) and each starts the final with no less than TOURNEY.beast.floor of their health. Ours is fought on the
       combat engine before the crowd; another guild's goes by the same reckoning as its bouts */
    if (ri === 2 && round.length === 2 && round[0] && round[1]){ const B = beastOf(g, C), fl = TOURNEY.beast.floor; C.beast = {name: B.name, kind: B.kind, went: []};
      for (const e of round){ let won;
        if (e.us){ const R = ourBeast(g, C, B, here); won = R.won;
          const id = (T.boutN = (T.boutN || 0) + 1), S0 = {id, o: R.o, time: R.time, start: tAt, won, day: C.day, round: 2, kind: 'beast', word: 'the beast round', foe: B.name, names: here.slice()};
          stage(S0, `${tourneyName(C.day)}, the beast round: ${here.join(', ')} against ${B.name}, in the ring now.`, {tourney: true, bout: id});
          if (won){ const gold = purseOf(lvOf(g, here))*TOURNEY.beast.purse; earn(g, gold, 'tourney'); S0.purse = gold; C.purse = (C.purse || 0) + gold; C.beast.purse = gold; }
          else { ourHs = {}; for (const n of here) ourHs[n] = Math.max(fl, Math.min(1, R.hp[n] != null ? R.hp[n] : fl)); }
          cry(won ? `${tourneyName(C.day)}, the beast round: ${here.join(', ')} drive ${B.name} back to its pen! The King's purse pays ${S0.purse} gold, and they ride into the final fresh.`
            : `${tourneyName(C.day)}, the beast round: the «G»'s four cannot drive ${B.name} back; the keepers lead it off, and they ride into the final bruised.`, {tourney: true, good: won, bad: !won, bout: id}); }
        else { const X = beastBout(boutHeroes(g, C, e), B); won = X.won; if (!won) hk.set(e.id, X.left); }
        C.beast.went.push({name: e.name, us: !!e.us, won, at: e.us ? when() : null}); }
      const oth = C.beast.went.filter(x => !x.us), bAt = when(); for (const x of oth) x.at = bAt;
      if (oth.length) cry(`${tourneyName(C.day)}, the beast round: ${oth.map(x => `${x.name} ${x.won ? `drive ${B.name} back` : `fall to ${B.name}`}`).join('; ')}.`, {tourney: true}); }
    for (let i = 0; i < round.length; i += 2){ const a = round[i], b = round[i + 1];
      if (!a || !b){ next.push(a || b); continue; }
      let w, fought = false, rec = {round: ri, a: a.name, b: b.name};
      if (a.us || b.us){ const foe0 = a.us ? b : a, foe = hk.has(foe0.id) ? Object.assign({}, foe0, {hpk: hk.get(foe0.id)}) : foe0, B = ourBout(g, C, foe, ri, here, {hpStart: ri === 2 ? ourHs : null}); w = B.won ? (a.us ? a : b) : foe0; fought = true; rec.us = true; rec.won = B.won; rec.seed = B.o.seed; rec.downed = B.downed;
        const id = (T.boutN = (T.boutN || 0) + 1), S0 = {id, o: B.o, time: B.time, start: tAt, won: B.won, day: C.day, round: ri, foe: foe.name, names: here.slice()};      /* fought again before the crowd, in turn (iq-m5-349) */
        stage(S0, `${tourneyName(C.day)}, ${ROUND_WORD[ri]}: ${here.join(', ')} against ${foe.name}, in the arena now.`, {tourney: true, bout: id});      /* (told in the feed as it begins: its line opens the bout, the user, 29 Nov) */
        const q = rivalById(g, foe.id), later = [];
        if (B.won){ addRegard(((g.life || {}).places || {})[TOURNEY.place], TOURNEY.regard.win); if (q) touchRival(g, q, TOURNEY.stand.beat, 'help', 'Beaten fairly by the «G» in the Guild Tourney.', (t, o) => later.push([t, o]));
          const gold = purseOf(lvOf(g, here)); earn(g, gold, 'tourney'); rec.purse = gold; S0.purse = gold; C.purse = (C.purse || 0) + gold; }      /* the King's purse (iq-m5-403) */
        for (const n of here) if (g.heroes[n]) g.heroes[n].mood = Math.max(-1, Math.min(1, (g.heroes[n].mood || 0) + (B.won ? TOURNEY.mood.won : TOURNEY.mood.lost)));
        rec.at = cry(B.won ? `${tourneyName(C.day)}, ${ROUND_WORD[ri]}: ${here.join(', ')} beat ${foe.name} before the crowd, and the King's purse pays ${rec.purse} gold.` : `${tourneyName(C.day)}, ${ROUND_WORD[ri]}: ${foe.name} beat the «G»'s four; they yield, bruised, and the crowd cheers them off.`, {tourney: true, good: B.won, bad: !B.won, bout: id});
        for (const n of here) record(g, n, B.won, false, cry); for (const [t, o] of later) cry(t, Object.assign({tourney: true}, o)); }      /* (a deed, a guild's changed regard: told as the bout ends, 15 Dec) */
      else w = otherBout(a, b, hk);
      rec.winner = w.name; C.rounds.push(rec); next.push(w); }
    { const at = when(); for (const r of C.rounds) if (r.round === ri && r.at == null) r.at = at; }      /* (the bouts we did not fight: known as the round's bout of ours ends, 15 Dec) */
    round = next; }
  const champ = round.filter(Boolean)[0]; C.champ = champ ? (champ.us ? 'us' : champ.id) : null; C.champName = champ ? champ.name : null; T.holder = C.champ; C.champAt = when();
  T.log.push({season: C.season, day: C.day, champ: C.champName, us: !!(champ && champ.us), went: us ? here.slice() : [], best: bestOf(C), at: C.champAt}); if (T.log.length > TOURNEY.keep) T.log.splice(0, T.log.length - TOURNEY.keep);
  if (champ && champ.us){ T.won++; fixVault(g); const nm = tourneyName(C.day), D = dateOf(C.day);
    g.trophies.push({site: 'tourney:' + C.day, name: `The tourney's cup, ${nm} of Year ${D.year}`, grade: Math.max(1, gradeOfLevel(Math.round(here.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/here.length))), day: dayNo(g), look: 'tourney', seenAt: C.champAt});
    T.banners.push({day: C.day, name: `${SEASON_WORD[D.season]} Tourney banner, Year ${D.year}`, names: here.slice(), seenAt: C.champAt});
    addRegard(((g.life || {}).places || {})[TOURNEY.place], TOURNEY.regard.champ);
    for (const n of here) if (g.heroes[n]) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + TOURNEY.mood.champ);
    { const gold = purseOf(lvOf(g, here))*TOURNEY.purse.champ; earn(g, gold, 'tourney'); C.purse = (C.purse || 0) + gold; C.champPurse = gold; for (const n of here) record(g, n, true, true); }      /* the champion's purse, and a cup on each one's record (iq-m5-403) */
    const later = []; for (const x of C.field){ const q = rivalById(g, x.id); if (q) touchRival(g, q, TOURNEY.stand.champ, 'help', 'The «G» won the Guild Tourney.', (t, o) => later.push([t, o])); }
    cry(`The «G» win ${nm}! ${here.join(', ')} take the cup for the trophy hall, the tourney's banner for the hall and the champion's purse of ${C.champPurse} gold.`, {tourney: true, good: true});
    for (const [t, o] of later) cry(t, Object.assign({tourney: true}, o)); }
  else if (champ) cry(`${champ.name} win ${tourneyName(C.day)} on Highmoor's tourney ground.`, {tourney: true});
  /* the joust (iq-m5-404; the user, 12 Dec: "a joust can be part of it as well hero 1 on 1, but as a separate event in the
     tourney that happens once we sign up"): when the «G» has signed up (THE GUILD TOURNEY, JOUST), after the final each guild
     sends one rider, ours your jouster (else the best of the four), and they ride it out one on one in the King's tiltyard,
     seeded by strength. Our passes are fought on the combat engine before the crowd; the others' by the same reckoning.
     Nobody hurt; each pass won pays part of a bout's purse, the joust's champion more */
  if (T.joust && us){ const jn = jousterOf(g, here), lv = jn ? (g.heroes[jn].lv || 1) : 1;
    const J = (jn ? [{id: 'us', name: 'the «G»', rider: jn, us: true, r: riderRating(Object.assign({}, g.heroes[jn], {name: jn}))}] : [])
      .concat(C.field.map(e => { const H = boutHeroes(g, C, e).map(h => ({h, r: riderRating(h)})).sort((p, q) => q.r - p.r || p.h.name.localeCompare(q.h.name))[0]; return {id: e.id, name: e.name, cols: e.cols, rider: H.h.name, hero: H.h, r: H.r}; }))
      .sort((p, q) => q.r - p.r || String(p.id).localeCompare(String(q.id)));
    C.joust = {rider: jn, passes: [], champ: null};
    let jr = SEED.map(i => J[i] || null);
    for (let ri = 0; ri < 3 && jr.length > 1; ri++){ const next = [];
      for (let i = 0; i < jr.length; i += 2){ const a = jr[i], b = jr[i + 1]; if (!a || !b){ next.push(a || b); continue; }
        let w; if (a.us || b.us){ const foe = a.us ? b : a, who = riderOf(foe), sub = `${tourneyName(C.day)}, the joust: ${jn} against ${who}`, R = ourBout(g, C, foe, 20 + ri, [jn], {id: 'joust', heroes: [foe.hero], sub});
          w = R.won ? (a.us ? a : b) : foe; const id = (T.boutN = (T.boutN || 0) + 1), S0 = {id, o: R.o, time: R.time, start: tAt, won: R.won, day: C.day, round: ri, kind: 'joust', word: 'the joust', foe: foe.name, rider: foe.rider, names: [jn]};
          stage(S0, `${tourneyName(C.day)}, the joust: ${jn} against ${who}, down the tilt now.`, {tourney: true, bout: id});
          if (R.won){ const gold = Math.round(purseOf(lv)*TOURNEY.joust.purse); earn(g, gold, 'tourney'); S0.purse = gold; C.purse = (C.purse || 0) + gold; }
          const J0 = g.heroes[jn].tourney || (g.heroes[jn].tourney = {bouts: 0, won: 0, cups: 0}); J0.jousts = (J0.jousts || 0) + 1; if (R.won) J0.unseated = (J0.unseated || 0) + 1;
          const P0 = {round: ri, foe: foe.rider, guild: foe.name, won: R.won, purse: S0.purse || 0}; C.joust.passes.push(P0);
          P0.at = cry(R.won ? `${tourneyName(C.day)}, the joust: ${jn} unseats ${who}, and the King's purse pays ${S0.purse} gold.` : `${tourneyName(C.day)}, the joust: ${who} unseats ${jn}.`, {tourney: true, good: R.won, bad: !R.won, bout: id}); }
        else w = riderRating(a.hero) >= riderRating(b.hero) ? a : b;
        next.push(w); }
      jr = next; }
    const jc = jr.filter(Boolean)[0]; C.joust.champ = jc ? (jc.us ? 'us' : jc.name) : null; C.joust.champAt = when();
    if (jc && jc.us){ const gold = purseOf(lv)*TOURNEY.joust.champ; earn(g, gold, 'tourney'); C.purse = (C.purse || 0) + gold; C.joust.purse = gold; g.heroes[jn].tourney.lances = (g.heroes[jn].tourney.lances || 0) + 1;
      cry(`${jn} wins the joust of ${tourneyName(C.day)} for the «G», and the King's purse pays ${gold} gold more.`, {tourney: true, good: true}); }
    else if (jc) cry(`${riderOf(jc)} wins the joust of ${tourneyName(C.day)}.`, {tourney: true}); }
  const evWon = us ? tourneyEvents(g, T, C, here, cry, stage, when) : [];      // the archery and the melee, fought on the combat engine (sim/tourneyevents.js)
  /* renown (the owner, 15 Dec: "tourney wins give guild renown"): what the «G» won at this tourney, the cup and each event,
     as the old Games gave it (TOURNEY.renown: base + win a win), within the season's renown cap */
  const wins = (C.champ === 'us' ? 1 : 0) + evWon.length;
  if (wins){ const want = TOURNEY.renown.base + TOURNEY.renown.win*wins, rn = treRenown(g, want); C.wins = wins; C.renown = rn;
    C.renownAt = cry(rn ? `${tourneyName(C.day)} brings the «G» renown: ${wins} won (the cup, the archery and the melee count), +${rn} renown.` : `${tourneyName(C.day)} would bring the «G» renown for ${wins} won, but the season's renown cap is already reached.`, {tourney: true, good: !!rn}); }
  C.over = when();      /* (the show's end: what was kept until then is shown as now, sim/tourneyseen.js) */
  if (show.length){ C.show = show; C.tell = tell; }
}
const bestOf = C => { const ours = C.rounds.filter(x => x.us); if (!ours.length) return null; const last = ours[ours.length - 1]; return last.won ? (last.round === 2 ? 'champions' : ROUND_WORD[last.round + 1]) : ROUND_WORD[last.round]; };

/* for the sheet, the talk and the policing */
/* what the tiltyard's picture shows on THE GUILD TOURNEY (iq-m5-403): a bout before the crowd now, the champions or the
   beaten for three days after, the four riding to Highmoor, the crowd gathering once it is cried, else the quiet lists */
export function artOf(g){ if (!tourneyOpen(g)) return 'quiet'; if (tourneyShowing(g)) return 'day'; const N = tourneyNow(g), C = R_(g).tourney.cur; if (!N) return 'quiet';
  if (N.done && N.fresh && C && C.ours && !N.pending) return N.won ? 'won' : 'lost'; return N.riding ? 'riding' : N.heralded ? 'heralded' : 'quiet'; }
export function tourneyView(g){ const T = fixTourney(g), d = dayNo(g), next = nextTourneyDay(g), O = ourFour(g);
  const hs = holderSeen(g);      /* (as it may be seen: a result not yet played before the crowd left to come, sim/tourneyseen.js, 15 Dec) */
  return {open: tourneyOpen(g), mode: T.mode, pick: T.pick.slice(), free: freeFour(g), next, days: next - d, name: tourneyName(next), cur: curSeen(g, T.cur), ours: O, log: logSeen(g).slice().reverse(), won: wonSeen(g), banners: bannersSeen(g).slice().reverse(), month: MONTHS[dateOf(next).month].name,
    art: artOf(g), banners8: (T.cur ? T.cur.field : rivals(g).filter(q => q.alive && !q.cult).slice(0, 7)).map(q => (q.cols || (q.banner || {}).cols || ['#8a8a8a']).slice(0, 2)),
    live: liveBout(g), lv: bandOf(g), band: TOURNEY.band, reserve: T.reserve.slice(), queue: queueOf(g, T, O),      /* (iq-m5-404) the lists' band, your reserves, and where each of yours stands */
    purse: O.names ? purseOf(lvOf(g, O.names)) : null, joust: T.joust, jouster: T.jouster || null, beast: beastOf(g, {lv: bandOf(g), season: seasonNo(next)}).name, holder: hs === 'us' ? 'the «G»' : hs ? ((rivalById(g, hs) || {}).name || null) : null}; }      /* (iq-m5-403: what a bout won would pay the four who would ride, and who defends the title) */
/* our bout being fought in the lists now (iq-m5-404, THE GUILD TOURNEY's live picture): {id, foe, cols, round, at, time} or null */
function liveBout(g){ const C = tCurOf(g); if (!C || !C.show) return null; const now = g.clock || 0;
  for (const s of C.show){ if (now >= s.start && now <= s.start + s.time){ const f = (C.field || []).find(z => z.name === s.foe);
    return {id: s.id, foe: s.foe, cols: f ? (f.cols || []).slice(0, 2) : ['#8a8a8a', '#d8d8d8'], round: s.word || ROUND_WORD[s.round] || '', kind: s.kind || 'bout', rider: s.rider || null, side: s.side ? s.side.name : null, at: now - s.start, time: s.time, names: (s.names || []).slice()}; } }
  return null; }
/* the queue as THE GUILD TOURNEY shows it (iq-m5-404): first the four who ride (or would now), each with where they stand,
   then your picks who follow and your reserves standing by: [{name, row: 0 | 1, role: 'four' | 'stand' | 'follow' | 'reserve', st}] */
function queueOf(g, T, O){ const C = tCurOf(g), live = C && C.ours && !C.done && C.season === seasonNo(dayNo(g)), you = T.mode === 'you';
  const ride = live ? (C.ours.fought || C.ours.names.concat(C.ours.late || []).slice(0, TOURNEY.four)) : (O.names || []), out = [];
  for (const n of ride) out.push({name: n, row: 0, role: you && !T.pick.includes(n) ? 'stand' : 'four', st: pickState(g, n)});
  if (you) for (const n of T.pick) if (!ride.includes(n) && g.heroes[n]) out.push({name: n, row: 1, role: 'follow', st: pickState(g, n)});
  if (you) for (const n of T.reserve) if (!ride.includes(n) && g.heroes[n]) out.push({name: n, row: 1, role: 'reserve', st: pickState(g, n)});
  return out; }
export function tourneyNow(g){ const T = R_(g) && R_(g).tourney, C = T && T.cur; if (!C) return null; const sd = seasonDay(dayNo(g));
  const seen = !C.done || knownAt(g, C.champAt);      /* (the champions not told before their final has played, 15 Dec) */
  return {heralded: !C.done && sd >= TOURNEY.herald, riding: !!(C.ours && C.ours.out && !C.done), done: C.done, champ: seen ? C.champ : null, won: seen && C.champ === 'us', fresh: C.done && dayNo(g) - C.day <= 3, pending: !seen}; }
export function tourneyFaults(g){ const out = [], T = R_(g) && R_(g).tourney; if (!T) return out;
  if (T.pick && T.pick.length > TOURNEY.four) out.push(`${T.pick.length} picked for the tourney, more than four.`);
  const C = T.cur; if (C && C.ours && C.ours.names.length > TOURNEY.four) out.push('More than four ride for the guild.');
  if (C && C.ours && (C.ours.fought || []).length > TOURNEY.four) out.push('More than four fought for the guild.');
  if (T.reserve && T.reserve.length > TOURNEY.reserves) out.push(`${T.reserve.length} reserves picked for the tourney, more than ${TOURNEY.reserves}.`);
  if (C && C.ours) for (const n of C.ours.names.concat(C.ours.late || [])) if ((g.company && g.company.members || []).includes(n) && C.ours.out && !C.done) out.push(`${n} of the Company rides in the tourney.`);
  return out; }
export const TOURNEY_TIPS = {
  tourney: {title: 'The Guild Tourney', what: 'Once a season on Highmoor\'s tourney ground, eight guilds send four heroes each to fight, four against four, until one is champion: a beast round before the final, a joust after it for those who sign up.', forWhat: 'Same rules for all: gear, skills, levels and tactics decide each bout, never luck. A bout won pays the King\'s purse; the champion a bigger one, a cup, a banner and a title. The cup and each event won bring renown, never XP.',
    how: 'From rank D, on the 14th of each season\'s middle month. GUILD, then ALLIES, RIVALS AND CALLS, then TOURNEY: the Steward picks four heroes free at the hall (never the Company), or choose them, or stay out. They ride three days before.', page: 'tourney'},
  tourneyFour: {title: 'The four', what: 'The guild\'s party in the tourney: four heroes free at the hall.', forWhat: 'Their gear, skills, levels and the way their callings fit together decide each bout: a healer and a tank behind two hard hitters lasts longer than four of a kind. Each hero keeps a tourney record, and one who wins often earns a name in the lists.',
    how: 'On THE GUILD TOURNEY tap heroes to queue them (MINE), at the hall or away: the first four ride, two more stand by as reserves. A pick who is away when the four ride follows when free, if there is time to reach Highmoor; a reserve, else the Steward, stands in. Every rider is within five levels of the lists\' level, set by your four.', page: 'tourney'},
  tourneyBeast: {title: 'The beast round', what: 'Before the final, each guild still in faces the same great beast in the ring of the tourney ground: a cave troll one season, an ash wyrm the next. Its strength is set by the lists\' level and is the same for every guild.', forWhat: 'Drive it back and the King\'s purse pays a bout\'s worth, and the four ride into the final fresh. Fall to it and nobody dies, but each hero starts the final with only what health they kept (never less than four tenths).',
    how: 'Nothing to choose: the four who reached the final fight it, and you can watch it live. Gear, skills and levels decide it, as in every bout.', page: 'tourney'},
  tourneyJoust: {title: 'The joust', what: 'A separate event of the Guild Tourney: after the final, one rider of each guild rides against another one on one down the tilt in the lists of the tourney ground, to a yield.', forWhat: 'Each pass won pays part of a bout\'s purse, and the joust\'s winner a purse of its own and a lance on their tourney record. Nobody is hurt for long.',
    how: 'THE GUILD TOURNEY, THE JOUST: SIGNED UP to enter. Your rider is the hero you pick from the four, else the best of them by their gear, skills and level.', page: 'tourney'},
  tourneyBout: {title: 'A bout of the tourney', what: 'One of the guild\'s bouts in the Guild Tourney, fought before the crowd on Highmoor\'s tourney ground (in the ring; the joust down the tilt in the lists).', forWhat: 'Watch the guild\'s four fight it, live while it is on, or again afterwards. Watching changes nothing: it ends as it was fought.',
    how: 'Each of our bouts is told in the realm feed as it begins and as it ends: tap its line, or WATCH beside it, while it is fought; WATCH AGAIN afterwards. The last few are kept. While one is on, the WATCH chip on the map and in the Quarter opens it too.', page: 'tourney'}};
