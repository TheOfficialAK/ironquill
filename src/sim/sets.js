/* Item sets in play (iq-m5-217, the equipment spec's G5, decision 7A, signed off 7 Nov: "all as recommended"; the data in
   sim/setdata.js). What the guild has found, the sets' quests, bad-luck protection, seals and the forge.
   - Drops: a master slain in a Grade V or harder dungeon of a set's home region drops a piece now and then (SETQ.home;
     the wanderers' anywhere, rarer). Decided before the contract (contractOpts: opts.setDrop), from the visit's own
     stream, so a replay drops the same and no other roll moves; the master leaves it beside its hoard (sim/run.js
     dropLoot; the summary model, sim/away.js, the same).
   - The quest: each set's own dungeon (SETS[id].quest). It opens once a piece of the set is found, or once the Company is
     near the level of that dungeon and it is charted (Osric hears the tale), and it is in the quest book (setEntries)
     until all four pieces are found. Bad-luck protection only there (the 25 Oct decision: nothing else is limited): each
     of the Company's contracts there without a piece makes the next likelier, and a piece always comes in the end
     (SETQ.sure). The book and the card never say how many runs that takes, nor how many pieces are left to find.
   - Seals: a set piece salvaged while another of the same piece is held gives its set's seal (the Steward salvages a
     second copy, never the only one); at a forge, four seals and a little ember make a missing piece (sealPiece; the
     Steward does it as soon as he can, or the player on the forge's MAKE NEW tab, under SET PIECES).
   State g.sets = {got: {id: [piece indexes found]}, q: {id: {open, runs, last, done}}, seals: {id: n}, made: {id: day},
   gone: {'id:piece': {how, day, who}}: how the guild's last copy of a piece left it, from 2 Jan on (whereOf).
   Deterministic: every roll from a named stream of the visit's seed. */
import { SETS, SET_IDS, SET_POWERS, SET_READS, setPowerV } from './setdata.js';
import { typesOf, seatOf, wornByWords, TYPES } from './types.js';
import { makeSetPiece, SLOTS, KIT, ARMOUR, sellPrice, renewPower, rescaleAffixes, setsWorn } from './items.js';
import { deriveType } from './armourtype.js';
import { powerCap } from './realm.js';
import { spend } from './ledger.js';
import { siteById, blocked, siteLevel, dayNo, rankIndex, DAY as RDAY } from './realm.js';
import { onDay } from './calendar.js';
import { siteRegion } from './curios.js';
import { rng, hashSeed } from './rng.js';
import { powerText } from './powers.js';
import { the } from './words.js';
import { SETHOOK } from './sethooks.js';

export const SETQ = {grade: 5, home: .045, any: .012, base: .22, step: .16, sure: 4, near: 4, seals: 4, ember: 1, every: 2, lean: 2};
/* fitted armour and renewing (G7): a refit takes one of the set's seals and a little gold; renewing a piece to its wearer's
   level one seal (two for an ancestral piece) and gold by its worth; the Steward renews a piece that has fallen this many
   levels behind its wearer */
export const FORGE_SET = {refit: 1, refitGold: .5, renew: 1, renewAnc: 2, renewGold: 1.5, behind: 10};
/* base + step a dry run: the chance a quest run's master leaves a piece; after `sure` dry runs one always comes. near:
   the levels under the quest's dungeon the Company may be when Osric hears of it; every: the days the Steward lets pass
   between quest runs of his own choosing (the player's PURSUE NOW is never held) */
