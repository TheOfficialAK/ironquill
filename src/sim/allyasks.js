/* More with other guilds (iq-m5-344, design 9A, signed off by the user 28 Nov, all as recommended: "asks by warmth:
   Friendly lends or borrows a hero for a day; Warm trades gear or materials at fair prices and trains together a week (a
   little XP both ways); Sworn shares a forward camp, a scouting report on a rival, and comes to a guild ball. Both sides
   ask; the Steward answers by the Charter when you are away").

   A pact's warmth (sim/together.js) opens asks in three steps (ASK_TUNE.tier):
     FRIENDLY (any pact not souring)  lend: they ask for one of the guild's heroes for a day's work beside them (the hero
                                      really goes, by the roads, sim/loans.js); borrow: one of theirs comes to the hall
                                      for a day, stands the watch with the guild (counted in a raid's defence,
                                      guestDefenders) and drills with the heroes at home;
     WARM (warmth 60 and up)          trade: materials at a fair price (their worth, not the merchant's two and a half
                                      times), or the guild's spare salvage bought from it at its worth; train: a week of
                                      drill together, a little XP a day for the heroes at the hall and a level for one of
                                      theirs at the end;
     SWORN (warmth 85 and up)         camp: a forward camp shared, set up free and kept at half the cost for four weeks
                                      (sim/camps.js campCost reads campShareK); scout: their riders' report on a rival's
                                      hall, fresh and true (sim/warband.js allyReport), from rank C; ball: they come to the
                                      next Guild Ball with the guild (sim/houses.js reads allyAtBall).
   Both sides ask. Theirs come as an ally's call (T.calls with ask: true: the call card, the CALLS list, time standing still
   while the card is up), on a stream of its own after their other calls, about once a week from an ally; answered yes it
   warms the pact as any call does. Left unanswered (you were away) the Steward answers it by the Charter rather than let it
   lapse, and a no from him never cools the pact (askWould: yes or no by the Charter's temperament, Care and Purse and
   whether a hero is free). Under THE STEWARD'S CALL he answers within the hour (sim/callboard.js). The guild's own asks are
   made on ALLIES (ASK OF THEM): the ally says yes when the pact is warm enough and it has the hands, at once, and the
   pact warms a little. One ask of each kind with each ally every ASK_TUNE.again days, either way.
   Hard but fair: nobody is lost, a lent hero comes home; no renown from any of it; the XP is small. Deterministic: their
   asks on their own seeded stream, the answers by the save's state alone.
   State on g.realm.together: asked {id:k: day}, guest {id, name, hero, until} | null, train {id, name, until, day} | null,
   campShare {id, name, until} | null, ballGuest {id, name, from} | null, nextAsk (a day). */
import { rng, hashSeed } from './rng.js';
import { DAY, HOUR, dayNo, powerAt, xpNeed, gainXp, rankIndex, SITES } from './realm.js';
import { whole } from './numfmt.js';
import { starterKit } from './items.js';
import { earn, spend } from './ledger.js';
import { injured } from './hall.js';
import { MAT_PRICE, reserve } from './steward.js';
import { startLoan, lendable } from './loans.js';
import { awayNames } from './company.js';
import { touchRival } from './rivals.js';
import { allyReport, raidingOpen } from './warband.js';
import { fixTogether, pactOf, allies, shareWith, TOG } from './together.js';
import { gateShut } from './gateshut.js';

export const ASK_TUNE = {
  tier: {friendly: 0, warm: 60, sworn: 85},       // warmth each step needs (friendly: any pact not souring, TOG.warm.cool and up)
  p: .14, gap: 5, days: 1.5,                      // an ally's ask: a day's chance, days between their asks, how long its card waits
  again: 10,                                      // days before the same ask with the same ally, either way
  warm: 4,                                        // the warmth an ask of ours they grant adds (theirs answered adds a call's, TOG.warm.shared)
  guest: {hours: 24, xp: .01},                    // a hero of theirs at the hall: how long, the drill's XP (a share of a level) for each at home
  train: {days: 7, xp: .015, most: 30},           // a week together: each day's XP at the hall, at most this many heroes a day
  trade: {fair: 1/2.5, buy: {dust: 24, essence: 10, ember: 3}, sell: {scrap: 60}, keep: 120},      // their worth, what they sell, what they buy, the salvage kept back
  camp: {days: 28, setup: 0, daily: .5},          // a shared forward camp: four weeks, set up free, kept at half
  lend: {pay: 400}};
