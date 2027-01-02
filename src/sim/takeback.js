/* Taking a choice back (iq-m5-439, the user, 26 Dec: "any choice type of button should be a toggle in case i want to undo
   what i selected like calling for help or something as long as its not an instant type of thing"). Every choice that
   plays out later says here whether it is on and what taking it back does. Each function below reads only, and returns
   null while the choice is not on, else {why, say, go}: why it is too late (null while it can be undone), say what is given
   back and what isn't (shown under the button before he taps, view/takeback.js), go() to do it.
   The rules: nothing paid is lost while nothing was used of it; whoever is on the road turns where they stand and walks;
   nothing is gained by tapping on and off; the Steward does not make the same choice again by himself. */
import { wordAhead, giveWord } from './roadword.js';
import { HOUR, dayNo, siteById } from './realm.js';
import { placeById } from './world.js';
import { placeName, setNext } from './company.js';
import { changeDest, changeWhy, CO_HOME } from './trip.js';
import { bound, sendWhy, othersComing, sightState, sightAsk } from './sightasks.js';
import { raidCall } from './raidcall.js';
import { fixSquads, recall, squadAt } from './squads.js';
import { fixTown } from './town.js';
import { cultWarned } from './cultwarn.js';
import { wayBack, homeFrom, huntTripOf } from './squadway.js';
import { fixBeasts, beastById, beastName } from './beasts.js';
import { huntHang } from './hunts.js';
import { declined, pactOf } from './together.js';
import { fixLoans, loanAt } from './loans.js';
import { legAt, reversePath } from './travel.js';
import { fixForge, refundJob, fixComm, MASTERS, SKY_NEED } from './forge.js';
import { fixCouriers, giveBack } from './couriers.js';
import { fixSvc } from './services.js';
import { spend } from './ledger.js';
import { fixTreasury, treRefund, leaveBe } from './treasury.js';
import { FORT_WORD } from './warchest.js';
import { fixQlog, lifeQ } from './questlog.js';
import { refundProject, ROOMS } from './hall.js';
import { ASKS, asksNow } from './allyasks.js';
import { does, says, its } from './squadnames.js';
import { poss, fixWar } from './warband.js';
import { the } from './words.js';
import { whole } from './numfmt.js';

/* forge: the share of a job's work it may still be stopped in; room: the days of building; again: the days
   a second yes taken back from the same guild counts as a no in */
export const BACK = {forge: .25, room: .5, again: 28};
const now = g => g.clock || 0;
const trip = g => g.realm && g.realm.trip;
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const squad = (g, id) => id == null ? null : fixSquads(g).list.find(q => q.id === id) || null;
const hoursW = h => { const n = Math.max(1, Math.round(h)); return `${n} hour${n === 1 ? '' : 's'}`; };
const onRoad = g => { const T = trip(g); return !!(T && (T.phase === 'out' || T.phase === 'back')); };

/* ---------------------------------------------------------------- the Company called home against monsters */
const stands = (g, id) => !!(id && id !== 'hall' && (placeById(id) || (siteById(id) && !siteById(id).gone)));
/* the call that is on: a stirring dungeon's, its horde's, or the beast's at the gate */
function coOn(g){ const R = (g.realm || {}).raids || {}, P = R.plan, S = (R.mon || {}).stir;
  if (P && P.beast) return P.ask && P.ask.ans === 'come' ? {P, gate: true} : null;
  if (P && P.mon) return P.co ? {P} : null;
  return S && S.co ? {S} : null; }
