/* Stolen pieces won back (build 413; the owner, 20 Dec, "Both as you suggest": keep theft a real risk on the road, and
   give the guild a way to win a stolen legendary back).

   When the whole Company is beaten on the road and its attackers go through the pack (sim/pack.js robPack), a
   legendary or ancestral piece they take is not gone for good. It turns up again, and the guild's heroes can fetch it:
     - after a few days word comes (a rumour in town, said in the realm feed and on the quest's card) of where it is;
     - with a FENCE in a market town (the bandits sold it on): the Company goes to that town and buys it back for a
       fair price, the market's own price for it less a quarter, as stolen goods go. The Steward buys it himself when
       the Company is there and the coffers stay above his reserve; else BUY IT BACK on the quest's card (a confirm
       first). Played in the town as a meeting with the fence (view/townstage.js MEET.fence, 'street:fence');
     - or with ANOTHER GUILD (it robbed the Company itself, or a hostile guild bought it from the fence): one of their
       heroes wears it, really (sim/rivals.js rivalGear, rivalOdds: their own trips; ambushParty and the waylay's foe
       strength: the ambush), or keeps it when none of them can use it. The Company wins it back by an ambush laid for
       that guild (sim/rivals.js layAmbush, the road's 'waylay' scene, fought on the combat engine; LAY AN AMBUSH on the
       quest's card, a confirm first): the hero who wears it always rides in the party ambushed, and if the Company wins
       the fight it takes the piece back. Same rules both sides, no dice: the fight decides.
   The piece never goes for good: a guild that falls, or loses the hero who held it, or has too few heroes left to send
   a party out, sells it to a fence; a guild sworn to the «G» by a pact hands it back.

   The quest book carries it as "The Stolen <piece>" (theftEntries, read by sim/questlog.js questLog), with a lead, the
   way to win it, the price or the holder, and its story so far. One record per piece; the piece itself is kept in the
   record while it is away (never in two places): a rival hero holds only a small note of it (h.stolen: uid, power, slot,
   name, worn) for their strength.

   State g.theft = {n, list: [{id, uid, name, rar, item, day, from, pt, by: 'road'|'rival', rival, plan, lead, state:
   'lost'|'fence'|'rival'|'back', fence, holder, back: {day, how}, beats: [{h, text}]}]}. Deterministic: every draw
   from its own seeded stream, so nothing else moves. */
import { rng, hashSeed } from './rng.js';
import { dayNo, HOUR, NODES, siteById } from './realm.js';
import { PLACES, placeById } from './world.js';
import { canUse, slotFor, sellPrice } from './items.js';
import { priceMult } from './cult.js';
import { spend } from './ledger.js';
import { reserve } from './steward.js';
import { goods, companyAway, withCompany } from './pack.js';
import { addToStash } from './guild.js';
import { BIG_PIECE } from './run.js';
import { noteFate } from './haul.js';
import { noteHappen } from './happen.js';
import { homeHands } from './rivals.js';
import { the, The } from './words.js';
import { onDay } from './calendar.js';

/* lead: days before word comes [least, most]; rival: the share of pieces bandits sell on that a hostile guild buys from
   the fence before word comes (if one can); mark: the fence's price against the market's (the market asks 4x the
   sell price, sim/town.js; a fence a quarter less); keep: days a recovered piece's quest stays in DONE AND GONE */
