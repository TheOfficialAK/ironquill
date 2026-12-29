/* Your word on the road (29 Dec, the owner: "i want the game to feel ALIVE. instead of just the heroes marching place to
   place"): some things the Company comes to on the road can be settled his way. While they are still a little way off he
   may say what is to be done; with no word the Steward's choice stands, exactly as it was settled when they set out
   (sim/events.js). What can be done goes by who is there: a hero with the words, or the back, for it (reading: calling,
   nature, a stat, level), known beforehand and said plainly, never thrown for. A fight is a real one, fought like any
   other. A word can be changed or taken back until they are almost there (SHUT), never while it plays out. It never pays
   more gold or renown than the Steward's own choice would have, so the climb is no quicker for it: what it changes is
   how it goes, whose regard they have, how they feel after, and what stands by that road when they next pass
   (g.realm.roadmarks, laid by view/roadstrip.js, whoever chose). Save: T.events[i].word (his choice) and .own (the
   Steward's, kept whole until it happens). */
import { TOLL, POACH, eventById, restage } from './events.js';
import { statsOf, statMod } from './herostats.js';
import { repTier, fixHouses, HOUSES } from './houses.js';
import { rankIndex, along } from './realm.js';
import { like } from './classes.js';
import { traitsOf } from './people.js';
import { movedFrac } from './company.js';
import { legAt } from './travel.js';

const DAY = 1800;
export const WORD = {open: 160, shut: 40, need: 5, easy: 8, marks: 12, keep: 56, near: 40, same: 12};      // clock seconds before it, the reading asked, what the road remembers (how many, days, map pixels seen from and taken for one place)

/* what a hero brings to it: calling, nature, a stat above or below what is usual, and years of it */
export function reading(h, t){ if (!h) return 0; const S = statsOf(h), lv = h.lv || 1; return (like(h.cls, t.who) ? 3 : 0) + (traitsOf(h).some(x => t.trait.includes(x)) ? 3 : 0) + statMod(S[t.stat], lv) + Math.min(3, Math.floor(lv/25)); }
const best = (g, T, t) => T.party.filter(n => g.heroes[n]).map(n => ({n, v: reading(g.heroes[n], t)})).sort((a, b) => b.v - a.v)[0] || {n: T.party[0], v: 0};
const TALK = {who: ['knight', 'cleric', 'bard'], trait: ['cheerful', 'brave', 'loyal', 'pious'], stat: 'wil', no: 'Nobody here has the words for it.'}, BACK = {who: ['knight', 'berserker'], trait: ['strong'], stat: 'str', no: 'Nobody here is strong enough.'};
/* the guild's own weight in a talk with a lord's men: that house's regard, and its rank */
const weight = (g, e) => (HOUSES[e.houseKey] ? repTier((fixHouses(g).rep || {})[e.houseKey] || 0) : 0) + Math.min(2, Math.floor(rankIndex(g.realm.rank)/2));
const out = (id, i) => { const [, q] = eventById(id).out[i]; return {text: q.text, fx: q.fx || {}, luck: 0, branch: i}; };

/* each thing on the road that takes his word: what is asked, and what can be done. test: who can do it; res(hero, sure):
   the result, one of the event's own where it has one; is: which of the event's own results are the same choice */