export const TIERS = ['friendly', 'warm', 'sworn'];
export const TIER_WORD = {friendly: 'FRIENDLY', warm: 'WARM', sworn: 'SWORN'};
/* the asks: the step each needs, who may ask it, its words */
export const ASKS = {
  lend:   {tier: 'friendly', theirs: true,  ours: false, word: 'a hero lent for a day', button: 'LEND A HERO'},
  borrow: {tier: 'friendly', theirs: true,  ours: true,  word: 'a hero of theirs at the hall for a day', button: 'BORROW A HERO'},
  trade:  {tier: 'warm',     theirs: true,  ours: true,  word: 'a trade at fair prices', button: 'TRADE MATERIALS'},
  train:  {tier: 'warm',     theirs: true,  ours: true,  word: 'a week training together', button: 'TRAIN TOGETHER'},
  camp:   {tier: 'sworn',    theirs: true,  ours: true,  word: 'a forward camp shared', button: 'SHARE A CAMP'},
  scout:  {tier: 'sworn',    theirs: true,  ours: true,  word: 'a scouting report on a rival', button: 'A SCOUTING REPORT'},
  ball:   {tier: 'sworn',    theirs: true,  ours: true,  word: 'the next Guild Ball together', button: 'COME TO THE BALL'}};
export const isAsk = C => !!(C && C.ask && ASKS[C.k]);

