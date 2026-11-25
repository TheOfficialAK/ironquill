/* RECENT, read and taken up again (iq-m5-334z; the record itself is sim/recent.js). For each entry: is it still open (a no
   the player may change while the thing is around), answered (a yes or a choice, kept to read), passed (the thing went,
   with why: once passed, always passed), or a passing note to read again. TAKE IT UP NOW (takeUp) puts the card back as it
   stood, so the answer is given through the system's own answer function exactly as it would have been then:
   - a great beast let go: until another guild goes after it (a hunt posted or tried) or it is gone;
   - a quest turned down: until its giver gives up waiting (the offer's own lapse), or its place or giver is gone;
   - an epic answered NOT YET: any time it is still offered;
   - another guild's request, an ask for a hand, a pact or an ally's call declined: while they still ask (their time,
     their run not gone ahead, the guild still standing); a turn-down's small cost in standing or warmth is given back;
   - the Steward's raid or a truce: while the question would still stand;
   - a forward camp: while the Company still stays in that town; a new seat answered LATER: while the seat is open;
   - a giant beyond the lair and a quest's choice: nothing to take up (every answer went in), kept to read;
   - the passing notes: read again.
   Everything here reads the guild but for takeUp, which only puts back what the answer took away; no random draws.
   The policing: tools/police/recent334z.mjs. */
import { fixRecent, recentList, NOTE_KINDS, RECENT_KINDS, RECENT } from './recent.js';
import { onDay } from './calendar.js';
import { DAY, HOUR, dayNo } from './realm.js';
import { placeById } from './world.js';
import { beastById, fixBeasts, BEAST, askWords, giantWords } from './beasts.js';
import { fixCompany, seatsFor, stewardSeat, pathBetween, legHours } from './company.js';
import { EPICS, fixEpics, epicEntries } from './epic.js';
import { questEntry, lifeQ, questAsk } from './questlog.js';
import { personById } from './life.js';
import { askById, picksFor } from './finder.js';
import { fixTogether, pactOf, openCall, TOG } from './together.js';
import { fixWar, rivalById } from './warband.js';
import { theCamp } from './camps.js';

const Hn = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR);
const dayOf = t => Math.floor((t || 0)/DAY) + 1;
const when = (g, t) => onDay(dayOf(t), g);
const rival = (g, id) => rivalById(g, id);
const popHist = (q, n) => { if (q && q.hist && n > 0) q.hist.splice(Math.max(0, q.hist.length - n), n); };

/* a card waiting for the player now (one card at a time: nothing is put back over another) */
export function cardUp(g){ const R = g.realm || {}, B = R.beasts || {}, E = R.epics || {}, W = R.war || {}, T = R.together || {};
  return !!((R.campAsk && !R.campAsk.answer) || (R.seatAsk && !R.seatAsk.answer) || (E.ask && !E.ask.answer) || questAsk(g) || B.ask || (B.giant && !B.giant.answer) || T.offer || openCall(g) || W.ask); }

/* each kind: live(g, e) null while it may be taken up again, else why it passed; open(g, e) the line while open;
   wait(g, e) why it cannot be put back just now (not passed); put(g, e) puts it back, returns {say, open} */