export const THEFT = {lead: [3, 6], rival: .35, mark: 3, keep: 30};
export const THEFT_TIPS = {
  theftQuest: {title: 'A stolen piece', what: 'A legendary or ancestral piece taken from the Company\'s pack when it was beaten on the road. It is never gone for good: word comes in a few days of where it is.',
    forWhat: 'To win back a piece the guild would never sell.', how: 'In the quest book. With a fence: the Company buys it back in his town (the Steward, or BUY IT BACK on its card). With another guild: LAY AN AMBUSH for them on its card; its holder rides in that party, and the fight decides.', page: 'questlog'},
  theftFence: {title: 'The fence', what: 'A dealer in stolen goods in a market town. He asks the market\'s price for the piece less a quarter, and keeps it until the guild comes.',
    forWhat: 'The sure way back: gold, not a fight.', how: 'The Company must be in the town. The Steward buys it himself when the gold stays above his reserve; PURSUE NOW takes the Company there, and BUY IT BACK on the card buys it at once.', page: 'questlog'},
  theftHeld: {title: 'Held by another guild', what: 'One of another guild\'s heroes has the piece, and wears it when it suits them: their own trips and fights use it, as ours would.',
    forWhat: 'Won back by a fight, never by luck.', how: 'LAY AN AMBUSH on the card: on the next journey the Company falls on a party of theirs, its holder in it. Win the fight and it comes back, at a cost in standing. From rank C a raid won on their hall takes it back too.', page: 'questlog'}};

export function fixTheft(g){ const T = g.theft || (g.theft = {}); if (!Array.isArray(T.list)) T.list = []; if (!(T.n >= 0)) T.n = 0; return T; }
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0)/HOUR);
const RIVS = g => ((g.realm && g.realm.rivals && g.realm.rivals.list) || []);
const rivalById = (g, id) => RIVS(g).find(q => q.id === id) || null;
const pacted = (g, q) => !!q && (((g.realm.together || {}).pacts) || []).some(p => p.id === q.id);
const rarWord = it => it.rar === 'anc' ? 'an ancestral piece' : it.rar === 'leg' ? 'a legendary piece' : 'a set piece';
const bare = n => String(n || 'piece').replace(/^the /i, '');
export const theftTitle = R => `The Stolen ${bare(R.name)}`;
function feedIt(g, text, o){ const F = g.realm && g.realm.feed; if (!F) return; F.push(Object.assign({day: dayNo(g), text, quest: true}, o || {})); if (F.length > 80) F.splice(0, F.length - 80); }
function beat(g, R, text){ (R.beats || (R.beats = [])).push({h: hourOf(g), text}); if (R.beats.length > 8) R.beats.splice(0, R.beats.length - 8); }
const placeAt = P => P ? (P.x != null ? [P.x, P.y] : NODES[P.node] || null) : null;

/* the fence's price: the market's price for the piece (sim/town.js: 4x its sell price, by the Cult's prices) less a quarter */
export const fencePrice = (g, R) => Math.max(1, Math.round(sellPrice(R.item || {power: R.power || 1, rar: R.rar})*THEFT.mark*priceMult(g)));
/* a market town for the fence: the nearest town, capital or port with a market to where it was taken (poor quarters and
   docks first: where such men keep shop) */
function fenceTown(pt){ const ok = PLACES.filter(P => ['town', 'capital', 'port'].includes(P.kind) && (P.services || []).includes('market') && placeAt(P));
  const score = P => { const p = placeAt(P), d = pt ? Math.hypot(p[0] - pt[0], p[1] - pt[1]) : 0; return d*((P.districts || []).some(k => k === 'poor' || k === 'docks') ? .8 : 1); };
  return (ok.slice().sort((a, b) => score(a) - score(b))[0] || {id: 'town'}).id; }
/* may this guild hold a stolen piece: alive, not the Cult, not sworn to the «G», heroes enough to send a party out (an
   ambush needs one, sim/rivals.js AMBUSH.minHeroes) */
const mayHold = (g, q) => !!q && q.alive && !q.cult && !pacted(g, q) && (q.heroes || []).length >= 3;
/* who in that guild takes it: the highest who can use it wears it (when it is better than what they have, by its power
   against their kit's, as any hero would); else the highest keeps it */
function holderIn(g, q, it){ const H = (q.heroes || []).slice().sort((a, b) => (b.lv || 1) - (a.lv || 1)); if (!H.length) return null;
  const h = H.find(x => canUse(x.cls, it, x.lv || 1)) || H[0]; return h; }
