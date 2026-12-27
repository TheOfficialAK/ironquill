/* Other guilds' calls answered (iq-m5-337a, the user's P2, A): one Charter switch, CALLS, ASK ME or THE STEWARD'S CALL.
   Under ASK ME every call waits for your answer as before (an ally's call on its card, the waiting room's listings).
   Under THE STEWARD'S CALL he answers a call himself within the hour (an ally's or, since the living board, any guild's
   Neutral or better), and joins the waiting room's hunts and joint runs too (sim/waitroom.js stewardRoomHour), yes or no by the Charter's temperament, Care
   and Purse, and never sends the Company over your own pick of its next stop, a quest you pursue (the story), the hall's
   defence or its wounded; what he chose and why is kept and said (the feed, the ALLIES sheet, the waiting room).
   Deterministic: no dice, only the state of the save. Default ASK ME, so a guild that never sets it plays as before. */
import { mid } from './squadnames.js';
import { DAY, HOUR, dayNo } from './realm.js';
import { fixCompany } from './company.js';
import { injured } from './hall.js';
import { isAsk, askWould } from './allyasks.js';
import { stewardSquad } from './callsquads.js';      // a squad of the guild sent in the Company's place (411)

export const CALL_MODES = ['ask', 'steward'];
export const CALL_WORDS = {ask: 'ASK ME', steward: 'THE STEWARD\'S CALL'};
export const callsMode = g => ((g && g.charter) || {}).calls === 'steward' ? 'steward' : 'ask';
export const setCallsMode = (g, m) => { if (CALL_MODES.includes(m)){ g.charter = g.charter || {}; g.charter.calls = m; } };
/* how far (hours on the road) the Steward will send the Company for a call, by temperament; Care Protect a little less */
export const CALL_REACH = {Bold: 24, Steady: 14, Careful: 8};
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
/* the Steward's answer to a call: {yes, why} (pure) */
export function stewardWould(g, C){
  if (isAsk(C)) return askWould(g, C);      // an ally's ask by the pact's warmth: costs the Company nothing (iq-m5-344)
  const R = g.realm, RR = R.raids || {}, Ch = g.charter || {}, members = fixCompany(g).members.filter(n => g.heroes[n]);
  if (RR.plan || RR.live) return {yes: false, why: 'raiders are coming for the hall, and the hall comes first'};
  if (members.some(n => injured(g, g.heroes[n]))) return {yes: false, why: 'one of the Company is wounded'};
  if (R.next && R.next.place && !R.next.hold && !R.next.caravan && !R.next.joint) return {yes: false, why: 'you have picked the Company\'s next stop'};
  if (R.qlog && R.qlog.track) return {yes: false, why: 'the Company is pursuing a quest of yours'};
  const reach = (CALL_REACH[Ch.temperament] || CALL_REACH.Steady)*(Ch.care === 'Protect' ? .75 : 1);
  if ((C.hours || 0) > reach) return {yes: false, why: `it is about ${Math.round(C.hours)} hours away, too far for a ${String(Ch.temperament || 'Steady').toLowerCase()} Charter`};
  const asks = C.open ? 'they ask' : C.room ? 'the room is open' : 'an ally asks';
  if (C.k === 'hunt'){ const bar = HUNT_BAR[Ch.temperament] != null ? HUNT_BAR[Ch.temperament] : HUNT_BAR.Steady;
    if (bar > 1) return {yes: false, why: 'a great beast is too much for a careful Charter'};
    if (Ch.care === 'Protect' && (C.odds || 0) < bar + .1) return {yes: false, why: `beside them they would be ${C.oddsWord || 'outmatched'}, and Care is set to protect the heroes`};
    if ((C.odds || 0) < bar) return {yes: false, why: `beside them they would be ${C.oddsWord || 'outmatched'}`};
    return {yes: true, why: `beside them they would be ${C.oddsWord || 'an even match'}, and the beast is near enough`}; }
  if (C.k === 'joint'){ if (Ch.purse === 'Save') return {yes: true, why: 'it shares the haul and costs nothing, and the Purse is set to save'};
    if (Ch.temperament === 'Careful' && (C.lv || 0) > (C.coLv || 0) + 2) return {yes: false, why: 'the dungeon is above the Company\'s level, and the Charter is careful'};
    return {yes: true, why: 'the dungeon is near enough and near the Company\'s level'}; }
  if (C.k === 'caravan' && Ch.purse === 'Save') return {yes: true, why: 'the merchant pays well, and the Purse is set to save'};
  return {yes: true, why: C.k === 'hold' ? `the town is near enough to hold, and ${asks}` : `it is near enough, and ${asks}`};
}
/* the least odds the Steward joins a hunt at, by temperament (a Careful Charter never: above 1) */
export const HUNT_BAR = {Bold: .4, Steady: .55, Careful: 2};
/* once an hour (sim/together.js togetherHour): under THE STEWARD'S CALL an ally's open call is answered */
export function stewardCallsHour(g, T, answerCall, callWord){
  if (callsMode(g) !== 'steward') return null; const C = (T.calls || []).find(c => !c.answer && !c.back); if (!C) return null;      /* (never one you took back: 439) */
  const Q = stewardSquad(g, C);      /* the strongest squad that can be there in time goes first; the Company by the rules below only when none can (411) */
  if (Q){ const why = answerCall(g, C.n, true, 'steward', {squad: Q.id});
    if (!why){ const said = {n: C.n, k: C.k, name: C.name, yes: true, why: Q.why, squad: Q.name, day: dayNo(g), at: g.clock || 0}; T.said = (T.said || []).concat([said]).slice(-8);
      feed(g, `The Steward answers ${C.name}'s call (${callWord[C.k]}) for you: he sends ${mid(Q.name)}, as ${mid(Q.why)}.`, {rival: C.id, call: true, good: true}); return said; } }
  const S = stewardWould(g, C), why = answerCall(g, C.n, S.yes, 'steward');
  const said = {n: C.n, k: C.k, name: C.name, yes: S.yes && !why, why: why || S.why, day: dayNo(g), at: g.clock || 0};
  T.said = (T.said || []).concat([said]).slice(-8);
  feed(g, `The Steward answers ${C.name}'s call (${callWord[C.k]}) for you: ${said.yes ? 'yes' : 'no'}, as ${said.why}.`, {rival: C.id, call: true, good: said.yes});
  return said; }