const KIND = {
  beast: {
    live(g, e){ const b = beastById(g, e.ref.id); if (!b) return 'It has left the realm.';
      if (b.gone) return b.gone.by ? `Brought down by ${b.gone.by} on ${onDay(b.gone.day, g)}.` : `It was gone by ${onDay(b.gone.day, g)}.`;
      if ((b.tries || 0) > (e.ref.tries || 0) || b.claim) return 'Another guild has gone after it since.';
      if (b.hunted) return 'The guild hunts it now.'; return null; },
    open: () => 'You may hunt it after all, until another guild goes after it.',
    wait(g){ const B = fixBeasts(g); return B.hunt ? 'The guild has a hunt in hand already.' : null; },
    put(g, e){ const B = fixBeasts(g), b = beastById(g, e.ref.id), t = g.clock || 0, T = g.realm.trip, from = (T && T.place) || 'hall', path = pathBetween(from, b.near, g), h = path ? legHours(g, path) : (e.ref.ask || {}).hours || 0;
      B.ask = Object.assign({}, e.ref.ask, {id: b.id, at: t, until: t + BEAST.ask*DAY, hours: Math.round(h), from}); b.passed = false; b.offered = dayNo(g);
      return {say: 'The card for the beast is back: answer it again.'}; }},
  epic: {
    live(g, e){ const E = fixEpics(g), id = e.ref.id; if (!EPICS[id]) return 'That journey is gone.'; if (E.done[id]) return 'The journey is done.';
      if ((E.on && E.on.id === id) || (E.go && E.go.id === id)) return 'The Company has taken it on since.';
      const en = epicEntries(g).find(x => x.epic === id); return en && (en.state === 'offered' || en.state === 'accepted') ? null : 'It is no longer offered.'; },
    open: () => 'Still offered: you may take it on whenever you like.',
    wait(g){ const E = fixEpics(g); return E.on ? 'The Company is on another journey.' : E.go ? 'The Company is making for another journey.' : null; },
    put(g, e){ const E = fixEpics(g); if (e.ref.said) E.said[e.ref.id] = Object.assign({}, e.ref.said); E.ask = {id: e.ref.id, at: g.clock || 0}; return {say: 'Osric asks again: answer his card.'}; }},
  quest: {
    live(g, e){ const key = e.ref.key; if (key.startsWith('arc:')){ const en = questEntry(g, key); return !en ? 'It is gone from the quest book.' : en.state === 'offered' ? null : 'It was taken up since.'; }
      const q = lifeQ(g, key); if (!q) return 'It is gone from the quest book.';
      if (q.state !== 'dropped' || q.why !== 'you turned it down') return q.state === 'offered' ? null : 'It was settled since.';
      if (Hn(g) > (q.until || 0)) return `Its giver gave up waiting on ${when(g, (q.until || 0)*HOUR)}.`;
      if (!placeById(q.place)) return 'The place that asked has moved on.'; if (q.giver && !personById(q.giver)) return 'The one who asked is gone.'; return null; },
    open(g, e){ const q = lifeQ(g, e.ref.key); return q && q.until != null ? `You may take it up after all, until its giver gives up waiting on ${when(g, q.until*HOUR)}.` : 'It stays in the quest book: take it up whenever you like.'; },
    wait: () => null, sheet: true,
    put(g, e){ const q = lifeQ(g, e.ref.key);
      if (q && q.state === 'dropped'){ q.state = 'offered'; delete q.why; delete q.end; const B = q.beats || []; if (B.length && /turns it down/.test(B[B.length - 1].text)) B.pop(); }
      return {say: 'It is offered again: take it up on its card.', open: {k: 'quest', key: e.ref.key}}; }},
  request: {
    live(g, e){ const Q = e.ref.Q, q = rival(g, Q.from); if (!q || !q.alive) return 'That guild is no more.';
      if ((g.clock || 0) >= (Q.until || 0)) return e.by === 'charter' ? 'The Charter answered when its time ran out; they have stopped asking.' : `They stopped asking on ${when(g, Q.until)}.`;
      if (Q.kind === 'finder'){ const A = askById(g, Q.ask); if (!A || A.taken || (g.clock || 0) >= A.until || q.trip) return 'Their run has gone ahead without us.'; }
      return null; },
    open: (g, e) => `They still ask, until ${when(g, e.ref.Q.until)}.`,
    wait(g){ return g.realm.request ? 'Another request waits for your answer first.' : null; }, sheet: true,
    put(g, e){ const Q = Object.assign({}, e.ref.Q), q = rival(g, Q.from);
      if (Q.kind === 'finder'){ const A = askById(g, Q.ask), p = A ? picksFor(g, A) : []; if (!p.length) return {say: 'Nobody of ours fits their ask now.', fail: true};
        Q.picks = p.slice(0, 6); if (!Q.picks.includes(Q.hero)) Q.hero = Q.picks[0]; if (q) q.pfAsk = e.ref.pfAsk || 0; }
      if (q){ q.stand = Math.max(-100, Math.min(100, (q.stand || 0) - (e.ref.stand || 0))); popHist(q, e.ref.hist || 0); }      // (the turn-down's cost given back: as if it had not been said)
      g.realm.request = Q; return {say: 'Their request is back: answer it again.', open: {k: 'request'}}; }},
  pact: {
    live(g, e){ const O = e.ref.O, q = rival(g, O.id); if (!q || !q.alive) return 'That guild is no more.'; if (pactOf(g, O.id)) return 'A pact with them is sworn.';
      if ((g.clock || 0) >= O.until) return `Their offer lapsed on ${when(g, O.until)}.`; return null; },
    open: (g, e) => `Their offer stands until ${when(g, e.ref.O.until)}.`,
    wait(g){ const T = fixTogether(g); return T.offer ? 'Another offer of a pact waits first.' : T.pacts.length >= TOG.max ? `The guild holds ${TOG.max} pacts: end one on ALLIES first.` : null; },
    put(g, e){ const T = fixTogether(g), O = e.ref.O, q = rival(g, O.id); T.offer = Object.assign({}, O);
      if (e.ref.decl == null) delete T.decl[O.id]; else T.decl[O.id] = e.ref.decl;
      if (q && q.hist && q.hist.length && /turned down/.test(q.hist[q.hist.length - 1].text)) q.hist.pop();
      return {say: 'Their offer is back: answer it again.'}; }},
  call: {
    live(g, e){ const C = e.ref.C; if (!pactOf(g, C.id)) return 'The pact with them is ended.'; if ((g.clock || 0) >= C.until) return `The call passed on ${when(g, C.until)}.`; return null; },
    open: (g, e) => `The call stands until ${when(g, e.ref.C.until)}.`,
    wait(g){ return openCall(g) ? 'Another call waits first.' : null; },
    put(g, e){ const T = fixTogether(g), C = Object.assign({}, e.ref.C, {answer: null}), P = pactOf(g, C.id), q = rival(g, C.id);
      if (P){ P.warm -= e.ref.warm || 0; if (e.ref.cool == null) delete P.cool; else P.cool = e.ref.cool; }      // (the warmth a no cost, given back)
      if (e.ref.cultSet){ if (e.ref.cult) T.cult = Object.assign({}, e.ref.cult); else T.cult = null; }
      if (q && q.hist && q.hist.length && /would not answer/.test(q.hist[q.hist.length - 1].text)) q.hist.pop();
      const L = T.log || [], z = L[L.length - 1]; if (z && z.k === 'declined' && z.id === C.id) L.pop();
      T.calls.push(C); return {say: 'Their call is back: answer it again.'}; }},
  raid: {
    live(g, e){ const A = e.ref.A, q = rival(g, A.id); if (!q || !q.alive) return 'That guild is no more.';
      if ((g.clock || 0) >= A.until) return e.by === 'charter' ? 'The Charter answered when its time ran out.' : `The moment passed on ${when(g, A.until)}.`; return null; },
    open: (g, e) => `The question stands until ${when(g, e.ref.A.until)}.`,
    wait(g){ const W = fixWar(g), RR = g.realm.raids || {}; return W.ask ? 'Another question waits first.' : W.band ? 'The warband is out already.' : RR.plan || RR.live ? 'The hall is threatened.' : null; },
    put(g, e){ const W = fixWar(g), A = e.ref.A; W.ask = Object.assign({}, A);
      if (A.kind === 'truce'){ if (e.ref.count) W.count[A.id] = Object.assign({}, e.ref.count); if (e.ref.rec > 0) W.record.splice(Math.max(0, W.record.length - e.ref.rec), e.ref.rec); }
      return {say: 'The question is back: answer it again.'}; }},
  camp: {
    live(g, e){ const A = g.realm.campAsk; if (!A || A.place !== e.ref.place || A.stay !== e.ref.stay) return 'The Company has moved on from there.';
      const C = theCamp(g); if (C && C.place === e.ref.place) return 'A camp stands there now.'; return A.answer === 'no' ? null : 'Answered since.'; },
    open: () => 'While the Company stays in that town.',
    wait: () => null,
    put(g){ const A = g.realm.campAsk; A.answer = null; const L = g.realm.orders || [], z = L[L.length - 1]; if (z && z.k === 'camp' && z.place === A.place && !z.yes) L.pop();
      return {say: 'The question is back: answer it again.'}; }},
  seat: {
    live(g, e){ const Q = g.realm.seatAsk; if (!Q || Q.seat !== e.ref.seat) return 'A newer seat has been offered since.';
      if (fixCompany(g).members.length >= seatsFor(g)) return 'The seat has been filled.'; return Q.answer === 'later' ? null : 'Answered since.'; },
    open: () => 'The seat is still open.',
    wait: () => null,
    put(g){ const Q = g.realm.seatAsk, C = fixCompany(g); if (!Q.n || !g.heroes[Q.n] || C.members.includes(Q.n)){ const s = stewardSeat(g); Q.n = s ? s.n : null; Q.why = s ? s.why : ''; }
      Q.answer = null; return {say: 'The Steward asks again: answer his card.'}; }},
};
KIND.finder = KIND.request; KIND.truce = KIND.raid;
/* the kinds that are only kept to read (every answer went in): why, for the sheet and the report */
export const READ_ONLY = {giant: 'Every answer to it was a way to fight it, so there is nothing to change.', fork: 'A choice made cannot be made again: what came of it is in the quest\'s story.'};
export const reopenable = k => !!KIND[k];