export function companyBack(g){ const O = coOn(g); if (!O) return null; const R = g.realm, T = trip(g), was = (R.coCall || {}).was || {};
  const to = onRoad(g) && stands(g, was.to) ? was.to : null, foe = O.gate ? O.P.horde.master : 'the horde';
  const why = R.raids.live ? 'The fight has begun.' : null;
  const inside = T && T.phase === 'delve';
  return {why, say: `${to ? `It turns round where it is and makes for ${placeName(to)} again.` : onRoad(g) ? 'It walks on to the hall, then goes where you or the Steward send it.' : inside ? 'It finishes its dungeon and goes on as it was.' : 'It is free to leave the hall again.'} A fare already paid is not given back. You can call it again.`,
    go(){ if (why) return why; delete R.coCall;
      if (O.gate) O.P.ask.ans = 'stay'; else (O.P || O.S).co = false;
      const P = O.P, A = P && P.read;
      if (T){ if (T.change && T.change.place === 'hall') T.change = was.change && was.change.at > now(g) ? was.change : null;
        if (T.why === CO_HOME && T.phase === 'out'){ T.why = null;
          if (to){ R.next = {place: to, quest: was.quest || undefined, set: now(g)}; changeDest(g, to); } } }
      if (was.next && (stands(g, was.next.place) || was.next.place === 'hall')) R.next = was.next; else if (to && R.next && R.next.place === to) R.next = null;
      feed(g, `You take back the call: the Company carries on, and those at home will meet ${foe} without it.`);
      if (A && A.coAdd){ A.now -= A.coAdd; delete A.coAdd; }
      else if (A && A.co){ P.again = A.called; P.read = null; raidCall(g, P, recall); }      /* (weighed again at once, so more squads can still be home in time) */
      return null; }}; }

/* ---------------------------------------------------------------- the Company sent to a sight (sim/sightasks.js) */
/* SEND THE COMPANY on a sight's card: its next stop while it rests or is in a dungeon, a turn on the road; why not, or null */
export function sendToSight(g, S){ const why = bound(g, S) ? 'The Company is bound for it already.' : sendWhy(g, S); if (why) return why; const T = trip(g), R = g.realm, road = onRoad(g) && !othersComing(g);
  const sent = {id: S.id, was: {next: R.next || null, change: T.change || null, to: T.phase === 'out' ? T.dest || T.site : T.phase === 'back' ? 'hall' : T.phase === 'home' ? T.place || 'hall' : null, quest: T.quest || null}};
  if (road){ const r = changeDest(g, S.near, S.id); if (r !== 'ok' && r !== 'later') return r; } else { setNext(g, S.near, true); R.next.sight = S.id; }      /* (mine: your word, before a hunt in hand) */
  sightState(g).sent = sent; return null; }
export function sightBack(g, S){ const at = bound(g, S), S0 = sightState(g), O = S0.sent; if (!at || !O || O.id !== S.id) return null; const R = g.realm, T = trip(g), w = O.was;
  const to = at !== 'road' ? null : stands(g, w.to) || w.to === 'hall' ? w.to : 'hall', why = at === 'there' ? 'The Company is there now.' : to ? changeWhy(g, to) : null;
  return {why, say: to ? `It turns where it stands and makes for ${placeName(to)}. A fare already paid is not given back.` : 'It goes on as it was going to.',
    go(){ if (why) return why; if (at === 'change'){ if (w.change) T.change = w.change; else delete T.change; }
      else if (to){ if (w.quest) R.next = {place: to, quest: w.quest, set: now(g)}; const r = changeDest(g, to); if (r !== 'ok' && r !== 'later') return r; }
      R.next = w.next && w.next.place !== to && (stands(g, w.next.place) || w.next.place === 'hall') ? w.next : null;
      delete S0.sent; const N = sightAsk(g, S); if (N) N.q.went = true;      /* (the Steward does not send it there again himself) */
      if (at === 'next') feed(g, `You take back the word: the Company does not go to ${S.name.replace(/^The /, 'the ')}.`); return null; }}; }