const R_ = g => g && g.realm;
const rivals = g => ((R_(g).rivals || {}).list || []);
const rivalById = (g, id) => rivals(g).find(z => z.id === id) || null;
const feed = (g, text, o) => { const F = g.realm.feed; F.push(Object.assign({day: dayNo(g), text}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); };
const col = q => ((q && q.banner && q.banner.cols) || ['#8a8a8a'])[0];
const tierN = t => TIERS.indexOf(t);
const avgLv = q => (q.heroes || []).length ? q.heroes.reduce((a, h) => a + (h.lv || 1), 0)/q.heroes.length : 1;

/* the step a pact stands at: 'friendly', 'warm', 'sworn' or null (souring) */
export function tierOf(P){ if (!P) return null; const w = P.warm || 0;
  return w >= ASK_TUNE.tier.sworn ? 'sworn' : w >= ASK_TUNE.tier.warm ? 'warm' : w >= TOG.warm.cool ? 'friendly' : null; }
export const tierFits = (P, k) => { const t = tierOf(P); return !!t && tierN(t) >= tierN(ASKS[k].tier); };
const T_ = g => fixTogether(g);
const fresh = (g, id, k) => { const T = T_(g), d = (T.asked || {})[id + ':' + k]; return !(d != null && dayNo(g) < d + ASK_TUNE.again); };
const noteAsked = (g, id, k) => { const T = T_(g); if (!T.asked || typeof T.asked !== 'object') T.asked = {}; T.asked[id + ':' + k] = dayNo(g); };
const now = g => g.clock || 0;
export const guestOn = g => { const T = R_(g) && R_(g).together, G = T && T.guest; return G && now(g) < G.until ? G : null; };
export const trainOn = g => { const T = R_(g) && R_(g).together, X = T && T.train; return X && now(g) < X.until ? X : null; };
const campOn = g => { const T = R_(g) && R_(g).together, X = T && T.campShare; return X && now(g) < X.until ? X : null; };

/* the rival a scouting report would be on: the one that thinks least of the guild (a raid's target), never an ally */
export function scoutTarget(g, ally){ return rivals(g).filter(q => q.alive && !q.cult && q.id !== ally && !pactOf(g, q.id) && (q.heroes || []).length >= 3)
  .sort((a, b) => (a.stand || 0) - (b.stand || 0) || a.id - b.id)[0] || null; }
/* a trade's goods: they sell the material the guild holds least of by its worth, or buy its spare salvage */
export function tradeOf(g){ const M = g.materials || {}, A = ASK_TUNE.trade, scrap = M.scrap || 0;
  if (scrap > A.keep + A.sell.scrap) return {dir: 'sell', mat: 'scrap', n: A.sell.scrap, gold: Math.round(A.sell.scrap*MAT_PRICE.scrap*A.fair)};
  const mat = Object.keys(A.buy).sort((a, b) => (M[a] || 0)*MAT_PRICE[a] - (M[b] || 0)*MAT_PRICE[b] || (a < b ? -1 : 1))[0];
  return {dir: 'buy', mat, n: A.buy[mat], gold: Math.round(A.buy[mat]*MAT_PRICE[mat]*A.fair)}; }
const MAT_WORD = {scrap: 'salvage', dust: 'arcane dust', essence: 'essence', ember: 'embers'};
const tradeWords = t => t.dir === 'buy' ? `${t.n} ${MAT_WORD[t.mat]} for ${whole(t.gold)} gold, their worth` : `${t.n} of the guild's spare ${MAT_WORD[t.mat]} bought for ${whole(t.gold)} gold, its worth`;

/* may this ask be made now (of them by us, or by them of us)? null, or why not */
export function whyNot(g, q, k, theirs){ const A = ASKS[k], P = q && pactOf(g, q.id); if (!A) return 'No such ask.';
  if (!q || !q.alive) return 'That guild is no more.';
  if (!P) return 'Asks are made between guilds sworn to a pact.';
  if (!tierFits(P, k)) return `The pact must be ${TIER_WORD[A.tier]} for this (it is ${tierOf(P) ? TIER_WORD[tierOf(P)] : 'souring'} now).`;
  if (!fresh(g, q.id, k)) return `Asked lately: again in ${Math.max(1, ASK_TUNE.again - (dayNo(g) - T_(g).asked[q.id + ':' + k]))} days.`;
  if ((k === 'borrow' || k === 'train') && (q.heroes || []).length < 5) return 'They have too few heroes to spare one.';
  if (k === 'borrow' && guestOn(g)) return 'A guest hero already stands the watch at the hall.';
  if (k === 'train' && trainOn(g)) return 'The guild is training with an ally already.';
  if (k === 'camp' && campOn(g)) return 'A forward camp is shared already.';
  if (k === 'lend' && !lendable(g).length) return 'No hero is free to lend.';
  if (k === 'scout' && !raidingOpen(g)) return 'Scouting reports on rival halls open at rank C.';
  if (k === 'scout' && !scoutTarget(g, q.id)) return 'There is no rival to scout.';
  if (k === 'ball' && T_(g).ballGuest) return 'An ally is coming to the next ball already.';
  if (k === 'trade'){ const t = tradeOf(g); if (t.dir === 'buy' && (g.gold || 0) - t.gold < reserve(g)) return 'The coffers cannot spare the gold above the reserve.'; }
  return null; }

/* what an ask does, once agreed: a line for the feed, or why it could not */
function doAsk(g, q, k, by){ const T = T_(g), t = now(g), lv = Math.max(1, Math.round(avgLv(q))), gs = powerAt(lv)/720;
  if (k === 'lend'){ const s = SITES.filter(z => !z.gone && g.realm.sites[z.id] && g.realm.sites[z.id].state === 'charted'), site = s.length ? s[(hashSeed('asklend', q.id, dayNo(g)) >>> 0) % s.length] : null;
    if (!site) return {why: 'There is no charted dungeon to go to.'}; if (gateShut(g)) return {why: 'Nobody sets out while raiders are at the gate. Ask again once they are gone.'};
    const L = startLoan(g, {kind: 'rival', from: q.id, guild: q.name, col: col(q), site: site.id, gold: Math.round(ASK_TUNE.lend.pay*gs)});
    return L ? {line: `${L.name} rides to fight a day beside ${q.name}, an ally.`} : {why: 'No hero is free to lend.'}; }
  if (k === 'borrow'){ const H = (q.heroes || []).slice().sort((a, b) => (b.lv || 1) - (a.lv || 1) || 0)[1] || q.heroes[0]; if (!H) return {why: 'They have nobody to send.'};
    const name = H.name || `A blade of ${q.name.replace(/^The /, '')}`;
    T.guest = {id: q.id, name: q.name, hero: {name, cls: H.cls || 'knight', lv: H.lv || lv}, until: t + ASK_TUNE.guest.hours*HOUR, drilled: false};
    return {line: `${name} of ${q.name} comes to the hall for a day, to stand the watch and drill with the heroes at home.`}; }
  if (k === 'trade'){ const tr = tradeOf(g); g.materials = g.materials || {};
    if (tr.dir === 'buy'){ if ((g.gold || 0) - tr.gold < reserve(g)) return {why: 'The coffers cannot spare the gold above the reserve.'}; spend(g, tr.gold, 'purchases'); g.materials[tr.mat] = (g.materials[tr.mat] || 0) + tr.n; q.gold = (q.gold || 0) + tr.gold; }
    else { g.materials[tr.mat] = Math.max(0, (g.materials[tr.mat] || 0) - tr.n); earn(g, tr.gold, 'sales'); q.gold = Math.max(0, (q.gold || 0) - tr.gold); }
    return {line: `A trade with ${q.name}: ${tradeWords(tr)}.`}; }
  if (k === 'train'){ T.train = {id: q.id, name: q.name, until: t + ASK_TUNE.train.days*DAY, day: dayNo(g)}; return {line: `${q.name} and the «G» drill together at the hall for a week.`}; }
  if (k === 'camp'){ T.campShare = {id: q.id, name: q.name, until: t + ASK_TUNE.camp.days*DAY}; return {line: `${q.name} share a forward camp with the «G» for four weeks: set up free, kept at half the cost.`}; }
  if (k === 'scout'){ const z = scoutTarget(g, q.id); if (!z) return {why: 'There is no rival to scout.'}; allyReport(g, z, q.name); return {line: `${q.name}'s riders bring a fresh report on ${z.name}'s hall: who is home, the watch and the vault. It is on RAIDS AND RANKINGS.`}; }
  if (k === 'ball'){ T.ballGuest = {id: q.id, name: q.name, from: dayNo(g)}; return {line: `${q.name} will come to the next Guild Ball with the «G».`}; }
  return {why: 'No such ask.'}; }

/* how the pact and their regard stood before, kept on what was agreed, so that taking it back the same day leaves both as
   they were (439, sim/takeback.js) */
const ASK_AT = {borrow: 'guest', train: 'train', camp: 'campShare', ball: 'ballGuest'};
function keepWas(g, q, k, w0, s0, n0){ const X = k === 'lend' ? (((R_(g).loans || []).length > n0) ? R_(g).loans[R_(g).loans.length - 1] : null) : T_(g)[ASK_AT[k]], P = pactOf(g, q.id); if (X) X.undo = {day: dayNo(g), warm: P ? P.warm - w0 : null, stand: (q.stand || 0) - s0}; }
/* the guild asks of an ally (ALLIES, ASK OF THEM): null when agreed, or why not */
export function askAlly(g, id, k){ const q = rivalById(g, id), A = ASKS[k]; if (!A || !A.ours) return 'No such ask.';
  const why = whyNot(g, q, k, false); if (why) return why; const w0 = (pactOf(g, q.id) || {}).warm || 0, s0 = q.stand || 0, n0 = (R_(g).loans || []).length;
  const D = doAsk(g, q, k, 'you'); if (D.why) return D.why;
  noteAsked(g, q.id, k); const P = pactOf(g, q.id); if (P){ P.warm = Math.min(TOG.warm.max, P.warm + ASK_TUNE.warm); P.last = dayNo(g); P.shared = (P.shared || 0) + 1; }
  touchRival(g, q, 1, 'help', `The «G» asked ${A.word} of them, and they agreed.`); keepWas(g, q, k, w0, s0, n0);
  feed(g, D.line, {rival: q.id, col: col(q), good: true}); return null; }

/* once a day (sim/together.js togetherDay): an ally's ask, on its own stream, when no call is open; a guest gone; the
   week's drill */
export function asksDay(g, day){ const T = T_(g); if (!T || !T.pacts.length) return;
  if (T.guest && now(g) >= T.guest.until) T.guest = null;
  if (T.campShare && now(g) >= T.campShare.until){ feed(g, `The forward camp shared with ${T.campShare.name} is theirs again.`); T.campShare = null; }
  trainDay(g, T);
  if (T.calls.some(c => !c.answer) || day < (T.nextAsk || 0)) return;
  const r = rng(hashSeed('allyask', g.realm.seed, day)); if (r() >= ASK_TUNE.p) return;
  const L = allies(g).filter(q => tierOf(pactOf(g, q.id))).sort((a, b) => a.id - b.id); if (!L.length) return;
  const q = L[r.int(0, L.length - 1)], P = pactOf(g, q.id);
  const K = Object.keys(ASKS).filter(k => ASKS[k].theirs && tierFits(P, k) && !whyNot(g, q, k, true)); if (!K.length) return;
  const k = K[r.int(0, K.length - 1)], t = now(g);
  T.calls.push({n: ++T.n, k, ask: true, id: q.id, name: q.name, at: t, until: t + ASK_TUNE.days*DAY, answer: null, hours: 0, trade: k === 'trade' ? tradeOf(g) : null});
  T.nextAsk = day + ASK_TUNE.gap;
  feed(g, `${q.name}, an ally, ask the «G» for ${ASKS[k].word}.`, {rival: q.id, col: col(q), call: true}); }
/* the drill: each day of the week the heroes at the hall gain a little; at its end one of theirs a level */
function trainDay(g, T){ const X = T.train; if (!X) return; const q = rivalById(g, X.id);
  if (now(g) >= X.until || !q || !q.alive){ if (q && q.alive && q.heroes.length){ const h = q.heroes.slice().sort((a, b) => (a.lv || 1) - (b.lv || 1))[0]; h.lv = (h.lv || 1) + 1; }
    feed(g, `The week of drill with ${X.name} is over.`, {rival: X.id, col: col(q)}); T.train = null; return; }
  if (X.last === dayNo(g)) return; X.last = dayNo(g);
  const away = new Set(awayNames(g)); let n = 0;
  for (const [name, h] of Object.entries(g.heroes || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1))){ if (n >= ASK_TUNE.train.most) break; if (away.has(name) || injured(g, h) || h.duty === 'guard') continue;
    gainXp(h, name, Math.round(xpNeed(h.lv || 1)*ASK_TUNE.train.xp), g); n++; } }