/* an answer of his kept and said (the waiting room's hunts and joint runs too) */
export function noteSaid(g, T, said){ T.said = (T.said || []).concat([said]).slice(-8); return said; }
/* the last few answers he gave, for the sheets */
export const stewardSaid = g => (((g.realm || {}).together || {}).said || []).slice().reverse();
export const CALLS_TIPS = {
  callsMode: {title: 'Other guilds\' calls', what: 'Who answers when another guild calls on the «G»: a town to hold against the Cult, a caravan to ride with.', forWhat: 'ASK ME: every call waits for your answer. THE STEWARD\'S CALL: he answers within the hour and says what he chose and why.',
    how: 'GUILD, THE CHARTER, WORK, CALLS. For a town, a caravan or the firebreak he sends the strongest squad that can be there in time, never more than half the guild away at once, else the Company. Under his call he also joins hunts at fair odds (never under Careful) and joint runs near the Company\'s level, never over your pick, a quest you pursue, the hall\'s defence or the wounded.', page: 'together'},
  jointRaid: {title: 'A joint raid on the hall', what: 'Two or three guilds that count the «G» a Rival or a Nemesis riding on the hall together, each warband from its own home.', forWhat: 'A rare, hard raid from rank C: what they take is shared among them by heads.',
    how: 'You are warned a day ahead at least. Keep guards on post and the vault locked; the Steward calls squads home and allies ride in to hold the hall, as for any raid.', page: 'raiding'},
  callsList: {title: 'CALLS', what: 'Every call on the «G» in one list: other guilds\' calls to hold a town or ride with a caravan, the waiting room\'s hunts, giants and joint runs, the Hollow Rifts open and a guild raid.', forWhat: 'To see at a glance what wants the Company now, what would be useful, and what cannot be done yet and why.',
    how: 'GUILD, then CALLS (or HEROES, FINDER, THE WAITING ROOM). Tap a row for its card and its buttons. The head says what the Steward would choose and why.', page: 'together'},
  callsNow: {title: 'Needs you now', what: 'A call waiting for your answer, with the hours it waits, or a joint run of yours with every party ready.', forWhat: 'What lapses if nobody answers it.', how: 'Tap it for ANSWER THE CALL or NOT THIS TIME (or SET OUT). Under THE STEWARD\'S CALL he answers within the hour.', page: 'together'},
  callsUseful: {title: 'Useful now', what: 'What the Company could join or go to now: a hunt or joint run in reach, a Rift open, a guild raid it could plan.', forWhat: 'Worth a look before it sets out or closes.', how: 'Tap it for JOIN WITH THE COMPANY, GO HERE NEXT or PLAN THE RAID.', page: 'together'},
  callsRest: {title: 'The rest', what: 'What the guild is in already, or what only a squad or a hero sent could join.', forWhat: 'To follow what is in hand.', how: 'Tap it for its card: LEAVE, SEND A SQUAD, SEND HEROES or SHOW ON MAP.', page: 'together'},
  callsCannot: {title: 'Cannot yet', what: 'What the guild cannot answer now, each with why: too far, the Company busy or wounded, a rank not reached.', forWhat: 'So nothing is a mystery.', how: 'Its line says what would open it: a rank, the Company at rest, a road, a Charter switch.', page: 'together'},
  openCall: {title: 'A guild\'s call', what: 'A guild that counts the «G» Neutral or better (no ally) asks for help: a town to hold against the Cult, or a caravan to escort with them.', forWhat: 'Answered, their standing with the guild warms a little, and the town or the merchant\'s fee is the Company\'s as for an ally\'s call.',
    how: 'In CALLS: ANSWER THE CALL or NOT THIS TIME. It waits there (no card), a few come a week from rank C; turning one down or letting it lapse costs nothing more.', page: 'together'},
  allyDefend: {title: 'Allies holding the hall', what: 'When raiders are scouted, an ally whose party is home and can be at the hall in time sends two to four to hold it with the guild.', forWhat: 'More hands at the gate, never the raiders\' own allies.', how: 'Swear pacts on ALLIES and answer their calls; they come of themselves.', page: 'together'}};