/* ---------------------------------------------------------------- a squad you called back, sent on again */
const len = p => { let s = 0; for (let i = 1; i < (p || []).length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; };
/* how far along its old road it stands (its length's share), or null when it is back past where that road began */
function backOn(g, q){ const T = q.trip, A = squadAt(g, q), l0 = T.back0 ? len(T.back0.pts) : 0, l = len(T.was.path); if (!A || !l) return null;
  const x = (len(T.path)*(T.f0 || 0)*(1 - A.f) - l0)/l; return x > 0 ? Math.min(1, x) : null; }
/* called back by your own hand (the Muster board): marked, so only yours can be undone */
export function callSquadBack(g, q){ if (!q || !q.trip) return false; recall(g, q); q.trip.turnBy = 'you'; return true; }
export function squadBack(g, q){ const T = q && q.trip; if (!T || T.turnBy !== 'you' || !(T.recalled || T.callHome)) return null; const t = now(g);
  const out = !T.bring || (!T.recalled && ((g.realm.bring || {}).picks || []).includes('sq' + q.id)) ? null : 'It is no longer asked along there.', S0 = ((g.realm.raids || {}).mon || {}).stir;
  if (!T.recalled) return {why: out, say: `${says(q.name, 'keeps')} to ${its(q.name)} own plans once this work is done.`, go(){ if (out) return out; delete T.callHome; delete T.turnBy; feed(g, `${says(q.name, 'carries')} on as it was: you take back the call home.`, {squad: q.id}); return null; }};
  const x = T.was ? backOn(g, q) : null, dest = T.dest || T.site, D = Math.max(1, T.arrive - T.start); let a = 0, b = 1, d = 0;
  if (x != null){ for (let i = 0; i < 40; i++){ const m = (a + b)/2; if (legAt(T.legs, m).l < x) a = m; else b = m; } d = t - (T.start + b*D); }
  const arr = T.arrive + d, U = fixTown(g).urgent, night = T.hold || T.callK === 'hold', R = (g.realm && g.realm.together) || {}, S = T.call != null ? R[CALLK[T.callK]] : null;
  const open = S && S.id === T.ally && (S.squad === q.id || (S.squad == null && (T.callK === 'hold' ? S.by === 'ally' : !S.set)));      /* (its ally has not begun without it, nor has anybody else gone: sim/callsquads.js callGone) */
  const why = q.raidCall ? 'The Steward needs it at the hall now.' : out ? out : T.hunt ? 'Its place in the hunt is gone: add it again on the hunt\'s own page.' : T.call != null && !open ? 'The call it was riding to is over, or others have gone.'
    : x == null ? 'It is too near home now to turn again.' : T.site && !(siteById(T.site) && !siteById(T.site).gone) ? 'That dungeon is gone.' : night && arr > T.done - (T.hold ? 2*HOUR : 0) ? 'It can no longer be there before the night.'
    : T.stir != null && !(S0 && S0.site === T.site) ? 'Its monsters have marched already.' : T.stir != null && arr + T.done - T.arrive > Math.max(S0.at, g.realm.raids.protectUntil || 0) ? 'It can no longer be through it before they march.' : T.stir != null && fixSquads(g).list.some(z => z !== q && z.trip && z.trip.site === T.site && !z.trip.recalled) ? 'Another squad has it in hand.'
    : T.urgent && !(U && t + (T.done - T.arrive) + arr - t < U.until) ? 'It can no longer be through it in time.' : null;
  return {why, say: `It turns round where it stands and makes for ${placeName(dest)} again, about ${hoursW((arr - t)/HOUR)} away.`,
    go(){ if (why) return why; const w = T.was;
      Object.assign(T, {path: w.path, start: T.start + d, arrive: arr}); if (night) T.end = w.end; else { T.done += d; T.end = w.end + d; } if (T.viaAt != null) T.viaAt += d;
      for (const k of ['recalled', 'turn', 'f0', 'was', 'turnBy', 'callHome', 'gone']) delete T[k];
      if (S && S.squad == null){ S.squad = q.id; if (T.callK === 'hold') S.by = 'squad'; else S.set = true; }
      feed(g, `${says(q.name, 'turns')} round again for ${placeName(dest)}: you take back the call home.`, {squad: q.id}); return null; }}; }

/* a squad sent to work it can still be called off: it turns home where it stands */
const canTurn = (g, q) => !!(q && q.trip && !q.trip.recalled && now(g) < q.trip.arrive && wayBack(g, q));

/* ---------------------------------------------------------------- your yes to an ally's call */
/* the call answered on a state (sim/together.js: T.cult, T.caravan, T.fire): k its kind */
const CALLK = {hold: 'cult', caravan: 'caravan', firebreak: 'fire'};
export function callBack(g, k){ const T = g.realm && g.realm.together, key = CALLK[k], S = T && T[key]; if (!S || (k === 'hold' && !['squad', 'both'].includes(S.by))) return null;
  const C = S.call || null, id = S.id, P = pactOf(g, id), name = S.name || (C && C.name) || 'They', q = squad(g, S.squad), t = now(g), Tr = trip(g), flag = k === 'hold' ? 'hold' : k === 'caravan' ? 'caravan' : 'fire', dest = k === 'hold' ? S.place : k === 'caravan' ? S.to : 'greyhedge';
  const last = (T.backs || {})[id], twice = last != null && dayNo(g) - last < BACK.again, still = !!(C && t < C.until);
  const why = S.squad != null ? (!q || !q.trip || q.trip.call == null || q.trip.recalled ? null : canTurn(g, q) ? null : `${does(q.name, 'is') === 'are' ? 'They are' : 'It is'} there already, beside ${name}.`)
    : k === 'hold' ? (Tr && Tr.phase === 'home' && Tr.place === dest ? 'The Company is in the town already, beside them.' : null) : S.set ? 'The Company is on the road with them already.' : null;
  const who = q ? `${q.name.replace(/^./, c => c.toUpperCase())} ${does(q.name, 'turns')} for home.` : Tr && Tr.phase === 'out' && (Tr.dest || Tr.site) === dest ? 'The Company finishes this road, then goes where you or the Steward send it.' : 'The Company stays free for other work.';
  return {why, say: `${who} ${still ? `${poss(name)} call waits under CALLS again, to answer another way.` : `${name} will go on without you.`} ${twice ? 'You took one back from them not long ago, so this cools the pact as a no would.' : 'No hard feelings this time; a second within four weeks would cool the pact.'}`,
    go(){ if (why) return why; const R = g.realm; T.backs = Object.assign({}, T.backs, {[id]: dayNo(g)});
      if (q && q.trip && q.trip.call != null){ recall(g, q, `the «G» takes back its help for ${name}`); q.trip.gone = true; }
      if (R.next && R.next[flag]) R.next = null;
      if (still){ T.calls.push(Object.assign({}, C, {answer: null, back: true})); T[key] = null; }
      else T[key] = k === 'hold' ? {place: S.place, day: S.day, id, by: 'ally'} : null;
      if (twice && P) declined(g, id, `The «G» took back its word to them (${C ? C.k : k}).`, false);
      feed(g, `The «G» sends word to ${name}: it cannot come after all.`, {rival: id}); return null; }}; }

/* ---------------------------------------------------------------- help sent to a town the Cult falls on */
export function cultBack(g){ const W = cultWarned(g); if (!W) return null; const R = g.realm, T = trip(g), P = placeById(W.place), q = squad(g, W.squad), S = q && q.trip && q.trip.hold === W.place && !q.trip.recalled ? q : null;
  if (S){ const why = canTurn(g, S) ? null : 'It stands in the town already.'; return {why, who: S.name, say: `${says(S.name, 'turns')} for home where it stands. You can send help again while there is time.`,
    go(){ if (why) return why; recall(g, S, `you take back its help for ${P ? P.name : 'the town'}`); W.squad = null; return null; }}; }
  if (!(R.next && R.next.place === W.place && !W.noCo)) return null;
  const why = T && T.phase === 'home' && T.place === W.place ? 'The Company is in the town already.' : null;
  return {why, who: 'The Company', say: 'The Company stays free for other work. You can send help again while there is time.',
    go(){ if (why) return why; R.next = null; W.noCo = true; feed(g, `The Company does not go to ${P ? P.name : 'the town'} after all.`); return null; }}; }

/* ---------------------------------------------------------------- a squad on the urgent notice */
export function urgentBack(g){ const U = fixTown(g).urgent; if (!U) return null; const q = fixSquads(g).list.find(z => z.trip && z.trip.urgent && !z.trip.recalled); if (!q) return null;
  const why = canTurn(g, q) ? null : now(g) < q.trip.arrive ? 'No road home is known from where it is.' : 'It is inside already.';
  return {why, q, say: `${says(q.name, 'turns')} for home where it stands. The notice stays up, and no squad takes it unless you send one.`,
    go(){ if (why) return why; recall(g, q, 'you take back the urgent notice'); delete q.trip.urgent; U.off = true; return null; }}; }

/* ---------------------------------------------------------------- a whole hunt */
export function huntBack(g){ const B = fixBeasts(g), H = B && B.hunt, b = H && beastById(g, H.id); if (!H || !b) return null; const R = g.realm, T = trip(g), G0 = H.allies || [], sq = (H.called || []).map(s => squad(g, s.id)).filter(Boolean);
  const why = T && T.hunt && T.hunt.k === 'beast' ? 'The fight has begun.' : null, road = !H.noCo && T && T.phase === 'out' && T.dest === (H.dest || b.near);
  return {why, say: [sq.length === 1 ? `${says(sq[0].name, 'turns')} for home.` : sq.length ? 'The squads turn for home.' : '', road ? 'The Company finishes this road, then goes where you or the Steward send it.' : H.noCo ? '' : 'The Company stays free for other work.',
      G0.length ? `${G0.map(x => x.name).join(' and ')} came for nothing, and will be slower to join the next.` : '', 'The beast roams on, and you can hunt it again.'].filter(Boolean).join(' '),
    go(){ if (why) return why; const t = now(g);
      for (const q of sq){ if (q.huntNext && !(q.trip && q.trip.hunt)){ q.huntNext = null; continue; } const Tq = huntTripOf(q); if (canTurn(g, q)) recall(g, q, 'the hunt is called off'); else if (Tq && !Tq.recalled) homeFrom(g, q, Math.min(Tq.done, t + 2*HOUR)); }
      for (const x of G0) huntHang((((R.rivals || {}).list) || []).find(z => z.id === x.id));
      if (R.next && R.next.place === (H.dest || b.near)) R.next = null;
      B.hunt = null; b.hunted = false; b.offered = dayNo(g);      /* (its card, and the Steward, let it be for a few days; HUNT IT on its own page works at once) */
      feed(g, `The hunt for ${beastName(b)} is called off.`); return null; }}; }

/* ---------------------------------------------------------------- the forge and the masons: whole while nothing is used */
export function forgeBack(g, job){ const F = fixForge(g); if (!job || !F.queue.includes(job)) return null; const used = job.total - job.left, hot = used > BACK.forge*job.total;
  const why = hot ? 'The smiths are well into it: the materials are in the fire.' : !job.paid ? 'It was ordered before orders could be taken back.' : null;
  return {why, say: `All of it comes back: ${paidWords(job.paid)}${job.gems ? ' and the gems' : ''}. ${used > 0 ? 'Only in the first quarter of the work.' : 'The smiths have not begun.'}`, go(){ if (why) return why; refundJob(g, job); feed(g, `The forge puts by its order (${job.name}): everything paid comes back.`); return null; }}; }
export function roomBack(g){ const p = g.project; if (!p) return null; const why = p.done > BACK.room ? 'The masons are well into it: the stone is laid.' : !p.paid ? 'It was begun before works could be called off.' : null, nm = the(ROOMS[p.room].name);
  return {why, say: `All of it comes back: ${paidWords(p.paid || {})}. Only in the first hours, before the stone is laid.`, go(){ if (why) return why; refundProject(g); feed(g, `Work on ${nm} is called off before it began in earnest: everything paid comes back.`); return null; }}; }
export function paidWords(p){ const L = [p.gold ? `${whole(p.gold)} gold` : null, ...Object.entries(p.mats || {}).filter(([, n]) => n > 0).map(([k, n]) => k === 'ember' ? `${n} Ember shard${n > 1 ? 's' : ''}` : `${n} ${k}`)      /* (as the price says it, 442) */].filter(Boolean); return L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || 'nothing was paid'; }

/* ---------------------------------------------------------------- what you asked of an ally, while it is still on */
const ASKON = {borrow: 'guest', train: 'train', camp: 'campShare', ball: 'ballGuest'};
export function askBack(g, id, k){ const T = g.realm && g.realm.together, key = ASKON[k], X = key && T && T[key]; if (!X || X.id !== id) return null; const N = asksNow(g); if (k !== 'ball' && !N[{borrow: 'guest', train: 'train', camp: 'camp'}[k]]) return null;
  const fresh = X.undo && dayNo(g) === X.undo.day && !X.last && !X.drilled;
  return {why: null, say: fresh ? 'Nothing of it is used yet: you may ask it of them again at once.' : `It ends now. ${k === 'train' ? 'What the heroes learned stays.' : ''} You may ask it again when ten days are up.`.replace(/ {2,}/g, ' '),
    go(){ const P = pactOf(g, id); if (fresh){ if (T.asked) delete T.asked[id + ':' + k]; if (P && X.undo.warm != null){ P.warm -= X.undo.warm; P.shared = Math.max(0, (P.shared || 0) - 1); } undoStand(g, id, X.undo); }
      T[key] = null; feed(g, `The «G» thanks ${X.name} and calls off ${ASKS[k].word}.`, {rival: id}); return null; }}; }

const undoStand = (g, id, U) => { const q = (((g.realm.rivals || {}).list) || []).find(z => z.id === id); if (q && U.stand) q.stand = (q.stand || 0) - U.stand; };
/* ---------------------------------------------------------------- a hero lent, or sent on another guild's run */
export function loanBack(g, L){ if (!L || !fixLoans(g).includes(L) || !['rival', 'finder'].includes(L.kind) || L.phase === 'back') return null; const t = now(g);
  const why = L.phase === 'job' ? `${L.name} is in the dungeon with ${L.guild} already.` : L.phase !== 'out' ? `${L.name} is there already, waiting with ${L.guild}.` : null, gone = Math.max(1, t - L.start);
  return {why, say: `${L.name} turns round and walks home, about ${hoursW(gone/HOUR)}. ${L.guild} will manage without, and nothing is paid.`,
    go(){ if (why) return why; const P = loanAt(g, L).pt, f = legAt((L.path || {}).legs, (t - L.start)/Math.max(1, L.end - L.start)).l, seg = part(L.path, f); seg.push(P.slice(0, 2));
      if (L.undo){ const P0 = pactOf(g, L.from); if (P0 && L.undo.warm) P0.warm -= L.undo.warm; undoStand(g, L.from, L.undo); }      /* (an ally thinks of you as before you said yes) */
      Object.assign(L, {phase: 'back', off: true, to: L.home || 'hall', start: t, end: t + gone, path: reversePath(seg), res: {fell: true, won: false, gold: 0, fee: 0, xp: 0, renown: 0, hurt: 0}});
      feed(g, `${L.name} turns for home: you take back the word given to ${L.guild}.`, {col: L.col}); return null; }}; }
/* the points of a road walked so far */
function part(p, f){ const L = len(p)*f, out = []; let acc = 0; for (let i = 0; i < p.length; i++){ if (i) acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc > L) break; out.push(p[i].slice(0, 2)); } return out.length ? out : [p[0].slice(0, 2)]; }