/* their ask answered (sim/together.js answerCall0): null, or why not */
export function answerAsk(g, C, yes, by){ const q = rivalById(g, C.id), A = ASKS[C.k];
  if (!yes){ feed(g, `${by === 'steward' ? 'The Steward thanks' : 'The «G» thanks'} ${C.name} and says no to ${A.word} this time.`, {rival: C.id, col: col(q)});
    if (q) touchRival(g, q, 0, 'help', `The «G» said no to ${A.word}.`); return null; }      /* (a no to an ask never cools the pact) */
  if (!q || !q.alive) return 'That guild is no more.';
  const why = whyNot(g, q, C.k, true); if (why) return why; const w0 = (pactOf(g, q.id) || {}).warm || 0, s0 = q.stand || 0, n0 = (R_(g).loans || []).length;
  const D = doAsk(g, q, C.k, by || 'you'); if (D.why) return D.why;
  noteAsked(g, q.id, C.k); shareWith(g, q.id, `The «G» agreed to ${A.word}.`); keepWas(g, q, C.k, w0, s0, n0);
  feed(g, D.line, {rival: q.id, col: col(q), good: true}); return null; }

/* the Steward's answer to an ask by the Charter: {yes, why} (pure) */
export function askWould(g, C){ const Ch = g.charter || {}, q = rivalById(g, C.id), A = ASKS[C.k];
  const why = q ? whyNot(g, q, C.k, true) : 'that guild is no more'; if (why) return {yes: false, why: why.replace(/\.$/, '').replace(/^./, c => c.toLowerCase())};
  if (C.k === 'lend' && Ch.temperament === 'Careful') return {yes: false, why: 'a careful Charter keeps its heroes at home'};
  if (C.k === 'lend' && Ch.care === 'Protect') return {yes: false, why: 'Care is set to protect the heroes'};
  if (C.k === 'trade' && C.trade && C.trade.dir === 'buy' && Ch.purse === 'Save') return {yes: false, why: 'the Purse is set to save'};
  return {yes: true, why: `${A.word} costs the guild little and warms the pact`}; }

