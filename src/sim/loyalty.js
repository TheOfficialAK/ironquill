/* Loyalty (M6.6; the M6 design's 23A as the user left it on 17 Nov: poaching scrapped, nobody courted away, nobody leaves).
   A hero of the guild outside the founders and seats 5 and 6 has a loyalty, said in words on their own page: Devoted,
   Loyal, Content, Restless, Disgruntled. What wears it (l1 A): three game weeks or more at home with no contract and no
   squad seat, wages the coffers could not pay, low mood or high stress, a wish let go. What raises it: contracts and wins,
   a granted wish, a raise, a good captain. It has a floor, so nobody storms out.
   What it does: a loyal hero holds a little firmer at the check of nerve and is a touch happier at rest; a hero near the
   floor grumbles, and asks for a word or a raise on their own page (A WORD, A RAISE, NOT NOW). Left a day, the Steward
   answers by the Purse: a word first, a raise only above the reserve, booked as wages (l2 A as it fits without poaching).
   No dice: the same days give the same loyalty. */
import { hookNow } from './talkhook.js';      /* told to the talk hook (TK, iq-m5-307) */
export const LOYAL = {start: 60, floor: 15, top: 100, idle: 21, perIdle: 1, unpaid: 3, low: .5, word: 10, wordGap: 28, raise: 18, raiseDays: 7, win: 2, work: 1, wish: 10, lapse: 6, captain: .3, ask: 28, nerve: .03, rest: .02};
const dayOf = g => Math.floor((g.clock || 0)/1800) + 1;
const feed = (g, text, o) => { const R = g.realm; R.feed.push(Object.assign({day: dayOf(g), text}, o || {})); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
/* who has a loyalty: every hero but the founders and the Company's seats 5 and 6 */
export function hasLoyalty(g, n){ const h = g.heroes && g.heroes[n]; if (!h || h.founder) return false; const M = (g.company && g.company.members) || []; return !M.includes(n); }
export const loyaltyOf = (g, n) => { const h = g.heroes[n]; return h && h.loyal != null ? h.loyal : LOYAL.start; };
export const loyalWord = v => v >= 80 ? 'Devoted' : v >= 60 ? 'Loyal' : v >= 40 ? 'Content' : v >= 25 ? 'Restless' : 'Disgruntled';
/* a contract a hero went on (sim/guild.js settle): it counts as work, a win a little more */
export function loyalSettle(g, run){ const day = dayOf(g), won = !!(run.result && run.result.won);
  for (const h of run.heroes || []){ const G = g.heroes[h.name]; if (!G) continue; G.worked = day; if (!hasLoyalty(g, h.name)) continue; G.loyal = Math.min(LOYAL.top, loyaltyOf(g, h.name) + LOYAL.work + (won ? LOYAL.win : 0)); } }
/* once a day (sim/steward.js stewardDay): idle weeks, unpaid wages, low spirits and a wish let go wear it; a granted wish
   and a good captain raise it; a hero near the floor asks, and a day later the Steward answers */
export function loyaltyDay(g, api){
  const day = dayOf(g), R = g.realm; if (!R) return; const capOf = api && api.captainOf;
  for (const [n, h] of Object.entries(g.heroes || {})){ if (!hasLoyalty(g, n)){ if (h.loyal != null) delete h.loyal; continue; } let v = loyaltyOf(g, n), d = 0;
    const inSquad = api && api.squadOf ? !!api.squadOf(n) : false;
    if (!inSquad && day - (h.worked != null ? h.worked : h.joinedDay || 0) >= LOYAL.idle) d -= LOYAL.perIdle;
    if (h.unpaid === day || h.unpaid === day - 1) d -= LOYAL.unpaid;
    if ((h.mood || 0) < -.3 || (h.stress || 0) >= .75) d -= LOYAL.low;
    if (h.wishLapsed != null && h.wishLapsed >= day - 1 && h.lapseSeen !== h.wishLapsed){ h.lapseSeen = h.wishLapsed; d -= LOYAL.lapse; }
    const gr = h.granted || 0; if (gr > (h.grantSeen || 0)){ d += LOYAL.wish*(gr - (h.grantSeen || 0)); h.grantSeen = gr; }
    if (inSquad && capOf && capOf(n)) d += LOYAL.captain;
    h.loyal = Math.round(Math.max(LOYAL.floor, Math.min(LOYAL.top, v + d))*10)/10; }
  // an ask: one at a time, from the lowest near the floor, not twice a season
  const L = R.loyal || (R.loyal = {ask: null, log: []});
  if (L.ask && day - L.ask.day >= 1) stewardLoyal(g, api);
  if (!L.ask){ const low = Object.keys(g.heroes || {}).filter(n => hasLoyalty(g, n) && loyaltyOf(g, n) <= 25 && day - (g.heroes[n].asked || -99) >= LOYAL.ask).sort((a, b) => loyaltyOf(g, a) - loyaltyOf(g, b) || (a < b ? -1 : 1))[0];
    if (low){ g.heroes[low].asked = day; L.ask = {hero: low, day}; hookNow(g, 'loyal:ask', {who: [low]}); feed(g, `${low} is unhappy with the guild and would like a word, or better pay. Their page says more.`); } }
}
/* the answer: 'word', 'raise' or 'no' (the player on the hero's page, or the Steward a day later); api: {spend, gold, reserve, wage} */
export function answerLoyal(g, choice, api, by){
  const L = g.realm.loyal, A = L && L.ask; if (!A) return 'Nothing waits'; const h = g.heroes[A.hero]; if (!h){ L.ask = null; return 'Gone'; } const day = dayOf(g);
  if (choice === 'raise'){ const cost = api.wage(h)*LOYAL.raiseDays; if ((g.gold || 0) < cost) return 'The coffers cannot cover it'; api.spend(g, cost, 'wages'); h.loyal = Math.min(LOYAL.top, loyaltyOf(g, A.hero) + LOYAL.raise);
    hookNow(g, 'loyal:raise', {who: [A.hero]}); feed(g, `${by === 'steward' ? 'The Steward' : 'You'} gave ${A.hero} a raise: ${cost} gold. They are back at it with a will.`, {good: true}); }
  else if (choice === 'word'){ h.loyal = Math.min(LOYAL.top, loyaltyOf(g, A.hero) + (day - (h.worded || -99) >= LOYAL.wordGap ? LOYAL.word : LOYAL.word/2)); h.worded = day;
    hookNow(g, 'loyal:heard', {who: [A.hero]}); feed(g, `${by === 'steward' ? 'The Steward' : 'You'} had a word with ${A.hero}. They feel heard, for now.`); }
  else { hookNow(g, 'loyal:notnow', {who: [A.hero]}); feed(g, `${A.hero} is told not now. They take it quietly.`); }
  L.log.push({day, hero: A.hero, choice, by: by || 'you'}); if (L.log.length > 30) L.log.splice(0, L.log.length - 30); L.ask = null; return null; }
/* the Steward's answer by the Purse: a word first; a raise only above the reserve, under Arm or Build, when a word was lately given */
export function stewardLoyal(g, api){ const L = g.realm.loyal, A = L && L.ask; if (!A) return; const h = g.heroes[A.hero], purse = (g.charter || {}).purse || 'Arm';
  const raise = h && api && api.wage && purse !== 'Save' && dayOf(g) - (h.worded || -99) < LOYAL.wordGap && (g.gold || 0) - api.wage(h)*LOYAL.raiseDays > api.reserve(g);
  answerLoyal(g, raise ? 'raise' : 'word', api, 'steward'); }
/* what it does: a little firmer at the check of nerve (sim/stress.js), a touch happier at rest (sim/people.js) */
export const loyalNerve = (g, n) => !g || !hasLoyalty(g, n) ? 0 : loyaltyOf(g, n) >= 75 ? LOYAL.nerve : loyaltyOf(g, n) <= 25 ? -LOYAL.nerve : 0;
export function loyalFaults(g){ const out = []; for (const [n, h] of Object.entries(g.heroes || {})){ if (h.loyal == null) continue; if (h.loyal < LOYAL.floor || h.loyal > LOYAL.top) out.push(`${n}'s loyalty at ${h.loyal}`); if (!hasLoyalty(g, n) && g.realm.loyal && g.realm.loyal.ask && g.realm.loyal.ask.hero === n) out.push(`${n} of the Company asked about loyalty`); } return out; }
export const LOYAL_TIPS = {
  loyalty: {title: 'Loyalty', what: 'How much a hero of the guild (not the founders or seats 5 and 6) feels the guild is theirs: Devoted, Loyal, Content, Restless, Disgruntled. Nobody ever leaves over it.', forWhat: 'A loyal hero holds a little firmer when stress runs high and is happier at rest; an unhappy one grumbles and asks for a word.', how: 'Contracts, wins, a squad under a good captain, a granted wish and a raise lift it; three weeks idle at home, unpaid wages, low spirits and a wish let go wear it.', page: 'loyalty'},
  loyalAsk: {title: 'A word, or a raise', what: 'A hero near the bottom of their loyalty asks to be heard.', forWhat: 'A WORD lifts it a little (more if none was given lately); A RAISE (a week\'s wage) lifts it a lot; NOT NOW lets it be.', how: 'Answer on their own page. Left a day, the Steward answers by the Purse: a word first, a raise only above the reserve.', page: 'loyalty'}};