/* ================================================================ part two: couriers, scouts, commissions, quests, works
   A fee for the road (a courier, a rider, scouts, a letter of credit) comes back too within the first hour, so a slip of
   the thumb costs nothing; after that it is spent. */
const fresh = (g, at) => now(g) - at < HOUR;
const feeWords = (g, at, n, what) => !(n > 0) ? '' : fresh(g, at) ? ` ${what} of ${whole(n)} gold comes back too, in this first hour.` : ` ${what} of ${whole(n)} gold does not come back.`;

/* a courier riding out, or a rider with pieces for the Company: it turns where it is and rides home */
function turnHome(g, c, t0, end, road){ const t = now(g), f = legAt(road.legs, Math.min(1, (t - t0)/Math.max(1, end - t0))), seg = part(road.pts, f.l), P = pointAt(road.pts, f.l), gone = Math.max(1, t - t0); seg.push(P);
  Object.assign(c, {state: 'back', off: true, start: t, leave: t, end: t + gone, back: {pts: reversePath(seg), legs: [{t0: 0, t1: 1, l0: 0, l1: 1, mode: (road.legs.find(L => L.mode !== 'camp') || {mode: 'foot'}).mode}], hours: gone/HOUR}}); }
const pointAt = (p, f) => { const L = len(p)*f; let acc = 0; for (let i = 1; i < p.length; i++){ const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (acc + d >= L && d){ const k = (L - acc)/d; return [p[i - 1][0] + (p[i][0] - p[i - 1][0])*k, p[i - 1][1] + (p[i][1] - p[i - 1][1])*k]; } acc += d; } return p[p.length - 1].slice(0, 2); };
export function courierBack(g, c){ if (!c || c.off || !fixCouriers(g).list.includes(c)) return null; const t = now(g), C = fixCouriers(g);
  const pay = () => { if (c.fee && fresh(g, c.sent != null ? c.sent : c.start)){ spend(g, -c.fee, 'couriers'); c.fee = 0; } };
  if (c.kind === 'courier' && c.state === 'out') return {why: t >= c.arrive ? 'It is in the town, buying.' : null, say: `It rides home from where it is, about ${hoursW((t - c.start)/HOUR)}. Nothing is bought yet: the town keeps its goods, and you your gold.${feeWords(g, c.start, c.fee, 'Its fee')}`,
    go(){ if (this.why) return this.why; const S = fixSvc(g);
      for (const o of c.orders) if (o.held){ delete S.taken[o.k === 'item' ? o.uid : o.key]; if (o.k === 'item' && o.snap && o.snap.it && (o.svc === 'tradepost' || (c.place === 'town' && o.svc === 'market'))) giveBack(g, c.place, o.svc, o.snap.it); }      /* (what was set aside goes back on its stall, as when the gold is short) */
      pay(); c.orders = []; c.cargo = {}; turnHome(g, c, c.start, c.arrive, c.out); if (c.by === 'steward') leaveBe(g, 'courier');
      feed(g, `The courier for ${placeName(c.place)} turns for home: you call it back.`); return null; }};
  if (c.kind !== 'rider' || c.by === 'camp' || c.state !== 'ride') return null; const n = ((c.cargo || {}).items || []).length;
  return {why: c.sent !== c.start ? 'It has ridden on after the Company, too far to call back.' : t >= c.end ? 'It is there already, waiting for the Company.' : null,
    say: `It rides home from where it is, about ${hoursW((t - c.start)/HOUR)}, and ${n === 1 ? 'the piece goes' : 'the pieces go'} back in the stash. The Steward sends no other for three days.${feeWords(g, c.start, c.fee, 'Its fee')}`,
    go(){ if (this.why) return this.why; pay(); turnHome(g, c, c.start, c.end, c.back); C.lastRider = t; feed(g, 'The rider with the Company\'s gear turns for home: you call it back.'); return null; }}; }