/* an ally's hero at the hall, for a raid's defence (sim/vault.js startRaid, sim/raidcall.js readDefence) */
export function guestDefenders(g){ const G = guestOn(g); if (!G) return []; const RR = (g.realm || {}).raids || {}, by = (RR.plan || RR.live || {}).by;
  if (by === G.id) return [];
  return [{name: G.hero.name, cls: G.hero.cls, lv: G.hero.lv, xp: 0, perks: [], acumen: .6, traits: [], mood: .1, ally: G.id, post: 'home', room: 'great', gear: starterKit(rng(hashSeed('guestkit', G.id, G.until | 0)), G.hero.cls, G.hero.lv)}]; }
/* the guest's day of drill: once, the hour after they come (sim/together.js togetherHour) */
export function asksHour(g){ const T = R_(g) && R_(g).together, G = T && T.guest; if (!G || G.drilled) return; G.drilled = true;
  const away = new Set(awayNames(g)); for (const [name, h] of Object.entries(g.heroes || {})){ if (away.has(name) || injured(g, h)) continue; gainXp(h, name, Math.round(xpNeed(h.lv || 1)*ASK_TUNE.guest.xp), g); } }
/* a shared forward camp's cost (sim/camps.js campCost): {setup, daily} multipliers, or null */
export function campShareK(g){ return campOn(g) ? {setup: ASK_TUNE.camp.setup, daily: ASK_TUNE.camp.daily} : null; }
/* the Guild Ball with an ally beside the guild (sim/houses.js housesHour, after a ball the guild went to): the extra cheer */
export function allyAtBall(g, E, went){ const T = R_(g) && R_(g).together, B = T && T.ballGuest; if (!B || !went.length || (E.day || 0) < B.from) return null;
  T.ballGuest = null; const q = rivalById(g, B.id); if (!q || !q.alive) return null;
  for (const n of went) if (g.heroes[n]) g.heroes[n].mood = Math.min(1, (g.heroes[n].mood || 0) + .04);
  shareWith(g, q.id, 'Came to the Guild Ball with the «G».');
  return `${q.name} came as the guild's allies and danced until the lamps were low`; }