function giveTo(g, R, q){ const it = R.item, h = holderIn(g, q, it); if (!h) return false; const can = canUse(h.cls, it, h.lv || 1), slot = can ? slotFor({cls: h.cls, gear: {}}, it) : null;
  h.stolen = {uid: R.uid, power: it.power || 1, slot, name: it.name, worn: !!can}; R.state = 'rival'; R.rival = q.id; R.holder = h.name || null; return true; }
/* the hero holding a record's piece now, or null */
export function holderOf(g, R){ const q = rivalById(g, R.rival); return q ? (q.heroes || []).find(h => h.stolen && h.stolen.uid === R.uid) || null : null; }
function takeFrom(g, R){ const h = holderOf(g, R); if (h) delete h.stolen; }
function toFence(g, R, why){ takeFrom(g, R); R.state = 'fence'; R.rival = null; R.holder = null; if (!R.fence) R.fence = fenceTown(R.pt);
  const t = `${why} ${The(R.name)} is with a fence in ${(placeById(R.fence) || {}).name || 'a market town'}: he will sell it back for ${fencePrice(g, R)} gold.`; beat(g, R, t); feedIt(g, t); }

/* ---------------------------------------------------------------- taken */
/* the attackers went through the pack (sim/events.js fireRoad, after robPack): each legendary or ancestral piece taken
   gets its record. by: {rival: the guild that beat the Company, or null for bandits and the like}, where: the place's
   name, pt: where on the map */
export function piecesStolen(g, took, by){ const T = fixTheft(g), day = dayNo(g), out = [];
  for (const it of took || []){ if (!BIG_PIECE(it)) continue;
    const id = 't' + (++T.n), r = rng(hashSeed('theft', g.realm.seed || 0, id, it.uid || it.name || '')), q = by && by.rival ? rivalById(g, by.rival) : null;
    const R = {id, uid: it.uid || id, name: it.name, rar: it.rar, power: it.power, item: it, day, from: (by && by.where) || 'the road', pt: (by && by.pt) || null, by: q ? 'rival' : 'road', rival: null, plan: null,
      lead: day + THEFT.lead[0] + Math.floor(r()*(THEFT.lead[1] - THEFT.lead[0] + 1)), state: 'lost', fence: null, holder: null, back: null, beats: []};
    if (q && mayHold(g, q)) giveTo(g, R, q);      // (robbed by a guild: their hero has it from that day; who, the lead says)
    else if (r() < THEFT.rival) R.plan = 'buyer';      // (a hostile guild may buy it from the fence before word comes)
    R.state = R.state === 'rival' ? 'rival' : 'lost'; if (R.state === 'rival') R.seen = false;
    noteFate(it, 'stolen'); T.list.push(R); out.push(R);
    const t = `${q ? q.name.replace(/^the /, 'The ') : 'The thieves'} made off with ${the(it.name)}, ${rarWord(it)} of the guild's. It will turn up again: word of it should come within a few days.`;
    beat(g, R, `${The(it.name)} taken from the Company's pack on the road near ${R.from}.`); feedIt(g, t, {bad: true}); }
  return out; }

/* ---------------------------------------------------------------- each hour (from sim/questlog.js questHour) */
export function theftHour(g){ const T = fixTheft(g); if (!T.list.length) return; const day = dayNo(g);
  if (T.day !== day){ T.day = day; theftDay(g); }
  // the Company in the fence's town: the Steward buys it back when the gold stays above his reserve, or when it is the
  // quest you pursue and the gold is there
  const Tr = g.realm && g.realm.trip; if (!Tr || Tr.phase !== 'home') return; const here = Tr.place || 'hall';
  for (const R of T.list){ if (R.state !== 'fence' || R.fence !== here) continue; const price = fencePrice(g, R), pursued = ((g.qlog || {}).track) === 'theft:' + R.id;
    if (g.gold - price >= reserve(g) || (pursued && g.gold >= price)) buyBack(g, R.id, 'steward'); } }