/* an entry's state: {group: 'open' | 'answered' | 'passed' | 'note', why, can (TAKE IT UP NOW may be pressed now), wait} */
export function recentState(g, e){
  if (NOTE_KINDS.includes(e.k)) return {group: 'note', why: null, can: false};
  if (e.passed) return {group: 'passed', why: e.passed, can: false};
  if (e.re) return {group: 'answered', why: `Taken up again on ${when(g, e.re)}.`, can: false};
  if (!e.no || !KIND[e.k]) return {group: 'answered', why: READ_ONLY[e.k] || null, can: false};
  const K = KIND[e.k], gone = K.live(g, e); if (gone){ e.passed = gone; return {group: 'passed', why: gone, can: false}; }      // (latched: once passed, always passed)
  const wait = K.wait(g, e) || (!K.sheet && cardUp(g) ? 'Another card waits for your answer first.' : null);
  return {group: 'open', why: K.open(g, e), can: !wait, wait}; }
/* TAKE IT UP NOW: {ok, say, open} (open: a sheet to show, else the card comes back over the map) */
export function takeUp(g, n){ const e = recentList(g).find(x => x.n === n); if (!e) return {ok: false, say: 'That card is gone from RECENT.'};
  const S = recentState(g, e); if (S.group !== 'open') return {ok: false, say: S.why || 'There is nothing to take up again.'};
  if (S.wait) return {ok: false, say: S.wait};
  const r = KIND[e.k].put(g, e); if (r.fail) return {ok: false, say: r.say};
  e.re = g.clock || 0; return {ok: true, say: r.say, open: r.open || null}; }