/* the card's words for one of their asks (sim/together.js callWords) */
export function askCardWords(g, C){ const A = ASKS[C.k], q = rivalById(g, C.id), hrs = Math.max(1, Math.round((C.until - now(g))/HOUR)), name = C.name;
  const what = C.k === 'lend' ? `They ask for one of the guild's heroes for a day's work beside them in a dungeon (${lendable(g)[0] || 'a hero at home'} would go, by the roads, paid at the end).`
    : C.k === 'borrow' ? 'They offer one of their heroes for a day at the hall: to stand the watch with the guild and drill with the heroes at home.'
    : C.k === 'trade' ? `They offer a trade: ${tradeWords(C.trade || tradeOf(g))}.`
    : C.k === 'train' ? 'They ask to drill together at the hall for a week: a little XP each day for the heroes at home, and for theirs.'
    : C.k === 'camp' ? 'They offer to share a forward camp for four weeks: set up free and kept at half the cost.'
    : C.k === 'scout' ? `Their riders offer a fresh, true report on ${(scoutTarget(g, C.id) || {}).name || 'a rival'}'s hall.`
    : `They ask to come to the next Guild Ball beside the «G».`;
  return {C, title: `AN ALLY ASKS: ${A.button}`, text: `${name}, an ally, asks the «G» for ${A.word}. ${what} The ask waits ${hrs} hours; if nobody answers, the Steward decides by the Charter.`, q}; }