export const WORDS = {
  toll: {ask: 'Toll men have chained the road ahead.', opts: [
    {k: 'pay', label: 'PAY THEM', say: 'About {gold} gold.', is: ['pay'], res: () => Object.assign({branch: 'pay'}, TOLL.pay, {luck: 0, text: 'A lordling\'s men have chained the road to {dest}. On your word the Company pays the toll in full, and the chain comes down.'})},
    {k: 'talk', label: 'TALK THEM DOWN', say: '{hero} has the words for it.', test: TALK, add: weight, is: ['free', 'bargain', 'deal'], res: (h, sure) => Object.assign({branch: sure ? 'free' : 'bargain'}, TOLL[sure ? 'free' : 'bargain'])},
    {k: 'round', label: 'GO ROUND', say: 'Back, and by another road.', is: ['round'], res: () => Object.assign({branch: 'round'}, TOLL.round, {text: 'A lordling\'s men have chained the road to {dest}. On your word the Company turns back and goes round by another way.'})},
    {k: 'fight', label: 'CUT THE CHAIN', say: 'It will come to blows.', is: ['fight', 'refused', 'greed'], res: () => Object.assign({branch: 'fight'}, TOLL.fight, {text: 'A lordling\'s men have chained the road to {dest}. On your word {hero} cuts the chain, and the toll men draw steel.'})}]},
  poachers: {ask: 'Gamekeepers are chasing a family onto the road.', opts: [
    {k: 'hand', label: 'STAND ASIDE', say: 'A lord will be pleased.', is: ['hand'], res: () => Object.assign({branch: 'hand'}, POACH.hand, {text: 'A poacher\'s family runs across the road to {dest} with a lord\'s gamekeepers behind them. On your word the Company stands aside and the keepers take them. {house} thanks the guild; the Company is quiet for a while.'})},
    {k: 'talk', label: 'TALK THE KEEPERS ROUND', say: '{hero} has the words for it.', test: TALK, is: ['shelter'], res: () => Object.assign({branch: 'shelter'}, POACH.shelter)},
    {k: 'fight', label: 'STAND IN THE WAY', say: 'It will come to blows.', is: ['fight'], res: () => Object.assign({branch: 'fight'}, POACH.fight)}]},
  deserters: {ask: 'Three hungry deserters wait by the road.', opts: [
    {k: 'feed', label: 'FEED THEM', say: 'About {gold} gold of bread.', cost: .2, is: [0], res: () => out('deserters', 0)},
    {k: 'send', label: 'SEND THEM ON', say: 'Costs nothing. They stay hungry.', is: [1], res: () => ({branch: 'sent', luck: 0, fx: {mood: -.01}, text: 'Three half-starved deserters beg bread at the roadside. On your word the Company keeps its bread and points them to the next village.'}),
      npcs: [{look: 'tf_beggar', at: 'set'}, {look: 'tf_man_d', at: 'set'}, {look: 'tf_man_a', at: 'set'}], spec: {map: 'road', beats: {any: [['walk', 'mid'], ['say', 'npc0', 'Bread? Anything? We have not eaten in days.'], ['say', 'hero', 'We have a long road and little of it ourselves.'], ['act', 'hero', 'point', 2], ['say', 'hero', 'There is a village that way. They need hands for the ditches.'], ['say', 'npc1', 'Ditches. Well. It is a roof.'], ['npc', 0, 'south'], ['npc', 1, 'south'], ['npc', 2, 'south'], ['say', 'other', 'I keep thinking about the thin one.'], ['walk', 'end']]}}}]},
  mud: {ask: 'A carter\'s wagon is stuck fast in the mud.', opts: [
    {k: 'push', label: 'PUT A SHOULDER TO IT', say: '{hero} is strong enough.', test: BACK, is: ['ok'], res: () => Object.assign({branch: 'ok', luck: 1}, eventById('mud').ok)},
    {k: 'unload', label: 'UNLOAD IT FIRST', say: 'Slower, and everyone gets muddy.', is: ['bad'], res: () => ({branch: 'bad', luck: 0, fx: {mood: -.02}, text: 'A carter\'s wagon sits to its axles in mud. On your word the Company unloads it sack by sack, walks it out empty and loads it again.'})}]},
  rivalblock: {ask: 'Heroes of {rival} are standing across the road.', opts: [
    {k: 'way', label: 'GIVE THEM THE ROAD', say: 'They will talk about it.', is: [0], res: () => out('rivalblock', 0)},
    {k: 'talk', label: 'TALK THEM ASIDE', say: '{hero} has the words for it.', test: TALK, is: [], res: () => ({branch: 'talked', luck: 1, fx: {mood: .02}, text: 'Heroes of {rival} stand across the road. {hero} walks up alone, says something that makes the nearest of them laugh, and they let the Company by.'}),
      npcs: [0, 1, 2].map(i => ({look: 'rival', at: 'bar' + i, exact: 1})), spec: {map: 'road', beats: {any: [['walk', 'mid'], ['say', 'npc0', 'Road\'s closed. Go round.'], ['say', 'hero', 'All of it? You have brought very little rope.'], ['act', 'npc1', 'cheer', 1.6], ['say', 'npc1', 'He has you there.'], ['say', 'npc0', 'Go on, then. Before I think of an answer.'], ['npc', 0, 'north'], ['npc', 1, 'north'], ['npc', 2, 'north'], ['act', 'hero', 'salute', 1.4], ['walk', 'end']]}}},
    {k: 'fight', label: 'STAND FIRM', say: 'It will come to fists.', is: [1], res: () => out('rivalblock', 1)}]}};