function theftDay(g){ const T = fixTheft(g), day = dayNo(g);
  for (const R of T.list){ if (R.state === 'back') continue;
    if (R.state === 'rival'){ const q = rivalById(g, R.rival), h = holderOf(g, R);
      if (q && pacted(g, q)){ takeFrom(g, R); recovered(g, R, 'gift', `${q.name}, sworn friends of the «G» now, send ${the(R.name)} back to the hall with their compliments.`); continue; }
      if (!q || !q.alive){ toFence(g, R, `${q ? q.name : 'The guild that held it'} is no more, and its goods were sold off.`); continue; }
      if (!h){ toFence(g, R, `The hero of ${q.name} who held it is gone, and the guild sold it on.`); continue; }
      if ((q.heroes || []).length < 3){ toFence(g, R, `${q.name} is down to a handful of heroes and sold it for coin.`); continue; } }
    if (day < R.lead) continue;
    if (R.state === 'lost'){ if (R.plan === 'buyer'){ const r = rng(hashSeed('theftbuyer', g.realm.seed || 0, R.id)), want = RIVS(g).filter(q => mayHold(g, q) && (q.stand || 0) < 0 && ['raider', 'trader'].includes(q.style));
        const q = want.length ? want[Math.floor(r()*want.length)] : null; if (q && giveTo(g, R, q)){ R.seen = false; R.plan = null; } }
      if (R.state === 'lost'){ R.fence = fenceTown(R.pt); R.state = 'fence';
        const P = placeById(R.fence), t = `Word reaches the guild: ${the(R.name)}, stolen on the road near ${R.from}, is with a fence in ${P ? P.name : 'a market town'}. He will sell it back for ${fencePrice(g, R)} gold.`;
        beat(g, R, t); feedIt(g, t, {good: true}); continue; } }
    if (R.state === 'rival' && !R.seen){ R.seen = true; const q = rivalById(g, R.rival), h = holderOf(g, R);
      const t = h && h.stolen.worn ? `Word reaches the guild: ${h.name} of ${q.name} wears ${the(R.name)}, stolen from the Company on the road near ${R.from}. An ambush for their party would win it back.`
        : `Word reaches the guild: ${q ? q.name : 'another guild'} has ${the(R.name)}, stolen from the Company on the road near ${R.from}; ${h ? h.name : 'one of their heroes'} keeps it. An ambush for their party would win it back.`;
      beat(g, R, t); feedIt(g, t, {good: true, rival: q ? q.id : undefined, col: q && q.banner ? q.banner.cols[0] : undefined}); } }
  // a recovered piece's quest is kept a while among DONE AND GONE, then let go
  T.list = T.list.filter(R => R.state !== 'back' || day - R.back.day <= THEFT.keep); }

/* ---------------------------------------------------------------- won back */
function recovered(g, R, how, text, home){ const it = R.item; if (!it) return null; R.item = null; R.state = 'back'; R.back = {day: dayNo(g), how}; R.rival = null; R.holder = null;
  it.wonBack = R.id;      // (the mark that finds it again, for the policing: one piece, once)
  const pack = !home && companyAway(g); let c; if (pack) goods(g, it, 'found', null); else c = addToStash(g, it);
  beat(g, R, text); feedIt(g, text + (pack ? ' It rides home in the Company\'s pack.' : ' It is back in the stash.'), {good: true});
  return c || it; }
/* the fence: can the Company buy it back now? null, or why not in plain words */
export function buyWhyNot(g, id){ const R = fixTheft(g).list.find(x => x.id === id); if (!R || R.state !== 'fence') return 'The fence no longer has it.';
  const Tr = g.realm && g.realm.trip, here = Tr && Tr.phase === 'home' ? Tr.place || 'hall' : null; if (here !== R.fence) return `The Company must be in ${(placeById(R.fence) || {}).name || 'the fence\'s town'} to buy it back.`;
  const p = fencePrice(g, R); if (g.gold < p) return `The fence wants ${p} gold, and the guild has ${g.gold}.`; return null; }
/* BUY IT BACK (the quest's card, after its confirm; or the Steward): the fence's price paid, the piece to the pack or the
   stash, played in the town as a meeting with the fence. Returns the line for the note */