/* scouts sent to a rival's hall */
export function scoutsBack(g, q){ const W = fixWar(g), S = q && W.scouts[q.id], t = now(g); if (!S || S.ready || S.at <= t || S.by === 'ally') return null;
  return {why: null, say: `They come home with no report.${S.was ? ' The last report stands.' : ''}${S.fee == null ? ' Their fee does not come back.' : feeWords(g, S.sent, S.fee, 'Their fee')}`,
    go(){ if (S.fee && fresh(g, S.sent)){ W.chest = (W.chest || 0) + (S.chest || 0); if (S.fee > (S.chest || 0)) treRefund(g, S.fee - (S.chest || 0), 'raids', `Scouts to ${poss(q.name)} hall called back`); }
      if (S.was) W.scouts[q.id] = S.was; else delete W.scouts[q.id]; leaveBe(g, 'scout:' + q.id); feed(g, `The scouts sent to ${poss(q.name)} hall are called back.`, {rival: q.id}); return null; }}; }

/* a master's commission, in its first day */
export function commBack(g, c){ const L = fixComm(g); if (!c || c.done || !L.includes(c)) return null; const M = MASTERS[c.master], P = {gold: c.cost, mats: c.mats};
  const why = !c.mats ? 'It was ordered before orders could be taken back.' : now(g) - c.start >= 24*HOUR ? `${M.name} is well into it.` : null;
  return {why, say: `All of it comes back: ${paidWords(P)}${c.sky ? `, and the ${SKY_NEED} skyiron` : ''}. Only in the first day of the work.`,
    go(){ if (why) return why; treRefund(g, c.cost, 'commission', `${M.name}: the commission for ${c.hero} called off`); for (const [k, n] of Object.entries(c.mats)) g.materials[k] = (g.materials[k] || 0) + n; if (c.sky) g.materials.skyiron = (g.materials.skyiron || 0) + SKY_NEED;
      L.splice(L.indexOf(c), 1); leaveBe(g, `comm:${c.hero}:${c.slot}`); feed(g, `${M.name} puts down the piece for ${c.hero} before it is begun in earnest: everything paid comes back.`); return null; }}; }