export function fixSets(g){ const S = g.sets || (g.sets = {}); for (const k of ['got', 'q', 'seals', 'made', 'gone']) if (!S[k] || typeof S[k] !== 'object') S[k] = {}; return S; }
const feed = (g, text) => { const R = g.realm; if (!R || !R.feed) return; R.feed.push({day: dayNo(g), text, set: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };
const coLevel = g => { const M = ((g.company || {}).members || []).map(n => g.heroes[n]).filter(Boolean); return M.length ? Math.round(M.reduce((a, h) => a + (h.lv || 1), 0)/M.length) : 1; };
export const gotOf = (g, id) => (fixSets(g).got[id] || []).slice();
/* G7 (iq-m5-303, the Armoury Plan's chase): one copy of each piece for each Company hero of the set's type. The Company
   heroes a set is for (its type, home or by path), how many copies of each piece the guild wants (one at least, so a set
   nobody in the Company can wear is still finished once), and the pieces it is short of */
export const companyOf = g => (((g.company || {}).members) || []).filter(n => g.heroes && g.heroes[n]);
export const wearersOf = (g, id) => companyOf(g).filter(n => setFor(id, g.heroes[n]));
export const needOf = (g, id) => Math.max(1, wearersOf(g, id).length);
export const wholeSet = (g, id) => SETS[id].pieces.every((q, p) => copiesOf(g, id, p) >= needOf(g, id));
export const missingOf = (g, id) => SETS[id].pieces.map((q, p) => p).filter(p => copiesOf(g, id, p) < needOf(g, id));
/* a Company hero of the set's type who does not yet wear piece p, the one with most of the set on first (by name on a tie) */
export function wantsPiece(g, id, p){ const L = wearersOf(g, id).filter(n => { const it = (g.heroes[n].gear || {})[slotOfPiece(id, p, g.heroes[n])]; return !(it && it.set && it.set.id === id && it.set.p === p); });
  L.sort((a, b) => ((setsWorn(g.heroes[b].gear || {})[id] || []).length - (setsWorn(g.heroes[a].gear || {})[id] || []).length) || (a < b ? -1 : 1)); return L[0] || null; }
const slotOfPiece = (id, p, h) => { const sl = SETS[id].pieces[p][0]; if (sl !== 'ring') return sl; const G = h.gear || {}; return G.ring && G.ring.set && G.ring.set.id === id && G.ring.set.p === p ? 'ring' : 'ring2'; };
/* the weight an armour piece is cut in for a hero (fitted armour): their calling's */
export const cutFor = h => (KIT[h && h.cls] || {}).armour || null;
/* a set's quest stands open (heard of and not done) */
export const questOpen = (g, id) => { const Q = fixSets(g).q[id]; return !!(Q && Q.open != null && Q.done == null); };
/* the set whose quest wants this dungeon, open, or null */
export const questSetAt = (g, siteId) => SET_IDS.find(id => SETS[id].quest === siteId && questOpen(g, id)) || null;

/* -------------------------------------------------------------------- the drop, decided before the contract */
/* {set, p, quest} or null: what the master of this visit leaves beside its hoard if it falls. mine: the Company's own
   contract (only that one is a quest run); squads find pieces too, never the quest's */
export function planSet(g, site, seed, mine){
  if (!site || !g.realm) return null; const r = rng(hashSeed(seed >>> 0, 'set', site.id)), roll = r(), S = fixSets(g);
  const qid = mine ? questSetAt(g, site.id) : null;
  if (qid){ const Q = S.q[qid], miss = missingOf(g, qid); if (miss.length){ const p = Q.runs >= SETQ.sure ? 1 : SETQ.base + SETQ.step*Q.runs;
      if (roll < p) return forHero(g, {set: qid, p: miss[Math.floor(r()*miss.length)], quest: true}); } }
  const reg = siteRegion(site), gr = site.grade, rk = rankIndex(g.realm.rank || 'F');
  const home = SET_IDS.filter(id => { const T = SETS[id]; if (T.src || !T.region || T.region !== reg) return false; const [lo, hi] = T.grades || [SETQ.grade, 99]; return gr >= lo && gr <= hi && rk >= rankIndex(T.rank || 'F'); }), roll2 = r();      /* (each set at its own grades: the epic sets II to IV from rank E, iq-m5-353) */
  const roam = SET_IDS.filter(id => { const T = SETS[id]; if (T.src !== 'any') return false; const [lo, hi] = T.grades; return gr >= lo && gr <= hi && rk >= rankIndex(T.rank || 'F'); });
  if (!home.length && !roam.length && gr < SETQ.grade) return null;
  if (home.length && roll2 < SETQ.home){      // the drop leans to a set someone in the Company can wear (twice the weight); the chance of a piece at all unchanged
    const W = home.map(id => wearersOf(g, id).length ? SETQ.lean : 1), tot = W.reduce((a, b) => a + b, 0); let x = r()*tot, k = 0; while (k < home.length - 1 && x >= W[k]){ x -= W[k]; k++; }
    const id = home[k]; return forHero(g, {set: id, p: Math.floor(r()*SETS[id].pieces.length), quest: false}); }
  if (roll2 >= SETQ.home && roll2 < SETQ.home + SETQ.any){ const id = gr >= SETQ.grade ? 'way' : roam[0]; if (id) return forHero(g, {set: id, p: Math.floor(r()*SETS[id].pieces.length), quest: false}); }      // the wanderers' tokens turn up anywhere (the militia's colours below Grade V, iq-m5-353)      // the wanderers' tokens turn up anywhere
  return null;
}
/* who a drop is for and the weight its armour is cut in (fitted armour, G7): the Company hero of the set's type who most
   wants that piece; nobody of the type, the set's own weight */
function forHero(g, D){ const n = wantsPiece(g, D.set, D.p) || wearersOf(g, D.set)[0] || null, h = n ? g.heroes[n] : null;
  if (n) D.for = n; if (ARMOUR.includes(SETS[D.set].pieces[D.p][0])) D.cut = (h && cutFor(h)) || SETS[D.set].armour; return D; }
/* (iq-m5-353, G16) a Hollow Rift's sure piece is now and then a Rift set's instead (replace, never add): one of the five,
   leaning three to one to the set the themed season leans to; in the hardest Rifts from rank A, the Hollow Regalia. From
   its own stream; null: the sure piece stays as it was */
export const RIFTSET = {p: .25, hard: .2, lean: 3};
export function riftSetPiece(g, s, level, floor, who){
  const r = rng(hashSeed('riftset', (g.realm.seed >>> 0), s.id)), h = who && g.heroes[who];
  if (s.rift && s.rift.hard && rankIndex(g.realm.rank || 'F') >= rankIndex(SETS.hollowreg.rank) && r() < RIFTSET.hard){ const p = Math.floor(r()*SETS.hollowreg.pieces.length);
    const D = forHero(g, {set: 'hollowreg', p, quest: false}); return dropPiece(D, hashSeed('riftset', s.id, p), level, floor); }
  if (r() >= RIFTSET.p) return null;
  const ids = SET_IDS.filter(id => SETS[id].src === 'rift'), season = g.themes && g.themes.id, W = ids.map(id => (SETS[id].season === season ? RIFTSET.lean : 1) * (h && setFor(id, h) ? 2 : 1));
  let x = r()*W.reduce((a, b) => a + b, 0), k = 0; while (k < ids.length - 1 && x >= W[k]){ x -= W[k]; k++; }
  const id = ids[k], miss = missingOf(g, id), p = miss.length ? miss[Math.floor(r()*miss.length)] : Math.floor(r()*SETS[id].pieces.length);
  return dropPiece(forHero(g, {set: id, p, quest: false}), hashSeed('riftset', s.id, id, p), level, floor); }
/* the piece itself, made from the drop's own stream (the same in a watched contract and the summary model) */
export function dropPiece(D, seed, level, floor){ const it = makeSetPiece(rng(hashSeed(seed >>> 0, 'setpc', D.set, D.p)), level, floor || 0, D.set, D.p, D.cut); if (D.for) it.setFor = D.for; return it; }

/* -------------------------------------------------------------------- after a contract */
/* every set piece the contract brought home is the guild's to know of; the quest's run counted (from guild.js settle) */
export function setSettle(g, run){
  const S = fixSets(g), R = run.result || {}, O = run.ropts || {}, day = dayNo(g), out = [];
  const pieces = [...(run.items || []), ...(R.items || []), ...((run.haul || R.haul || []).map(x => x && x.it))].filter(it => it && it.set && SETS[it.set.id]);
  const seen = new Set(); for (const it of pieces){ const k = it.set.id + ':' + it.set.p; if (seen.has(k)) continue; seen.add(k); out.push(it); noteFound(g, it.set.id, it.set.p, it.name); }
  const qid = O.setQuest; if (qid && S.q[qid] && S.q[qid].done == null){ const Q = S.q[qid]; Q.last = day;
    if (out.some(it => it.set.id === qid)) Q.runs = 0; else Q.runs = (Q.runs || 0) + 1; }
  for (const id of new Set(out.map(it => it.set.id))) questState(g, id);
  return out;
}
/* a piece found: the book of what the guild has; the quest opens with the first, closes with the last */
export function noteFound(g, id, p, name){
  const S = fixSets(g), L = S.got[id] || (S.got[id] = []), T = SETS[id]; if (L.includes(p)) return false;
  L.push(p); L.sort(); const first = L.length === 1, all = L.length >= T.pieces.length;
  feed(g, all ? `${name} completes ${T.name}: the guild has found every piece of it.` : `${name} turns up: a piece of ${T.name}.`);
  if (first) openQuest(g, id, 'found');
  return true;
}
export function openQuest(g, id, why){ const S = fixSets(g); if (S.q[id] && S.q[id].open != null) return false; const T = SETS[id], site = siteById(T.quest);
  S.q[id] = {open: dayNo(g), runs: 0, why}; if (wholeSet(g, id)){ S.q[id].done = dayNo(g); return true; }
  feed(g, `Osric has a tale for the quest book: ${T.name}, and where the rest of it lies${site ? ` (${site.name})` : ''}.`); return true; }

/* -------------------------------------------------------------------- each day */
/* the quests heard of as the Company nears their dungeons; seals made into pieces by the Steward (from the daily round) */
export function setsDay(g){
  if (!g.realm) return; const S = fixSets(g), lv = coLevel(g);
  for (const id of SET_IDS){ if (S.q[id] && S.q[id].open != null) continue; const T = SETS[id], s = siteById(T.quest); if (!s || blocked(g, s) || rankIndex(g.realm.rank || 'F') < rankIndex(T.rank || 'F')) continue;
    if (lv >= siteLevel(g, s) - SETQ.near || (id === 'pilgrim' && Object.values(g.heroes || {}).some(h => h.scrip && Object.keys(h.scrip).length))) openQuest(g, id, 'heard'); }      /* (a stamp in a scrip on the Pilgrims' Way opens the Pilgrim's Habit early, iq-m5-353) */
  for (const id of SET_IDS) questState(g, id);
  for (const id of SET_IDS) if ((S.seals[id] || 0) >= SETQ.seals && missingOf(g, id).length && !sealWhy(g, id)){ const pk = stewardPick(g, id); sealPiece(g, id, 'the Steward', pk.p, pk.for); }
  stewardSetForge(g); stewardCraft(g); noteWhole(g);
}
/* (iq-m5-305) a Company hero wearing a whole set of their type, noted once a set and hero: the feed and the talk's word */
function noteWhole(g){ const S = fixSets(g), W = S.whole || (S.whole = {});
  for (const n of companyOf(g)){ const h = g.heroes[n], worn = setsWorn(h.gear || {}); for (const id of Object.keys(worn)){ const T = SETS[id]; if (!T || worn[id].length < T.pieces.length || !setFor(id, h)) continue;
    const k = n + ':' + id; if (W[k]) continue; W[k] = dayNo(g); logForge(g, 'whole', id, T.name, n); feed(g, `${n} wears the whole of ${T.name} now.`); } } }
/* a set's quest stays open until every Company hero of its type has a copy of every piece; it opens again when a
   newcomer of the type joins or a piece is lost (G7) */
export function questState(g, id){ const S = fixSets(g), Q = S.q[id]; if (!Q || Q.open == null) return; const whole = wholeSet(g, id);
  if (whole && Q.done == null){ Q.done = dayNo(g); feed(g, `${SETS[id].name} is whole: ${wearersOf(g, id).length > 1 ? 'every hero of the Company it is made for has' : 'the guild has'} a copy of every piece.`); }
  else if (!whole && Q.done != null && (S.got[id] || []).length){ Q.done = null; Q.runs = 0; feed(g, `${SETS[id].name}'s quest is open again: ${wearersOf(g, id).length > 1 ? 'another of the Company could wear it whole' : 'a piece of it is wanted again'}.`); } }

/* -------------------------------------------------------------------- seals and the forge */
/* how many of one piece the guild holds: worn by any hero, in the stash, in the Company's pack, at a forward camp */
export function copiesOf(g, id, p){ let n = 0; const is = it => it && it.set && it.set.id === id && it.set.p === p;
  for (const h of Object.values(g.heroes || {})) for (const sl of SLOTS) if (is((h.gear || {})[sl])) n++;
  for (const it of g.stash || []) if (is(it)) n++;
  for (const it of ((g.company || {}).pack || {}).items || []) if (is(it)) n++;
  for (const it of ((g.realm || {}).camp || {}).stash || []) if (is(it)) n++;
  return n; }
/* the guild's last copy of a set piece leaves it: how ('sold', 'salvaged', or 'raid' once it is past winning back) and the day */
export function setGone(g, it, how, who){ if (!(it && it.set && SETS[it.set.id]) || copiesOf(g, it.set.id, it.set.p)) return; fixSets(g).gone[it.set.id + ':' + it.set.p] = {how, day: dayNo(g), ...(who ? {who} : {})}; }
/* where a piece of a set is, for every page that shows the set (the user, 1 Jan, of a piece drawn dark with "found once":
   "looks like it's never found before"): null while the guild holds one; else {k, short, say}: k 'never' (not found yet),
   'way' (on the road home), 'taken' (raiders, thieves or a horde have it and it can be won back), 'gone' */
export function whereOf(g, id, p){ if (copiesOf(g, id, p)) return null; const nm = SETS[id].pieces[p][1], is = it => it && it.set && it.set.id === id && it.set.p === p, has = L => (L || []).some(is), R = g.realm || {}, W = R.raids || {}, now = g.clock || 0;
  if (((R.couriers || {}).list || []).some(c => has((c.cargo || {}).items))) return {k: 'way', short: 'on the road', say: `${nm} is the guild's, on the road with a carrier.`};
  const st = (W.stolen || []).find(s => s.until > now && has(s.items)); if (st) return {k: 'taken', short: 'taken', say: `${nm} was taken from the hall by ${st.name}. Raid them back before ${onDay(Math.floor(st.until/RDAY) + 1, g)} to win it.`};
  const ho = ((W.mon || {}).loot || []).find(l => has(l.items)); if (ho) return {k: 'taken', short: 'taken', say: `${nm} was dragged off to ${ho.name} by a horde. Clear it and the piece comes home.`};
  if (((g.theft || {}).list || []).some(t => is(t.item) && !t.back && ['lost', 'rival', 'fence'].includes(t.state))) return {k: 'taken', short: 'stolen', say: `${nm} was stolen on the road. The quest book has what is known of it.`};
  if (!gotOf(g, id).includes(p)) return {k: 'never', short: 'not found yet', say: null};
  const G = fixSets(g).gone[id + ':' + p], on = G ? onDay(G.day, g) : ''; return {k: 'gone', short: 'not held', say: !G ? `${nm} was found before, but the guild no longer has it. Nobody wrote down where it went.` : G.how === 'raid' ? `${nm} was taken from the hall by ${G.who || 'raiders'} and never won back.` : `${nm} was found before and ${G.how} on ${on}.`}; }
/* a set piece the guild holds too few of: it comes home from a squad's bags whatever the share (sim/guild.js settle, 433) */
export const shortOf = (g, it) => !!(it && it.set && SETS[it.set.id]) && copiesOf(g, it.set.id, it.set.p) < needOf(g, it.set.id);
/* a set piece the guild holds no more of than its heroes want, wherever it is (the pack and its card, 433) */
export const lastOf = (g, it) => !!(it && it.set && SETS[it.set.id]) && copiesOf(g, it.set.id, it.set.p) <= needOf(g, it.set.id);
/* the Steward keeps a set piece in the stash while it is the guild's only one of it (sim/guild.js clearStash, tidy) */
export function keepSetPiece(g, it){ if (!(it && it.set && SETS[it.set.id])) return false; const {id, p} = it.set, is = q => q && q.set && q.set.id === id && q.set.p === p;
  // (G7) as many copies as the Company has heroes of the set's type are kept; past that a copy is a second
  let held = 0; for (const h of Object.values(g.heroes || {})) for (const sl of SLOTS) if (is((h.gear || {})[sl])) held++;
  for (const q of (((g.company || {}).pack || {}).items || [])) if (is(q)) held++; for (const q of ((((g.realm || {}).camp || {}).stash) || [])) if (is(q)) held++;
  const room = needOf(g, id) - held; if (room <= 0) return false;
  return (g.stash || []).filter(is).slice(0, room).includes(it); }
/* salvaging a set piece (from sim/guild.js salvage): a seal when another of the same piece is held */
export function sealFrom(g, it){ if (!it || !it.set || !SETS[it.set.id]) return 0; if (copiesOf(g, it.set.id, it.set.p) <= needOf(g, it.set.id)) return 0;
  const S = fixSets(g); S.seals[it.set.id] = (S.seals[it.set.id] || 0) + 1; return 1; }
/* why four seals cannot be made into a piece now, or null */
export function sealWhy(g, id){ const S = fixSets(g); if (!SETS[id]) return 'No such set.';
  if (!missingOf(g, id).length) return `Every piece of ${SETS[id].name} is the guild's already.`;
  if ((S.seals[id] || 0) < SETQ.seals) return `It takes ${SETQ.seals} of the set's seals; the guild has ${S.seals[id] || 0}.`;
  if (!((g.rooms || {}).forge > 0)) return 'It wants the forge built at the hall.';
  if (((g.materials || {}).ember || 0) < SETQ.ember) return 'It wants an ember shard for the forge; salvaged legendary gear brings them in.';
  return null; }
/* the forge turns four seals into a missing piece, made at the guild's level (by: 'you' or 'the Steward') */
export function sealPiece(g, id, by, p0, forName){ const why = sealWhy(g, id); if (why) return why;
  const S = fixSets(g), miss = missingOf(g, id), day = dayNo(g), pk = miss.includes(p0) ? {p: p0, for: forName || wantsPiece(g, id, p0)} : stewardPick(g, id), p = pk.p, fh = pk.for && g.heroes[pk.for];      // (G7: the piece chosen, yours or the Steward's)
  S.seals[id] -= SETQ.seals; g.materials.ember -= SETQ.ember; S.made[id] = day;
  const lv = fh ? (fh.lv || 1) : coLevel(g), it = makeSetPiece(rng(hashSeed('sealpc', id, p, day)), lv, 0, id, p, ARMOUR.includes(SETS[id].pieces[p][0]) ? (fh && cutFor(fh)) || SETS[id].armour : null); it.uid = 'i' + (g.nextItem = (g.nextItem || 1), g.nextItem++); it.at = g.clock || 0; it.forged = true; if (pk.for) it.setFor = pk.for;
  (g.stash || (g.stash = [])).push(it); S.lastSeal = {id, p, day, name: it.name};
  feed(g, `The forge turns ${SETQ.seals} seals of ${SETS[id].name} into ${the(it.name)}${pk.for ? ` for ${pk.for}` : ''}${by === 'you' ? ', as you asked' : ''}.`); noteFound(g, id, p, it.name); questState(g, id); logForge(g, 'made', id, it.name, pk.for);
  return `The forge makes ${the(it.name)}.`; }
/* the Steward's pick of the piece four seals make: for the Company hero it helps most (most of the set on, lacking a piece) */
export function stewardPick(g, id){ const miss = missingOf(g, id); let best = null;
  for (const p of miss){ const n = wantsPiece(g, id, p), have = n ? (setsWorn(g.heroes[n].gear || {})[id] || []).length : -1; if (!best || have > best.have) best = {p, for: n, have}; }
  return best || {p: miss[0], for: null}; }
const logForge = (g, k, id, name, who) => { const S = fixSets(g), L = S.log || (S.log = []); L.push({k, id, name, who: who || null, day: dayNo(g)}); if (L.length > 12) L.splice(0, L.length - 12); };
/* -------------------------------------------------------------------- fitted armour and renewing (G7) */
const atHall = (g, it) => (g.stash || []).includes(it);
const wornBy0 = (g, it) => { for (const [n, h] of Object.entries(g.heroes || {})) for (const sl of SLOTS) if ((h.gear || {})[sl] === it) return n; return null; };
/* why a set's armour cannot be refitted to another weight now, or null (outside a dungeon, in the stash at the hall, a forge) */
export function refitWhy(g, it, wt){ if (!it || !it.set || !SETS[it.set.id]) return 'Only a set piece is refitted.'; if (!ARMOUR.includes(it.slot)) return 'Only armour is cut to a weight.';
  if (!['plate', 'leather', 'cloth'].includes(wt)) return 'No such weight.'; if (it.kind === wt) return `It is cut in ${wt} already.`;
  if (!atHall(g, it)) return 'Refitting is done at the hall\'s forge: the piece must be in the stash.'; if (!((g.rooms || {}).forge > 0)) return 'It wants the forge built at the hall.';
  const S = fixSets(g); if ((S.seals[it.set.id] || 0) < FORGE_SET.refit) return `It takes a seal of ${SETS[it.set.id].name}; the guild has none.`;
  const gold = refitGold(it); if ((g.gold || 0) < gold) return `It costs ${gold} gold.`; return null; }
export const refitGold = it => Math.round(sellPrice(it)*FORGE_SET.refitGold);
export function refitPiece(g, it, wt, by){ const why = refitWhy(g, it, wt); if (why) return why; const S = fixSets(g), gold = refitGold(it);
  S.seals[it.set.id] -= FORGE_SET.refit; spend(g, gold, 'forge'); it.kind = wt; it.at = deriveType(it); it.refit = (it.refit || 0) + 1;
  logForge(g, 'refit', it.set.id, it.name, it.setFor || null); feed(g, `The forge refits ${the(it.name)} in ${wt}${by === 'you' ? ', as you asked' : ''}.`); return `${the(it.name)} is cut in ${wt} now.`; }
/* who a piece would be renewed for: its wearer, else the Company hero it was found for, else the Company hero of its type who most wants it */
export function renewFor(g, it){ const w = wornBy0(g, it); if (w) return w; if (it.setFor && g.heroes[it.setFor]) return it.setFor; return it.set ? wantsPiece(g, it.set.id, it.set.p) : null; }
export const renewSeals = it => it.rar === 'anc' ? FORGE_SET.renewAnc : FORGE_SET.renew;
export const renewGold = (it, lv) => Math.round(sellPrice(Object.assign({}, it, {power: renewPower(lv, it.rar)}))*FORGE_SET.renewGold);
export function renewWhy(g, it, name){ if (!it || !it.set || !SETS[it.set.id]) return 'Only a set piece is renewed.'; const n = name || renewFor(g, it), h = n && g.heroes[n];
  if (!h) return 'Nobody to renew it for.'; if (it.rf) return 'Its last reforge waits for your choice.'; const w = wornBy0(g, it); if (w && gearSpotOf(g, w) !== 'hall') return `${w} is away: renewing is done at the hall's forge.`; if (!w && !atHall(g, it)) return 'Renewing is done at the hall\'s forge: the piece must be in the stash or worn at home.';
  if (!((g.rooms || {}).forge > 0)) return 'It wants the forge built at the hall.'; const np = Math.min(powerCap(h.lv || 1, it.rar), renewPower(h.lv || 1, it.rar)); if (np <= it.power) return `It is as strong as a fresh find at ${n}'s level already.`;
  const S = fixSets(g), k = renewSeals(it); if ((S.seals[it.set.id] || 0) < k) return `It takes ${k === 1 ? 'a seal' : k + ' seals'} of ${SETS[it.set.id].name}.`;
  const gold = renewGold(it, h.lv || 1); if ((g.gold || 0) < gold) return `It costs ${gold} gold.`; return null; }
export function renewPiece(g, it, name, by){ const n = name || renewFor(g, it), why = renewWhy(g, it, n); if (why) return why; const h = g.heroes[n], S = fixSets(g), gold = renewGold(it, h.lv || 1);
  S.seals[it.set.id] -= renewSeals(it); spend(g, gold, 'forge'); const np = Math.min(powerCap(h.lv || 1, it.rar), renewPower(h.lv || 1, it.rar)); rescaleAffixes(it, np); it.power = np; it.renewed = (it.renewed || 0) + 1;
  logForge(g, 'renew', it.set.id, it.name, n); feed(g, `The forge renews ${the(it.name)} for ${n}${by === 'you' ? ', as you asked' : ''}.`); return `${the(it.name)} is renewed to ${n}'s level.`; }
/* (sim/gear.js gearSpot and sim/steward.js reserve, handed in by sim/steward.js so the imports keep one way) */
let gearSpotOf = () => 'hall', reserveOf = () => 0; export const wireSets = o => { if (o.gearSpot) gearSpotOf = o.gearSpot; if (o.reserve) reserveOf = o.reserve; };
/* the Steward at the forge each day (by the Purse): a stash piece refitted for the Company hero of its type who lacks it,
   then a worn piece fallen FORGE_SET.behind levels renewed, above twice the reserve */
function stewardSetForge(g){ if (!((g.rooms || {}).forge > 0)) return; const res = reserveOf(g)*2;
  for (const it of (g.stash || []).slice()){ if (!it.set || !SETS[it.set.id] || !ARMOUR.includes(it.slot)) continue; const n = wantsPiece(g, it.set.id, it.set.p), h = n && g.heroes[n];
    if (!h || cutFor(h) === it.kind) continue; if (!refitWhy(g, it, cutFor(h)) && g.gold - refitGold(it) > res){ it.setFor = n; refitPiece(g, it, cutFor(h), 'the Steward'); return; } }
  for (const n of companyOf(g)){ const h = g.heroes[n]; for (const sl of SLOTS){ const it = (h.gear || {})[sl]; if (!it || !it.set || !SETS[it.set.id]) continue;
    const np = Math.min(powerCap(h.lv || 1, it.rar), renewPower(h.lv || 1, it.rar)); if (np < it.power*Math.pow(1.025, FORGE_SET.behind)) continue;
    if (!renewWhy(g, it, n) && g.gold - renewGold(it, h.lv || 1) > res){ renewPiece(g, it, n, 'the Steward'); return; } } } }

/* -------------------------------------------------------------------- beastcraft (iq-m5-353, the Armoury Plan's G11) */
/* the great beasts are rare, so their sets are made, not dropped: when the guild takes part in a kill the Company brings
   home a part of that beast (whoever won the top-harm prize), and the forge makes the piece that names it. No luck, only
   hunting. State g.sets.parts = {beast kind: n}. */
export const PART = {thornback: 'a quill of the Thornback', greymaw: 'one of Greymaw\'s fangs', mirecoil: 'a scale of the Mirecoil', rimehorn: 'a length of the Rimehorn\'s tusk',
  gryphon: 'a pinion of the Fell Gryphon', wealdfather: 'a bough of the Wealdfather\'s crown', behemoth: 'a hide of the Cinder Behemoth'};
export const CRAFT = {gold: 2, ember: 1, scrap: 6};
export const craftOf = kind => { for (const id of SET_IDS) if (SETS[id].src === 'beast'){ const p = SETS[id].pieces.findIndex(q => q[3] === kind); if (p >= 0) return {id, p}; } return null; };
export function beastPart(g, kind){ if (!PART[kind]) return false; const S = fixSets(g), P = S.parts || (S.parts = {}); P[kind] = (P[kind] || 0) + 1;
  const c = craftOf(kind); feed(g, `The Company brings home ${PART[kind]}. The forge can make ${the(SETS[c.id].pieces[c.p][1])} from it.`); return true; }
export const craftGold = (g, id) => Math.round(CRAFT.gold * renewPower(coLevel(g), SETS[id].rar || 'leg'));
export function craftWhy(g, kind){ const c = craftOf(kind); if (!c) return 'Nothing is made from that.'; const S = fixSets(g);
  if (!((S.parts || {})[kind] > 0)) return `It wants ${PART[kind]}: take part in its kill and the Company brings one home.`;
  if (!((g.rooms || {}).forge > 0)) return 'It wants the forge built at the hall.';
  const M = g.materials || {}; if ((M.ember || 0) < CRAFT.ember || (M.scrap || 0) < CRAFT.scrap) return `It wants ${CRAFT.ember} ember shard and ${CRAFT.scrap} iron scrap.`;
  if ((g.gold || 0) < craftGold(g, c.id)) return `It costs ${craftGold(g, c.id)} gold.`; return null; }
export function craftPiece(g, kind, by, forName){ const why = craftWhy(g, kind); if (why) return why; const c = craftOf(kind), S = fixSets(g), day = dayNo(g);
  const n = forName && g.heroes[forName] ? forName : wantsPiece(g, c.id, c.p), h = n && g.heroes[n], gold = craftGold(g, c.id);
  S.parts[kind]--; g.materials.ember -= CRAFT.ember; g.materials.scrap -= CRAFT.scrap; spend(g, gold, 'forge');
  const sl = SETS[c.id].pieces[c.p][0], it = makeSetPiece(rng(hashSeed('beastcraft', kind, day, S.parts[kind])), h ? (h.lv || 1) : coLevel(g), 0, c.id, c.p, ARMOUR.includes(sl) ? (h && cutFor(h)) || SETS[c.id].armour : null);
  it.uid = 'i' + (g.nextItem = (g.nextItem || 1), g.nextItem++); it.at = g.clock || 0; it.forged = true; it.beastcraft = kind; if (n) it.setFor = n; (g.stash || (g.stash = [])).push(it);
  feed(g, `The forge makes ${the(it.name)} from ${PART[kind]}${n ? ` for ${n}` : ''}${by === 'you' ? ', as you asked' : ''}.`); noteFound(g, c.id, c.p, it.name); questState(g, c.id); logForge(g, 'craft', c.id, it.name, n);
  return `The forge makes ${the(it.name)}.`; }
/* the Steward makes a piece from a part the guild holds when someone of the Company lacks it, above twice the reserve */
function stewardCraft(g){ const S = fixSets(g); for (const kind of Object.keys(S.parts || {})){ if (!(S.parts[kind] > 0)) continue; const c = craftOf(kind); if (!c || copiesOf(g, c.id, c.p) >= needOf(g, c.id)) continue;
  if (!craftWhy(g, kind) && g.gold - craftGold(g, c.id) > reserveOf(g)*2){ craftPiece(g, kind, 'the Steward'); return; } } }
/* -------------------------------------------------------------------- the Steward and the quest book */
/* the quest dungeons the Steward may take next (an open set quest, one he has not run in SETQ.every days) */
/* (never an epic set's: going for them held the Company at Grades II to IV and moved the pace; the player may still pursue one, iq-m5-353) */
export function setSites(g){ const S = fixSets(g), day = dayNo(g);
  return SET_IDS.filter(id => questOpen(g, id) && missingOf(g, id).length && !(S.q[id].last != null && day - S.q[id].last < SETQ.every) && SETS[id].rar !== 'epi').map(id => SETS[id].quest).filter(s => siteById(s)); }
/* the quest book's entries (sim/questlog.js questLog): never a count of runs or pieces left */
export function setEntries(g){ const S = fixSets(g), out = [];
  for (const id of SET_IDS){ const Q = S.q[id]; if (!Q || Q.open == null) continue; const T = SETS[id], site = siteById(T.quest), done = Q.done != null;
    const at = T.pieces.map((q, p) => [q[1], whereOf(g, id, p)]), have = at.filter(q => !q[1]).map(q => q[0]), away = at.filter(q => q[1] && q[1].k !== 'never').map(q => `${q[0]} (${q[1].k === 'gone' ? 'found before' : q[1].short})`), names = T.pieces.map(q => q[1]);
    out.push({key: 'set:' + id, src: 'set', kind: 'AN ITEM SET', tip: 'iset:' + id, main: false, title: T.title, state: done ? 'done' : 'accepted', set: id,
      need: done ? `Every piece of ${T.name} is the guild's.` : `Clear ${site ? site.name.replace(/^The /, 'the ') : 'its dungeon'}: its master keeps what is left of ${T.name}.`, now: done ? null : `Clear ${site ? site.name.replace(/^The /, 'the ') : 'its dungeon'} again until the rest of the set turns up.`,
      where: site ? site.name : null, why: T.tale, target: done ? null : {site: T.quest}, by: 'the Steward', canDrop: false, story: T.tale,
      giver: null, say: null, needs: done ? [] : [['PIECES', `${names.join(', ')}.`], ['HELD', have.length ? `${have.join(', ')}.` : 'None yet.'], ...(away.length ? [['NOT HELD', `${away.join(', ')}.`]] : []), ...(wearersOf(g, id).length ? [['FOR', `${wearersOf(g, id).join(', ')}: a copy for each.`]] : []), ['LUCK', 'Each time the Company clears it without a piece, the next is likelier; one always comes in the end.']],
      terms: [`the pieces of ${T.name}, worn by ${T.type ? TYPES[T.type].many : 'any hero'}: two together give ${twoWords(id)}, all ${({3: 'three', 4: 'four', 5: 'five'})[T.pieces.length]} ${SET_POWERS[T.power][0]}`],
      due: {none: 'No set day: the set waits in its dungeon.'}, beats: [], ahead: null, ask: null}); }
  return out; }
/* the two-piece bonus in words */
export const STAT_WORD = {hp: 'health', armour: 'armour', dmg: 'damage', cdr: 'quicker skills', aspd: 'attack speed', crit: 'critical chance', move: 'speed', heal: 'healing', ward: 'stronger wards', find: 'finer finds'};
const pcw = v => { const p = v*100; return (Math.abs(p) < 9.95 ? Math.round(p*10)/10 : Math.round(p)) + '%'; };
export const twoWords = id => Object.entries(SETS[id].two).map(([k, v]) => `+${pcw(v)} ${STAT_WORD[k] || k}`).join(' and ');
export const fourWords = id => { const P = SETS[id].power; return `${SET_POWERS[P][0]}: ${powerText(P, setPowerV(id)).replace(/^([A-Z])(?=[a-z])/, c => c.toLowerCase())}`; };

/* WORN BY in words (iq-m5-302): the set's type, its callings and the paths that join it */
export const wornBy = id => { const T = SETS[id]; return T && T.type ? 'Worn by ' + TYPES[T.type].many + wornByWords(T.type, T.also).replace(/^[^:]+/, '') : 'Worn by any hero, of any type.'; };
/* may this hero wear the set whole for its power: the set's type, home or by path, or a calling the old set kept by name */
export const setFor = (id, h) => { const T = SETS[id]; if (!T || !h) return false; if (!T.type) return true; return typesOf(h).includes(T.type) || (T.also || []).includes(h.cls); };
/* the four-piece power's words read for this hero's seat and name (the same size for every seat; O's per-seat readings) */
export function setReading(id, h, name){ const T = SETS[id], P = SET_POWERS[T.power], R = SET_READS[T.power] || {}, seat = h ? seatOf(h) : 'blow', w = R[seat] || P[7];
  const v = powerText(T.power, setPowerV(id)).length ? w.replace(/\{v\}/g, (() => { const t = powerText(T.power, setPowerV(id)), m = t.match(/\d+(\.\d+)?%|\d+(\.\d+)? s(econds)?/); return m ? m[0] : ''; })()) : w;
  const s = name ? v.replace(/the wearer's/g, name + '\'s').replace(/the wearer/g, name) : v; return s.replace(/^([a-z])/, c => c.toUpperCase()); }
/* the tips (view/tips.js adds them): every set, its quest, seals; a function, as the sites are read once everything has loaded */
export const setTips = () => Object.assign({
  itemSet: {title: 'Item sets', what: 'Six sets of four pieces in the legendary band, drawn in sea-green, each with its own trim and colour on the hero.', forWhat: 'Two pieces of a set worn together give its stats; all four give its power, for the callings it is made for.',
    how: 'Masters of Grade V and harder dungeons in a set\'s home drop its pieces now and then; each set\'s quest dungeon always gives one in the end. The Steward fits pieces by the card\'s numbers.'},
  setSeal: {title: 'Set seals', what: 'What a second copy of a set piece is worth: salvaged, it gives its set\'s seal.', forWhat: 'Four seals and an ember shard make a piece of the set the guild is missing.',
    how: `The Steward keeps a copy of each piece for every Company hero of the set's type and salvages the rest. At the forge, ${SETQ.seals} seals and an ember shard make a missing piece (CHOOSE PIECE on the forge's MAKE NEW tab); one seal refits or renews a piece.`},
  setCopies: {title: 'A copy for each hero', what: 'A set is chased once for every hero of the Company of its type: each of them can wear it whole.', forWhat: 'A second knight, or a newcomer in seat five, has a chase of their own.',
    how: 'The set\'s quest stays open until every Company hero of its type has a copy of every piece, and opens again when one joins. The Steward keeps that many copies of each piece; past that, a copy salvages into a seal.', page: 'sets'},
  setRefit: {title: 'Fitted armour', what: 'A set\'s armour drops cut in the weight of the hero it dropped for: plate, leather or cloth.', forWhat: 'So every calling of a set\'s type can wear its armour, whatever they wear.',
    how: `On the forge's IMPROVE A PIECE tab, with the stash piece chosen, Refit cuts it to another weight for one of the set's seals and a little gold. The Steward refits a piece for the Company hero who lacks it.`, page: 'sets'},
  setRenew: {title: 'Renewing a set piece', what: 'A set piece is made at the level it was found and stays there.', forWhat: 'Renewed, it is what a fresh find at its wearer\'s level would be, never past what they can wear.',
    how: `Renew on the forge's IMPROVE A PIECE tab, with the piece chosen: one of the set's seals (two for an ancestral piece) and gold. The Steward renews a Company hero's piece once it falls about ${FORGE_SET.behind} levels behind them, above twice the reserve.`, page: 'sets'},
  setPick: {title: 'The forge\'s piece', what: 'Four seals make a piece of the set the guild still wants: you choose which.', forWhat: 'The no-luck road to a whole set, steered by you.',
    how: 'CHOOSE PIECE under SET PIECES on the forge\'s MAKE NEW tab picks it, and the armour is cut for the hero who lacks it. Left alone, the Steward picks the piece for the hero it helps most.', page: 'sets'},
  setPlan: {title: 'The Steward\'s set plan', what: 'The Steward weighs a whole set the guild could put on a hero against the best single pieces they wear.', forWhat: 'A lone set piece does little; whole, the set does something no single piece does.',
    how: 'He fits the whole set when it does more by the card\'s numbers, and says so on the card. With the Company away, his rider takes the whole set out to its hero, who puts it all on at once. Choose the pieces yourself on the hero\'s page to keep it in your hands.', page: 'sets'},
  setMark: {title: 'A whole set\'s look', what: 'A hero in a whole set wears its own mark over their armour (a tabard and crest, a ragged hide, a fur ruff, a mossy shawl, a stole, a travelling cloak), a ring on the ground and its idle air; the portrait takes its frame and the map their cloak its colour.', forWhat: 'To see at a glance who wears a set whole. Two pieces show a slow mote in its colour.',
    how: 'Wear every piece of a set of the hero\'s type. The first time a hero is seen in it, the ring draws itself and the pieces light one after another.', page: 'sets'},
  setComplete: {title: 'SET COMPLETE!', what: 'The call over the piece the guild still wanted last of a set; any other set piece calls its set\'s name.', forWhat: 'So the find that finishes a set is not missed.',
    how: 'Nothing to do: the call, a gold chronicle line and the finder\'s word come with the last piece the guild wanted of a set.', page: 'sets'},
  oneSetPower: {title: 'One whole set at a time', what: 'Only one whole set\'s power is alive on a hero at once: the larger set, then the finer.', forWhat: 'Keeps the numbers honest across ten slots.',
    how: 'Another set\'s two pieces still give their stats beside it. Sets never take the weapon or the off hand.', page: 'sets'},
  setQuest: {title: 'A set\'s quest', what: 'One dungeon in each set\'s home keeps what is left of it.', forWhat: 'Clearing it again and again is the sure way to finish the set: a piece always comes in the end. Between goes the Steward tries a dungeon near by the Company has never been in, if it is a fair fight.',
    how: 'In the quest book once a piece is found or the Company nears its level, open until every Company hero of the set\'s type has it whole. Each dry clear makes the next likelier. PURSUE NOW sends the Company.'}
}, Object.fromEntries(SET_IDS.map(id => [`iset:${id}`, {title: SETS[id].name, what: SETS[id].tale, forWhat: `Two pieces: ${twoWords(id)}. ${SETS[id].steps ? 'Three, four and five' : 'All ' + ({3: 'three', 4: 'four', 5: 'five'})[SETS[id].pieces.length]}: ${fourWords(id)}${SETS[id].steps ? ' (half of it at three, all of it at four, more at five).' : ''}`,
  how: `${wornBy(id)} ${whereFrom(id)}`}])));
/* where a set comes from, in words (the tips; iq-m5-353 for the sets that are not a region's) */
export function whereFrom(id){ const T = SETS[id], q = (siteById(T.quest) || {}).name, RN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'], gw = T.grades ? (T.grades[1] > 10 ? `Grade ${RN[T.grades[0]]} and harder` : `Grade ${RN[T.grades[0]]} to ${RN[T.grades[1]]}`) : 'Grade V and harder';
  if (T.src === 'rift') return 'Only from the Hollow Rifts: now and then a Rift\'s sure piece is one, likelier in the themed season that leans to it.';
  if (T.src === 'rifthard') return `Its pieces come only out of the hardest Hollow Rifts, from rank ${T.rank}: now and then one is the Rift's sure piece.`;
  if (T.src === 'beast') return 'Made, never dropped: when the guild takes part in a great beast\'s kill, the Company brings home a part of it, and the forge makes the piece from it (THE FORGE, MAKE, BEASTCRAFT).';
  if (T.src === 'any') return `Any master of a ${gw} dungeon may leave a piece now and then, from rank ${T.rank}, and its quest is at ${q || 'one of them'}.`;
  return `${T.region ? `Its home region's ${gw} masters drop its pieces now and then` : `Its pieces turn up in any ${gw} dungeon, rarely`}${T.rank ? `, from rank ${T.rank}` : ''}, and its quest is at ${q || 'one of them'}.`; }

SETHOOK.beastPart = beastPart; SETHOOK.riftSetPiece = riftSetPiece;      /* (iq-m5-353: sim/beasts.js and sim/rifts.js call through these) */