/* the ALLIES sheet's list of what may be asked of an ally: [{k, button, word, why}] */
export function asksFor(g, id){ const q = rivalById(g, id);
  return Object.keys(ASKS).filter(k => ASKS[k].ours).map(k => ({k, button: ASKS[k].button, word: ASKS[k].word, tier: ASKS[k].tier, why: whyNot(g, q, k, false)})); }
/* what an ally's pact brings now, in a line (ALLIES) */
export function tierLine(P){ const t = tierOf(P); if (!t) return 'Souring: no asks until it warms.';
  return t === 'sworn' ? 'SWORN: every ask, a shared camp, scouting reports and the ball included.' : t === 'warm' ? `WARM: heroes lent and borrowed, trades and training together; SWORN at warmth ${ASK_TUNE.tier.sworn}.` : `FRIENDLY: heroes lent and borrowed; WARM at warmth ${ASK_TUNE.tier.warm}.`; }
/* for the talk and the policing: what is on now */
export function asksNow(g){ return {guest: guestOn(g), train: trainOn(g), camp: campOn(g), ball: !!(R_(g) && R_(g).together && R_(g).together.ballGuest)}; }
export function asksFaults(g){ const out = [], T = R_(g) && R_(g).together; if (!T) return out;
  for (const k of ['guest', 'train', 'campShare', 'ballGuest']){ const X = T[k]; if (X && !rivalById(g, X.id)) out.push(`An ally's ${k} with a guild not in the realm.`); }
  if (T.guest && g.heroes && g.heroes[T.guest.hero.name]) out.push('A guest hero shares a name with one of the guild\'s own.');
  for (const C of T.calls || []) if (C.ask && !ASKS[C.k]) out.push(`An ally's ask of an unknown kind (${C.k}).`);
  return out; }
export const ASK_TIPS = {
  allyAsks: {title: 'Asks between allies', what: 'What allies ask of each other as a pact warms: FRIENDLY a hero lent or borrowed for a day; WARM fair trades and a week of drill; SWORN a shared forward camp, a scouting report on a rival and the Guild Ball.', forWhat: 'A warm pact is worth more than help in a raid: heroes, goods, drill and news.',
    how: 'Theirs come as a call (time waits while its card is up). Yours on ALLIES, under the pact, ASK OF THEM. One of each kind with each ally every ten days. Left unanswered, the Steward answers theirs by the Charter.', page: 'asks'},
  askTier: {title: 'A pact\'s step', what: 'How far a pact has warmed: FRIENDLY, WARM (warmth 60) or SWORN (warmth 85).', forWhat: 'Each step opens more asks.', how: 'Answer their calls and asks, share runs and hunts, and ask of them now and then: each warms the pact.', page: 'asks'},
  guestHero: {title: 'A guest at the hall', what: 'An ally\'s hero staying a day at the hall.', forWhat: 'They stand the watch with the guild (they fight if raiders come) and drill with the heroes at home.', how: 'Ask BORROW A HERO of a FRIENDLY ally on ALLIES, or say yes when they offer.', page: 'asks'},
  trainTogether: {title: 'Training together', what: 'A week of drill at the hall with an ally.', forWhat: 'A little XP each day for the heroes at home, and a level for one of theirs.', how: 'Ask TRAIN TOGETHER of a WARM ally on ALLIES, or say yes when they ask.', page: 'asks'},
  sharedCamp: {title: 'A shared forward camp', what: 'A forward camp set up with a SWORN ally.', forWhat: 'For four weeks a forward camp costs nothing to set up and half to keep.', how: 'Ask SHARE A CAMP on ALLIES, or say yes when they offer; the next camp the Company sets up is shared.', page: 'asks'}};
export { whole };