/* a quest just taken up: handed back as it was offered, on the same terms, before anything of it is done */
const TOOK = 'You take it up.', hourOf = g => g.realm.lastHour != null ? g.realm.lastHour : Math.floor(now(g)/HOUR);
export function questBack(g, key){ const q = lifeQ(g, key); if (!q || q.state !== 'open' || q.by !== 'you' || q.wasUntil == null || q.step) return null;
  const H = hourOf(g), i = (q.beats || []).findIndex(b => b.text === TOOK), after = i < 0 ? 9 : q.beats.slice(i + 1).filter(b => !b.text.startsWith('A choice')).length; if (H - q.taken >= 24 || after || q.fork) return null;      /* (past its first day, or begun: GIVE IT UP on its card) */
  const why = (q.steps || []).some(s => s.qd && s.site) ? 'The place it leads to is found already. You can still give it up.' : H > q.wasUntil ? 'The offer has run out since. You can still give it up.' : null;
  return {why, say: 'It goes back among the offers on the same terms, and nobody thinks less of the guild. The Steward will not take it up for you.',
    go(){ if (why) return why; const Q = fixQlog(g), R = g.realm; q.beats.splice(i); Object.assign(q, {state: 'offered', until: q.wasUntil, by: null, handed: true}); for (const k of ['taken', 'ask', 'wasUntil']) delete q[k];
      if (Q.track === key) Q.track = null; if (R.next && R.next.quest === key) R.next = null; feed(g, `You hand back "${q.name}". It is still on offer.`); return null; }}; }