export function buyBack(g, id, by){ const why = buyWhyNot(g, id); if (why) return why; const R = fixTheft(g).list.find(x => x.id === id), p = fencePrice(g, R), P = placeById(R.fence);
  spend(g, p, 'purchases'); const W = withCompany(g), who = W[0] || null;
  const text = `${who || 'The Company'} meets the fence in ${P ? P.name : 'town'} and buys back ${the(R.name)} for ${p} gold${by === 'steward' ? ', as the Steward ordered' : ''}.`;
  recovered(g, R, 'bought', text);
  if (P && who){ try { const L = g.life; if (L) noteHappen(g, L, {at: 'street', ev: 'fence', place: R.fence, P, H: hourOf(g), hero: who, luck: 1, text}); } catch (e) {} }
  return text; }
/* an ambush won (sim/events.js fireRoad, after ambushAfter): the piece that guild holds comes back */
export function ambushWonBack(g, q){ const out = [];
  for (const R of fixTheft(g).list){ if (R.state !== 'rival' || R.rival !== q.id) continue; const h = holderOf(g, R); takeFrom(g, R);
    out.push(recovered(g, R, 'ambush', `In the ambush the Company takes ${the(R.name)} back from ${h ? h.name + ' of ' : ''}${q.name}.`)); }
  return out; }
/* a raid on their hall won, the sacks carried out (sim/warband.js settleWar): a piece kept in their hall, or worn by a
   hero at home (their party not out on a trip), comes back with the takings, into the stash */
export function raidWonBack(g, q){ const out = [];
  for (const R of fixTheft(g).list){ if (R.state !== 'rival' || R.rival !== q.id) continue; const h = holderOf(g, R); if (h && h.stolen.worn && !homeHands(q, g.clock || 0).includes(h)) continue; takeFrom(g, R);
    out.push(recovered(g, R, 'raid', `In the raid on their hall the warband finds ${the(R.name)}, stolen from the Company, and takes it back from ${q.name}.`, true)); }
  return out; }
/* the hero of a guild holding a piece, for the ambush's party (sim/rivals.js ambushParty): always in it */
export const holdersIn = q => (q.heroes || []).filter(h => h.stolen);
/* LAY AN AMBUSH from the quest's card: the guild that holds it (sim/rivals.js layAmbush is passed in, so this file need
   not import the rivals) */
export const heldBy = (g, id) => { const R = fixTheft(g).list.find(x => x.id === id); return R && R.state === 'rival' ? rivalById(g, R.rival) : null; };