/* the sheet's groups, newest first: {open, answered, passed, notes}, each [{e, S}] */
export function recentGroups(g){ const out = {open: [], answered: [], passed: [], notes: []};
  for (const e of recentList(g).slice().reverse()){ const S = recentState(g, e); (S.group === 'note' ? out.notes : out[S.group]).push({e, S}); }
  return out; }
/* the head: {title, body} */
export function recentHead(g){ const G = recentGroups(g), n = G.open.length, all = recentList(g).length;
  if (!all) return {title: 'NOTHING HERE YET', body: 'Every card the game puts before you, and the notes worth reading again, are kept here once they have been answered or seen.'};
  if (n) return {title: `${n === 1 ? 'ONE' : n} STILL OPEN · YOU MAY TAKE ${n === 1 ? 'IT' : 'THEM'} UP AGAIN`, body: `A no you gave, or one the Steward gave while you were away, can be changed while the thing is still around: tap it, then TAKE IT UP NOW.`};
  return {title: 'NOTHING TO TAKE UP AGAIN', body: 'What was answered, what has passed and why, and the notes, newest first.'}; }
/* who answered, in words */
export const BY_WORD = {you: 'you', steward: 'the Steward', charter: 'the Charter'};
export const answerLine = e => /^NO ANSWER/.test(e.ans || '') ? 'Nobody answered it before it lapsed.' : e.ans ? `${e.by ? (e.by === 'you' ? 'You' : e.by === 'steward' ? 'The Steward' : 'The Charter') + ' answered' : 'Answered'}: ${e.ans}.` : null;
/* the policing's eyes */
export function recentFaults(g){ const out = [], Q = fixRecent(g); if (!Q) return out; const L = Q.list;
  if (L.length > RECENT.keep) out.push(`RECENT keeps ${L.length} entries, past its bound`);
  for (const e of L){ if (!RECENT_KINDS[e.k]) out.push(`an entry of unknown kind ${e.k}`); if (!e.title) out.push(`entry ${e.n} has no title`); }
  return out; }
export { RECENT_KINDS };