const optOf = (id, q) => { const b = q.res.branch != null ? q.res.branch : id === 'mud' ? (q.res.luck > 0 ? 'ok' : 'bad') : q.scene.o.branch; return (WORDS[id].opts.find(o => o.is.includes(b)) || {}).k || null; };
const fill = (g, e, s, hero) => s.replace('{hero}', hero || '').replace('{rival}', (e.vars && e.vars.rival) || 'another guild');

/* what is ahead that takes his word, or null: {e, id, ask, left: clock seconds until it is too late, now: what is chosen, own:
   the Steward's, opts: [{k, label, say, can}]} */
export function wordAhead(g){ const T = g && g.realm && g.realm.trip; if (!T || T.phase !== 'out' || !T.events) return null; const span = T.end - T.start, now = g.clock - T.start;
  const e = T.events.filter(q => !q.done).sort((a, b) => a.at - b.at)[0]; if (!e || !WORDS[e.id] || !e.scene || e.folk || e.sight || e.waylay) return null;
  const to = e.at*span - now; if (to > WORD.open || to < 0) return null; const W = WORDS[e.id], own = optOf(e.id, e.own || e), site = T.kind === 'move' ? null : e.scene.o.grade || 1, U = Math.max(4, Math.round(10*(1 + (site || 1))));
  return {e, id: e.id, ask: fill(g, e, W.ask), left: to - WORD.shut, own, now: e.word || own, by: e.word ? 'you' : 'steward',
    opts: W.opts.map(o => { const B = o.test && best(g, T, o.test), v = B ? B.v + (o.add ? o.add(g, e) : 0) : 99, price = o.k === 'pay' || o.cost ? Math.round(U*(o.cost || .5)) : 0, poor = price > (g.gold || 0) && o.k !== own, can = !poor && v >= WORD.need || o.k === own; return {k: o.k, label: o.label, can, sure: v >= WORD.easy, hero: B ? B.n : null, say: can ? fill(g, e, o.say, B && v < WORD.need ? 'Somebody' : B && B.n).replace('{gold}', price) : poor ? `It takes ${price} gold.` : o.test.no}; })}; }

/* his word: k, or null to take it back. Returns why not, or null */
export function giveWord(g, k){ const A = wordAhead(g); if (!A) return 'It has already happened.'; if (A.left <= 0) return 'They are almost there. It is too late to change it.';
  const T = g.realm.trip, e = A.e, o = k && A.opts.find(q => q.k === k); if (k && (!o || !o.can)) return o ? o.say : 'That can\'t be done here.';
  if (e.own){ const O = e.own; delete e.own; T.events.forEach((q, i) => { q.at = O.at[i]; }); T.end = O.end; for (const f of KEPT) if (O[f] === undefined) delete e[f]; else e[f] = O[f]; }
  delete e.word; if (!k) return null; e.word = k; if (k === A.own) return null;
  const own = {}; for (const f of KEPT) if (e[f] !== undefined) own[f] = e[f]; const W = WORDS[e.id].opts.find(q => q.k === k), hero = o.hero || (own.res.hero && T.party.includes(own.res.hero) ? own.res.hero : T.party[0]);
  const res = Object.assign({}, W.res(hero, o.sure), {hero}); res.fx = Object.assign({}, res.fx); delete e.spec; delete e.npcs; if (W.spec){ e.spec = Object.assign({}, W.spec, {map: own.scene.o.map}); e.npcs = W.npcs; } e.detour = 0;
  restage(g, T, e, res, own); const F = e.res.fx, M = own.res.fx || {}; delete F.detour; e.detour = 0;      // (the hours of the journey are as they were planned: only the time it takes to play it out moves)
  for (const f of ['renown', 'gold']) if ((F[f] || 0) > 0) F[f] = Math.min(F[f], Math.max(0, M[f] || 0));
  e.own = Object.assign(own, {end: T.end, at: T.events.map(q => q.at)}); shift(T, e, (e.halt || 0) - (own.halt || 0)); return null; }
const KEPT = ['res', 'scene', 'halt', 'won', 'turnBack', 'vars', 'houseKey', 'rivalId', 'detour', 'spec', 'npcs', 'wild'];
/* it takes a little longer, or less, to play out: everything after it moves by as much, and nothing before */
function shift(T, e, d){ if (!d) return; const span = T.end - T.start, at = e.at; for (const q of T.events) q.at = (q.at*span + (q !== e && q.at > at ? d : 0))/(span + d); T.end += d; }