/* ---------------------------------------------------------------- the quest book */
export function theftEntries(g){ const T = fixTheft(g), Q = g.qlog || {}, out = [], Tr = g.realm && g.realm.trip, here = Tr && Tr.phase === 'home' ? Tr.place || 'hall' : null;
  for (const R of T.list){ const key = 'theft:' + R.id, P = R.fence ? placeById(R.fence) : null, q = R.rival ? rivalById(g, R.rival) : null, h = R.state === 'rival' ? holderOf(g, R) : null;
    const price = R.state === 'fence' ? fencePrice(g, R) : 0, beats = (R.beats || []).map(b => ({date: onDay(Math.floor(b.h/24) + 1, g), text: b.text}));
    let target = null, now = null, need = null, stew = null, needs = [], tip = 'theftQuest';
    if (R.state === 'back'){ need = R.back.how === 'bought' ? `Bought back from the fence${P ? ' in ' + P.name : ''}.` : R.back.how === 'gift' ? 'Handed back by friends.' : 'Won back in an ambush on the road.'; }
    else if (R.state === 'lost'){ target = {wait: 'It waits on word: whoever has it will show it somewhere soon, and the guild will hear.', chip: 'WAITING ON WORD'}; now = 'Wait for word of where it has gone.';
      stew = 'I have asked about it in every town the Company passes. Word comes in a few days; I will tell you where it is.'; }
    else if (R.state === 'fence'){ tip = 'theftFence'; const at = P ? P.name : 'a market town', there = here === R.fence;
      now = there ? `Buy it back from the fence in ${at}.` : `Go to ${at} and buy it back from the fence.`;
      needs = [['FENCE', `A dealer in stolen goods in ${at}.`], ['PRICE', `${price} gold (the guild has ${g.gold}).`]];
      if (g.gold < price){ target = {wait: `The fence wants ${price} gold, and the guild has ${g.gold}. He keeps it until the guild can pay.`, chip: 'WAITS ON GOLD'}; stew = 'We cannot pay the fence yet. When the coffers allow, I will take the Company to him.'; }
      else if (g.gold - price < reserve(g)){ target = {place: R.fence, town: true, far: `Paying the fence would take the coffers below the Steward's reserve of ${reserve(g)} gold`, chip: 'YOURS TO ORDER'};
        stew = `Paying him would take us below the reserve I keep for wages and the hall. PURSUE NOW and I will buy it back the moment the Company reaches ${at}, or BUY IT BACK when it is there.`; }
      else { target = {place: R.fence, town: true}; stew = there ? 'The Company is in the town: I will buy it back now, unless you do.' : `I will take the Company to ${at} and buy it back, for ${price} gold.`; } }
    else if (R.state === 'rival'){ tip = 'theftHeld'; const nm = q ? q.name : 'another guild', A = g.realm && g.realm.ambush;
      now = `Win it back from ${nm}: lay an ambush for their party.`;
      needs = [['HELD BY', h ? `${h.name} of ${nm} (level ${h.lv || 1}), who ${h.stolen.worn ? 'wears it' : 'keeps it'}.` : nm + '.'], ['HOW', 'An ambush on the road: the hero who holds it rides in the party, and the fight decides. From rank C a raid won on their hall takes it back too, when it is there.'], ['COSTS', 'Standing with them, as any ambush or raid does.']];
      const laid = A && q && A.id === q.id && dayNo(g) <= A.until;
      target = {wait: laid ? `The ambush for ${nm} is laid: the Company falls on their next party it meets on the road.` : `It waits on an ambush for ${nm}: LAY AN AMBUSH on this card.`, chip: laid ? 'AMBUSH LAID' : 'WITH ANOTHER GUILD'};
      stew = laid ? 'The ambush is laid. Their hero who holds it will be with the party we fall on.' : `It is a fight, not a bargain: ${nm} will not sell. Lay an ambush and I will see the Company is ready.`; }
    out.push({key, src: 'theft', kind: 'A STOLEN PIECE', tip, main: false, title: theftTitle(R), state: R.state === 'back' ? 'done' : 'accepted', tracked: Q.track === key,
      need: R.state === 'back' ? need : now, now, where: P ? P.name : q ? q.name : null, why: `${The(R.name)}, ${rarWord(R)} of the guild's, taken from the Company's pack on the road near ${R.from} on ${onDay(R.day, g)}. It is never gone for good.`,
      target, by: 'the Steward', canDrop: false, story: null, giver: null, say: null, needs, terms: [the(R.name)], due: {none: 'No set day: it waits where it is until the guild comes for it.'},
      beats, ahead: null, ask: null, stew, theft: {id: R.id, state: R.state, price, canBuy: R.state === 'fence' && !buyWhyNot(g, R.id), rival: R.rival}}); }
  return out; }

/* ---------------------------------------------------------------- the policing (tools/police/theft413.mjs) */
/* every copy of a record's piece in the guild: worn, in the stash, the pack, the camp's stash, or the record itself */
export function copiesOf(g, R){ const seen = []; const look = it => { if (it && typeof it === 'object' && (it.wonBack === R.id || (it.uid && it.uid === R.uid && it !== R.item))) seen.push(it); };
  for (const h of Object.values(g.heroes || {})) for (const it of Object.values(h.gear || {})) look(it);
  for (const it of g.stash || []) look(it); for (const it of ((g.company || {}).pack || {}).items || []) look(it);
  for (const it of (((g.realm || {}).camp || {}).stash) || []) look(it);
  return seen.length + (R.item ? 1 : 0); }