/* ---------------------------------------------------------------- Treasury works, until half a day into the work */
/* k the kind of work, id its place, stretch, wing, family or dungeon, sub the road's part or the work's own record */
export function workBack(g, k, id, sub){ const R = g.realm, T = fixTreasury(g), W = R.war || {}, P = placeById(id), at = P ? P.name : '', drop = (o, x) => { if (o) delete o[x]; };
  const list = (R.works || {})[id] || [], unlist = w => { const i = list.indexOf(w); if (i >= 0) list.splice(i, 1); if (!list.length) drop(R.works, id); };
  const K = {
    work: () => [sub, sub && sub.kind === 'rebuild' ? 'rebuild' : 'works', `work:${id}:${sub && sub.kind}`, `The work in ${at}`, () => unlist(sub)],
    monument: () => [sub, 'monument', 'monument:' + id, `The statue in ${at}`, () => unlist(sub)],
    chapter: () => [(R.chapters || {})[id], 'chapter', 'chapter:' + id, `The chapter house in ${at}`, () => { drop(R.chapters, id); unlist(list.find(w => w.id === 'chapter')); }],
    memorial: () => [T.memorial, 'monument', 'memorial', 'The founders\' memorial', () => { T.memorial = null; }],
    road: () => [((R.roads || {})[id] || {})[sub], 'roads', `road:${id}:${sub}`, 'The work on the road', () => { drop(R.roads[id], sub); if (!Object.keys(R.roads[id]).length) drop(R.roads, id); }],
    wing: () => [(T.wings || {})[id], 'wings', 'wing:' + id, 'The new wing', () => drop(T.wings, id)],
    seat: () => [R.seat && R.seat.site ? {cost: R.seat.paid, back: R.seat.back, done: R.seat.done} : null, 'seat', 'seat', 'The move of the seat', () => { R.seat = {site: null}; }],
    fort: () => [W.fortAt, 'fort', 'fort', W.fortAt ? FORT_WORD[W.fortAt.tier] : '', () => { W.fortAt = null; }],
    study: () => [(T.studies || {})[id], 'scholars', 'study:' + id, 'The study', () => drop(T.studies, id)],
    survey: () => [(T.surveys || {})[id], 'scholars', 'survey:' + id, 'The survey', () => drop(T.surveys, id)],
  }[k]; const [r, item, key, name, undo] = K(); if (!r || !r.back || r.opened || (k === 'fort' ? now(g) >= r.done : r.done != null)) return null; const B = r.back;
  const why = r.help ? 'The Company has worked on it already.' : now(g) >= B.until ? (k === 'study' ? 'The scholars are well into it.' : k === 'survey' ? 'The cartographer is well on the way.' : 'The builders are at work: the stone and timber are bought.') : null, kept = k === 'chapter' && r.paidDay > Math.floor(r.bought/24) + 1;
  return {why, say: `All ${whole(r.cost)} gold comes back${kept ? ', but not the keep paid since' : ''}. Only until ${k === 'survey' ? 'half a day on the road' : 'half a day into the work'}.${feeWords(g, B.at, B.fee, 'The letter\'s fee')}`,
    go(){ if (why) return why; undo(); treRefund(g, r.cost + (fresh(g, B.at) ? B.fee : 0), item, `${name} called off`); leaveBe(g, key); feed(g, `${name} is called off before the work began in earnest: the ${whole(r.cost)} gold comes back.`); return null; }}; }

/* his word on what the Company comes to on the road (sim/roadword.js): back to the Steward's choice, until they are almost there */
export function wordBack(g){ const A = wordAhead(g); if (!A || A.by !== 'you') return null; const o = A.opts.find(q => q.k === A.own); return {why: A.left <= 0 ? 'They are almost there.' : null, say: `The Steward decides again${o ? ': ' + o.label.toLowerCase() : ''}.`, go: () => giveWord(g, null)}; }