/* what stands there afterwards, by how it ended (view/roadstrip.js MARKS) */
const AFTER = {toll: e => e.won === false ? 'toll' : ({free: 'eggs', bargain: 'eggs', deal: 'eggs', pay: 'toll', round: 'toll'})[e.res.branch] || 'broken', poachers: e => e.won === false || e.res.branch === 'hand' ? 'cold' : 'home', deserters: e => optOf('deserters', e) === 'feed' ? 'mend' : 'packs',
  mud: e => optOf('mud', e) === 'push' ? 'cart' : 'planks', rivalblock: e => e.res.branch === 'talked' ? 'fire' : optOf('rivalblock', e) === 'way' ? 'flags' : 'ashes'};
/* it has happened: the Steward's own choice let go, and the road remembers what came of it (from trip.js roadEvent) */
export function wordDone(g, T, e){ if (e.own) delete e.own; if (!AFTER[e.id] || !e.scene || e.folk) return; if (!T.path || T.path.length < 2 || !T.legs) return; const p = along(T.path, legAt(T.legs, movedFrac(T, g.clock)).l), at = {x: p[0], y: p[1]}, day = Math.floor(g.clock/DAY), L = (g.realm.roadmarks || []).filter(m => day - m.day < WORD.keep && Math.hypot(m.x - at.x, m.y - at.y) > WORD.same);
  L.push({id: e.id, k: AFTER[e.id](e), x: Math.round(at.x*10)/10, y: Math.round(at.y*10)/10, day, ...(e.word ? {word: 1} : {}), ...(e.scene.o.land && e.scene.o.land.gap ? {gap: e.scene.o.land.gap, s: e.scene.o.seed, on: e.scene.o.land.terrain} : {})}); g.realm.roadmarks = L.slice(-WORD.marks); }
/* what the road remembers near a point of the map, a day or more after */
export function markNear(g, p){ const day = Math.floor(g.clock/DAY); let b = null; for (const m of g.realm.roadmarks || []){ const d = Math.hypot(m.x - p[0], m.y - p[1]); if (d < WORD.near && day > m.day && day - m.day < WORD.keep && (!b || d < b.d)) b = {m, d}; } return b && b.m; }

/* what is said on passing it again (private: never quoted to the owner) */
const RECALL = {
  eggs: [['They sell eggs out of that toll hut now.', 'Best thing it was ever used for.'], ['No chain. Look at that.', 'Buy something. It would be rude not to.'], ['A penny an egg. He wanted ten for the road.', 'And you cannot fry a road.']],
  toll: [['The chain is back up.', 'We paid for that second bucket of mortar, I think.'], ['They are building a wall now. With a gate.', 'Give it ten years and it will be a castle.'], ['Eyes front. Do not wave at them.', 'I was only going to wave a little.']],
  broken: [['Nobody has cleared that away.', 'Nobody wants to be asked who broke it.'], ['I kept a link of that chain, you know.', 'You keep everything. Your pack rattles.']],
  home: [['There is smoke from the chimney. They stayed.', 'And cabbages. Somebody has plans.'], ['She has seen us. She is waving.', 'Wave back, then. Both arms.'], ['The little one has grown.', 'That is what they do if you let them.']],
  cold: [['This is where they had their fire.', 'I know. Keep walking.'], ['Nobody has slept there since.', 'No.']],
  mend: [['That is them. With the barrow.', 'They look as if they have been eating.'], ['This stretch used to have a hole you could lose a boot in.', 'I did lose a boot in it.']],
  packs: [['They did not get far, then.', 'Far enough to leave their blankets behind.'], ['Cold ashes. Three of them, still.', 'We did tell them which way. I keep saying so.']],
  cart: [['It is the carter! And the same cart.', 'Same mud, too, if it rains.'], ['He is telling somebody about us again.', 'How big was the wagon this time?']],
  planks: [['He has laid planks over it.', 'He might have done that before we carried forty sacks.'], ['Forty sacks.', 'It was thirty-one. I counted every one of them.']],
  flags: [['They have put their banners up where we stood.', 'Two of them. As if one would not say it.'], ['I could trip over that. By accident.', 'Leave it. The rain will have it down.']],
  fire: [['They still camp here, that lot.', 'The tall one owes me a drink.'], ['Is that their tent?', 'It is. Walk quietly or they will want to sing.']],
  ashes: [['My knuckles remember this place.', 'So does his nose.'], ['Quiet along here now.', 'It is quieter for them than for us.']]};
export const recallSay = m => { const L = RECALL[m.k]; return L[Math.abs(Math.round(m.day + m.x)) % L.length]; };
