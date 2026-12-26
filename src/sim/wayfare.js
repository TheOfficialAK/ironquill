/* The third batch's things of the fairs, the caravans, the war camps, the new villages and the realm (iq-m5-189;
   sim/pursuits.js dispatches to here; the spec docs/m5-places-spec.md and docs/m5-places-ideas.json, signed off in
   rounds 4 and 5). Each is an activity of the life engine (sim/life.js, {pu: 1}) worked out here, as sim/pastimes.js
   does for the second batch:
     the mummers (each fair, once, an evening)   the players stage the guild's own deeds: spirits or blushes, a laugh line
                                                 for a hero whose deed is in the play, renown once a fair and once a
                                                 festival month at most
     the beast show (a fair now and then)         the Company buys the caged beast free, or it breaks out first and is
                                                 chased down: the fair's regard, the Bestiary notes the kind (no kills),
                                                 the guild's menagerie takes it in when the wing is built
     signing on (a caravan's camp)                the Company guards the caravan while it stays: a guard's pay once, the
                                                 caravan's market a little cheaper (sim/services.js priceK), bandits drawn
     far tales (a caravan's camp, at night)       word of the far edges of the map: the farthest of the new dungeons from
                                                 the hall charted, a far lasting one heard of; a curio from far away
     the house's sortie (a war camp, once)        the house rides out against a lair near by (it is gone from the map) or a
                                                 Cult band: the house's regard (a good deal), experience, a cut of the
                                                 spoils, wounds of an hour or two; settled by the odds, never a contract
     the house's drill (a war camp's mornings)    experience and a little of the house's regard
     the first year (a new village of the world)  hands lent over the stays: the village's regard, and with enough hands its
                                                 next service sooner (a smithy, a shrine, a notice board: only what it
                                                 lacks, twice at most), a founding stone that names the guild
     a fitting (five places)                      one piece fitted against one dungeon weather (sim/run.js wxFit): a fur
                                                 lining (Hrimgard, frost), oilcloth (Reedmarsh, flooded halls), an ash veil
                                                 (Cinderhold, sifting ash), a sharkskin grip (Saltmere, rain seeping in)
                                                 and silk padding (Highmoor, cold drafts); one a piece, a new one replaces
                                                 the old, the same weather never counted twice for a hero, never a stat
     a rival town's challenge (four pairs)        a great deed for one town cools its old rival a little (never down a step)
                                                 and now and then that rival's champion waits there for the Company: a bout
                                                 or a contest; won, the rival town's regard
   Every reward is small and capped; wounds are of an hour or two; everything draws from the stream the life engine
   passes in, or its own seeded ones. State lives in g.realm.wayfare (made when first wanted). */
import { like, isFront, isRanged, usesMana } from './classes.js';
import { rng, hashSeed } from './rng.js';
import { placeById, PLACES } from './world.js';
import { dayNo, gradeOfLevel, SITES, unheard, NODES } from './realm.js';
import { tripsOf } from './rivals.js';
import { addRep, HOUSES } from './houses.js';
import { findCurioId } from './curios.js';
import { addRegard, STEP_AT, stepOf } from './places.js';
import { FAMILIES } from './monsters.js';
import { wingOn } from './wings.js';
import { FIT, FIT_BY_K, fitKinds, fitWord } from './fitting.js';
export { FIT, FIT_BY_K, fitKinds, fitWord };
const SLOTS = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring', 'ring2', 'trinket'];      // (sim/items.js SLOTS)
/* (sim/changes.js's own, kept here so this file never imports the changing world: the life engine imports this) */
const dynBump = g => { const D = g.realm && g.realm.dyn; if (D) D.v = (D.v || 0) + 1; };
const busySite = (g, id) => { const R = g.realm, T = R.trip; return !!((T && (T.site === id || T.place === id)) || R.next === id || ((g.squads && g.squads.list) || []).some(q => q.trip && q.trip.site === id) || ((R.rivals && R.rivals.list) || []).some(q => tripsOf(q).some(T => T.site === id))); };

/* the knobs (renown and levels stay on the three-month road; gold modest) */
export const WF_TUNE = {
  mummers: {renownCap: 1, laugh: .08, blush: .3},
  beast: {odds: .55, fee: 4, out: .3, catch: .5, ranger: .15, strong: .1, hurt: .35, regard: 3},
  sign: {pay: 3, bandits: .35, win: .55, front: .06, price: .9},
  tales: {chart: .45, far: .3, curio: .25, gap: 2},
  sortie: {base: .5, grade: .08, front: .04, won: 25, lost: 8, xp: .02, cut: 3},
  drill: {xp: .004, rep: 1, cap: 4},
  first: {hands: 6, grows: 2, regard: 3},
  fit: {fee: 2.5, soft: .4},
  rival: {big: 10, span: 14, cool: 1.5, send: .5, again: 28, waits: 21, win: .5}};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const has = (h, t) => !!h && (h.traits || []).includes(t);
const W0 = g => { const R = g.realm; return R.wayfare || (R.wayfare = {}); };
const sub = (g, k) => { const W = W0(g); return W[k] || (W[k] = {}); };
const ptOf = P => P ? (P.x != null ? [P.x, P.y] : NODES[P.node] || [0, 0]) : [0, 0];
const lvOf = (g, names) => { const L = names.map(n => (g.heroes[n] || {}).lv || 1); return L.length ? L.reduce((a, b) => a + b, 0)/L.length : 1; };
const tripParty = g => (((g.realm && g.realm.trip) || {}).party || []).filter(n => g.heroes[n]);
function keep(g, id, place, name, how, done){ const c = findCurioId(g, id, place, name, how); if (c) done.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); return c; }

/* ------------------------------------------------------------------ the mummers play the guild (fair-mummers) */
/* what the realm has heard of the guild: its latest great deed (the hall's trophies), and the Company's heroes named in
   the good news of late (the feed) */
function deedsHeard(g){ const T = (g.trophies || []).filter(t => t && t.name && t.look !== 'laurel' && !/Laurel/.test(t.name)), last = T[T.length - 1];
  const feed = ((g.realm && g.realm.feed) || []).slice(-40).filter(f => f.good), C = (g.company && g.company.members) || Object.keys(g.heroes);
  const named = C.filter(n => g.heroes[n] && feed.some(f => (f.text || '').includes(n)));
  return {deed: last ? last.name.replace(/^The /, 'the ').replace(/«G»/g, 'the guild') : null, named}; }
function mummers(g, L, name, place, H, r, X){
  const day = Math.floor(H/24), T = WF_TUNE.mummers, M = sub(g, 'mum'), h = g.heroes[name];
  let S = M[place]; if (!S){ const D = deedsHeard(g); S = M[place] = {day, deed: D.deed, named: D.named, seen: [], renown: false}; }
  S.seen.push(name); const first = S.seen.length === 1, done = [], fx = {mood: .06, bondAll: .02};
  if (first){ const R = sub(g, 'mumRenown'), cyc = Math.floor(day/28); if ((R[cyc] || 0) < T.renownCap){ R[cyc] = (R[cyc] || 0) + 1; S.renown = true; fx.renown = 1; }
    for (const k of Object.keys(R)) if (+k < cyc - 2) delete R[k]; }
  const inPlay = S.named.includes(name), what = S.deed ? `the guild's fight against ${S.deed}` : 'how the guild was founded among the ruins';
  if (inPlay){ const blush = has(h, 'proud') || has(h, 'cautious') ? T.blush*1.5 : T.blush;
    if (r() < blush){ fx.mood = .02; return {fx, done, luck: 0, text: `The mummers at {place} play ${what}, and the player who is {hero} gets the best line of the night; {hero} goes red to the ears while the crowd roars.`}; }
    fx.mood = .06 + T.laugh; if (first) keep(g, 'pz_mask', place, name, `Given to ${name} by the mummers at ${X.P.name}, after the play`, done);
    return {fx, done, luck: 1, text: `The mummers at {place} play ${what}, badly and loudly, with a painted dragon; the player who is {hero} gets the laugh line, and {hero} laughs loudest of all.`}; }
  return {fx, done, luck: 0, text: `{hero} watches the mummers at {place} play ${what}: the painted dragon falls over twice, and nobody minds.`};
}

/* ------------------------------------------------------------------ the beast show (fair-beast-show) */
const BEASTS = {beast: 'an owlbear cub', brood: 'a great spider the size of a dog', troll: 'a troll whelp in chains', giant: 'a young tusker from the high fells'};
/* this fair's beast, if it has one (seeded by the fair: now and then) */
export function beastOf(g, P){ if (!P || P.kind !== 'fair') return null; const r = rng(hashSeed('beastshow', g.realm.seed, P.id)); if (!(r() < WF_TUNE.beast.odds)) return null;
  const fam = r.pick(Object.keys(BEASTS).filter(f => FAMILIES[f])); return {fam, what: BEASTS[fam]}; }
function beastshow(g, L, name, place, H, r, X){
  const T = WF_TUNE.beast, B = beastOf(g, X.P), S = sub(g, 'beast'), h = g.heroes[name], done = [];
  if (!B || S[place]) return {fx: {mood: .02}, luck: 0, done, text: '{hero} looks in at the beast show at {place}: the cage stands empty, and the showman sells pictures of what was in it.'};
  const fee = Math.round(X.U*T.fee*(X.placeRec(place).price || 1)), note = () => { const BZ = g.bestiary || (g.bestiary = {}), sh = BZ.shown || (BZ.shown = {}); sh[B.fam] = (sh[B.fam] || 0) + 1; };
  const menagerie = () => { if (!wingOn(g, 'menagerie')) return ''; const Mn = sub(g, 'menagerie'), list = Mn.list || (Mn.list = []); list.push({fam: B.fam, what: B.what, day: dayNo(g), place}); if (list.length > 12) list.splice(0, list.length - 12); return ' It goes to the guild\'s menagerie, to be kept and studied in the open.'; };
  if (!(r() < T.out) && g.gold >= fee){ X.spend(fee); S[place] = {day: dayNo(g), freed: true, fam: B.fam}; note(); done.push(`The beast's price: ${fee} gold.`); keep(g, 'pz_collar', place, name, `Off ${B.what} the Company freed at ${X.P.name}`, done);
    const m = menagerie(); X.feed(`At ${X.P.name}, ${name} buys ${B.what} free of the beast show.${m}`, true);
    return {fx: {mood: .1, regard: T.regard, xp: .002}, done, luck: 1, text: `{hero} buys ${B.what} free of the showman at {place}${m ? ', and it goes home to the guild\'s menagerie' : ' and walks it out past the last tent to the wild'}; the fair cheers.`}; }
  // it breaks out first: a chase through the fairground
  const p = T.catch + (like(h.cls, ['ranger']) ? T.ranger : 0) + (has(h, 'strong') ? T.strong : 0) + (has(h, 'brave') ? .05 : 0), caught = r() < p, w = r() < T.hurt ? r.int(1, 2) : 0;
  S[place] = {day: dayNo(g), freed: false, caught, fam: B.fam}; note();
  if (caught){ const m = menagerie(); X.feed(`${B.what.replace(/^./, c => c.toUpperCase())} breaks out of the beast show at ${X.P.name}; ${name} runs it down before it hurts anyone.${m}`, true);
    return {fx: Object.assign({mood: .08, regard: T.regard + 1, xp: .004}, w ? {wound: w} : {}), done, luck: 1, text: `${B.what.replace(/^./, c => c.toUpperCase())} breaks out of its cage at {place} and bolts through the tents; {hero} runs it down by the horse lines${w ? ' and takes a bite for it' : ''}, and the showman never gets it back.`}; }
  return {fx: Object.assign({mood: -.03, regard: 1, xp: .003}, w ? {wound: w} : {}), done, luck: -1, text: `${B.what.replace(/^./, c => c.toUpperCase())} breaks out of its cage at {place}; {hero} chases it through the fairground${w ? ', is knocked flat into a pie stall' : ''}, and it is away into the woods. Nobody is badly hurt.`};
}

/* ------------------------------------------------------------------ signing on with the caravan (car-ride-along) */
/* while the Company rides as its guards, the caravan's market sells to it at WF_TUNE.sign.price (sim/services.js guardK) */
function signon(g, L, name, place, H, r, X){
  const T = WF_TUNE.sign, S = sub(g, 'sign'), done = [], P = X.P; for (const k of Object.keys(S)) if (!placeById(k)) delete S[k];      // a caravan gone takes its terms with it
  const party = X.party.length ? X.party : [name], front = party.filter(n => g.heroes[n] && isFront(g.heroes[n].cls)).length;
  const fight = r() < T.bandits, won = !fight || r() < T.win + front*T.front + (lvOf(g, party) > 20 ? .05 : 0), pay = won ? T.pay : T.pay/2;
  S[place] = {day: dayNo(g), by: name, fight, won};
  if (won) keep(g, 'pz_seal', place, name, `Given to ${name} by the master of ${P.name}`, done);
  done.push('While the caravan stays, its market sells to the Company at a guard\'s discount.');
  X.feed(`The Company signs on as guards with ${P.name}${fight ? won ? ', and sees off the bandits who come for the wagons' : ', and the bandits who come for the wagons get away with a cart' : ''}.`, won);
  return {fx: Object.assign({gold: pay, mood: won ? .08 : -.03, xp: fight ? .006 : .002}, fight && !won ? {wound: 2} : fight ? {wound: r() < .3 ? 1 : 0} : {}), done, luck: fight ? (won ? 1 : -1) : 0,
    text: !fight ? '{hero} signs the Company on as guards with the caravan master of {place}, and rides the ring of wagons on watch: a quiet stretch, and a guard\'s pay.'
      : won ? 'Bandits come for the wagons of {place} at dusk; {hero} and the Company meet them at the ring, and they run for the trees. The caravan master pays the guards in full.'
      : 'Bandits come for the wagons of {place} at dusk and get away with a cart in the fight; {hero} takes a cut for it, and the caravan master pays half.'};
}

/* ------------------------------------------------------------------ tales from the edge of the map (car-far-tales) */
function fartales(g, L, name, place, H, r, X){
  const T = WF_TUNE.tales, R = g.realm, done = [], S = sub(g, 'tales'), hall = NODES.hall || [0, 0], day = dayNo(g); S[place] = S[place] || {}; S[place][name] = day;
  const far = s => Math.hypot(s.x - hall[0], s.y - hall[1]);
  if (r() < T.chart){ const s = SITES.filter(q => q.dyn && !q.gone && ['lair', 'ruin', 'cave', 'crypt'].includes(q.dyn) && (!R.sites[q.id] || R.sites[q.id].state === 'rumour')).sort((a, b) => far(b) - far(a))[0];
    if (s){ R.sites[s.id] = Object.assign(R.sites[s.id] || {clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}, {state: 'charted'});
      X.feed(`Round the fire of ${X.P.name}, a merchant tells ${name} of ${s.name}, far out past the guild's usual roads; the guild charts it.`, true); done.push(`${s.name} is on the guild's map now.`);
      return {fx: {mood: .06, xp: .003}, done, luck: 1, text: `A merchant at the fire of {place} draws {hero} a map in the ashes with a stick: ${s.name}, far out past the guild's roads, and how to find it.`}; } }
  if (r() < T.far){ const s = SITES.filter(q => !q.dyn && !unheard(g, q) && !R.sites[q.id]).sort((a, b) => far(b) - far(a))[0];
    if (s){ R.sites[s.id] = {state: 'rumour', clears: 0, visits: 0, last: null, quietUntil: 0, grown: 0}; done.push(`The guild has heard of ${s.name} now, though it is not charted.`);
      return {fx: {mood: .05, xp: .002}, done, luck: 0, text: `By the fire of {place} an old drover tells {hero} of ${s.name}, at the far edge of the map; the kind of place, he says, a guild would mount an expedition for.`}; } }
  if (!keep(g, 'pz_fartale', place, name, `Given to ${name} by a merchant from past the edge of the map, at ${X.P.name}`, done)) return {fx: {mood: .06, curio: T.curio}, done, luck: 0, text: '{hero} sits late at the fire of {place} while the merchants talk of the far coasts and the lands past the Frostspine, where no guild has been.'};
  return {fx: {mood: .08}, done, luck: 1, text: '{hero} sits late at the fire of {place}; a merchant from the far coast, pleased with the company, presses a strange compass on {hero} for the road.'};
}

/* ------------------------------------------------------------------ the house's sortie (war-sortie) */
/* the lair or ruin nearest the camp, if one is near enough, and nobody else is bound for it */
function sortieFoe(g, P){ const [px, py] = ptOf(P);
  return SITES.filter(q => q.dyn && !q.gone && !q.quest && ['lair', 'ruin', 'cave', 'crypt'].includes(q.dyn) && !busySite(g, q.id) && Math.hypot(q.x - px, q.y - py) < 700).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py))[0] || null; }
function sortie(g, L, name, place, H, r, X){
  const T = WF_TUNE.sortie, P = X.P, S = sub(g, 'sortie'), house = HOUSES[P.house] ? P.house : null, hn = house ? HOUSES[house].name : 'the house';
  let R0 = S[place];
  if (!R0){ const s = sortieFoe(g, P), party = X.party.length ? X.party : [name], grade = s ? s.grade || 1 : gradeOfLevel(Math.round(lvOf(g, party))), front = party.filter(n => isFront((g.heroes[n] || {}).cls)).length;
    const pg = gradeOfLevel(Math.round(lvOf(g, party))), p = clamp(T.base + T.grade*(pg - grade) + T.front*front, .3, .9), won = r() < p;
    R0 = S[place] = {day: dayNo(g), site: s ? s.id : null, foe: s ? s.name : 'a Cult band camped in the woods', won, by: name};
    if (house) addRep(g, house, won ? T.won : T.lost, 'sortie');
    if (won && s){ s.gone = dayNo(g); dynBump(g); }
    X.feed(`${hn} rides out from ${P.name} against ${R0.foe}, the Company beside its soldiers: ${won ? (s ? `the lair is cleared, and gone from the map` : 'the band is scattered') : 'they are thrown back, and nobody is lost'}.`, won); }
  const done = [], won = R0.won, w = won ? (r() < .35 ? 1 : 0) : r.int(1, 2), lead = R0.by === name;
  if (lead && won) keep(g, 'pz_sortie', place, name, `Given to ${name} by ${hn} after the sortie from ${P.name}`, done);
  if (lead) done.push(won ? `${hn} counts the guild among its friends: a good deal of its regard. A cut of the spoils for the Company.` : `${hn} thanks the guild for standing with it.`);
  return {fx: Object.assign({xp: won ? T.xp : T.xp*.6, mood: won ? .1 : -.04}, lead && won ? {gold: T.cut} : {}, lead && won && !R0.site ? {cult: -1} : {}, w ? {wound: w} : {}), done, luck: won ? 1 : -1,
    text: won ? `{hero} rides out under ${hn}'s banner from {place} against ${R0.foe}; the house's soldiers and the Company break them in a hard fight${w ? ', and {hero} takes a cut' : ''}.`
      : `{hero} rides out under ${hn}'s banner from {place} against ${R0.foe}; the line breaks, and the house falls back in good order with its wounded, {hero} among them.`};
}

/* ------------------------------------------------------------------ drill with the house's men (war-drill) */
function housedrill(g, L, name, place, H, r, X){
  const T = WF_TUNE.drill, P = X.P, S = sub(g, 'drill'), rec = S[place] || (S[place] = {rep: 0, by: {}}), day = Math.floor(H/24), h = g.heroes[name]; rec.by[name] = day;
  const house = HOUSES[P.house] ? P.house : null, hn = house ? HOUSES[house].name : 'the house';
  if (house && rec.rep < T.cap){ addRep(g, house, T.rep, 'drill'); rec.rep += T.rep; }
  return {fx: {xp: T.xp, mood: .03}, done: [], luck: 0, text: isFront(h.cls) ? `{hero} drills ${hn}'s pikemen on the ground before the command tent at {place}, and shows the sergeants a trick or two of their own.` : `{hero} drills at dawn with ${hn}'s men at {place}, on the ground before the command tent, until the sergeant is satisfied.`};
}

/* ------------------------------------------------------------------ the first year (nv-first-year) */
const GROWS = ['smithy', 'shrine', 'board', 'stables'];
export const firstOf = (g, id) => ((g.realm && g.realm.wayfare && g.realm.wayfare.first) || {})[id] || null;
function firstyear(g, L, name, place, H, r, X){
  const T = WF_TUNE.first, P = X.P, S = sub(g, 'first'), rec = S[place] || (S[place] = {n: 0, grown: [], stone: false, by: {}}), done = []; rec.by[name] = L.since; rec.n++;
  const work = ['digs out the new well with the settlers', 'helps raise the frame of a barn', 'sets fence posts round the new fields', 'thatches a cottage roof', 'clears stones from the new plots'][r.int(0, 4)];
  if (rec.n >= T.hands*(rec.grown.length + 1) && rec.grown.length < T.grows){ const svc = GROWS.find(s => !P.services.includes(s));
    if (svc){ P.services.push(svc); rec.grown.push(svc); dynBump(g); const word = {smithy: 'a smithy', shrine: 'a shrine', board: 'a notice board', stables: 'stables'}[svc];
      X.feed(`With the guild's hands, ${P.name} has ${word} of its own sooner than anyone hoped.`, true); done.push(`${P.name} has ${word} now.`);
      if (!rec.stone){ rec.stone = true; done.push(`The settlers cut the guild's name into the founding stone by the well, among those who helped ${P.name} stand.`); keep(g, 'pz_stone', place, name, `Cut from the founding stone of ${P.name}`, done); } } }
  return {fx: {regard: T.regard, mood: .06, bondAll: .02, xp: .002}, done, luck: 0, text: `{hero} ${work} at {place}, and eats with the settlers in their common hut after.`};
}

/* ------------------------------------------------------------------ local crafts against the weather (local-craft) */
/* the piece to fit: the most exposed hero's (by what the weather harms), a piece of a slot it suits that is not already
   fitted against this weather; the player's own pick, g.realm.wayfare.fitFor {hero, slot}, first when it still fits */
export function fitPick(g, place, party){ const F = FIT[place]; if (!F) return null; const names = party.filter(n => g.heroes[n]);
  const want = g.realm.wayfare && g.realm.wayfare.fitFor, ok = (n, s) => { const it = g.heroes[n] && g.heroes[n].gear && g.heroes[n].gear[s]; return it && !(it.fit && it.fit.k === F.k) && !fitKinds(g.heroes[n].gear).includes(F.k) ? it : null; };
  if (want && (!want.place || want.place === place) && names.includes(want.hero) && F.slots.includes(want.slot) && ok(want.hero, want.slot)) return {n: want.hero, s: want.slot, it: ok(want.hero, want.slot), yours: true};
  const order = names.slice().sort((a, b) => (F.who(g.heroes[b].cls) ? 1 : 0) - (F.who(g.heroes[a].cls) ? 1 : 0));
  for (const bare of [true, false]) for (const n of order) for (const s of F.slots){ const it = ok(n, s); if (it && (!bare || !it.fit)) return {n, s, it}; } return null; }      // (a bare piece before one fitted against another weather)
/* the player's own pick (iq-m5-216, the history audit: "a screen to pick which piece a local craft fits"; view/fitsheet.js):
   in person, in one of the five towns while the Company stays there, any worn piece of a slot the craft fits, on a hero of
   the Company here. Kept as g.realm.wayfare.fitFor {hero, slot, place} and read first by fitPick when it still fits; the
   Steward's pick otherwise. fitChoices: the rows the sheet shows [{n, s, it, ok, why, was}] (ok false: that piece, or another
   of the hero's, already carries this fitting), the Steward's own pick without yours, yours, and whether this stay's
   fitting is done. Read only */
export function fitChoices(g, place, party){ const F = FIT[place]; if (!F) return {rows: [], steward: null, yours: null, done: false, F: null};
  const names = (party || []).filter(n => g.heroes[n]), W = (g.realm && g.realm.wayfare) || {}, want = W.fitFor && (!W.fitFor.place || W.fitFor.place === place) ? W.fitFor : null, rows = [];
  for (const n of names){ const gear = g.heroes[n].gear || {}, has = fitKinds(gear).includes(F.k);
    for (const sl of F.slots){ const it = gear[sl]; if (!it) continue; const here = !!(it.fit && it.fit.k === F.k);
      rows.push({n, s: sl, it, ok: !here && !has, why: here ? 'fitted' : has ? 'other' : null, was: !here && it.fit && FIT_BY_K[it.fit.k] ? FIT_BY_K[it.fit.k].what : null}); } }
  const keep = W.fitFor; W.fitFor = null; const st = fitPick(g, place, names); if (keep) W.fitFor = keep; else delete W.fitFor;
  const yours = want && rows.some(q => q.ok && q.n === want.hero && q.s === want.slot) ? {n: want.hero, s: want.slot} : null;
  const done = !!(g.life && g.life.place === place && (W.fit || {})[place] === g.life.since);
  return {rows, steward: st ? {n: st.n, s: st.s} : null, yours, done, F}; }
/* choose a piece (hero null: back to the Steward's pick); in person only (here). 'ok', 'away' or 'fits' (it cannot take
   this fitting) */
export function setFitFor(g, place, hero, slot, here){ const W = W0(g);
  if (!here) return 'away';
  if (hero == null){ if (W.fitFor && (!W.fitFor.place || W.fitFor.place === place)) delete W.fitFor; return 'ok'; }
  const C = fitChoices(g, place, [hero]), row = C.rows.find(q => q.n === hero && q.s === slot); if (!row || !row.ok) return 'fits';
  W.fitFor = {hero, slot, place}; return 'ok'; }
function fitting(g, L, name, place, H, r, X){
  const F = FIT[place], S = sub(g, 'fit'); S[place] = L.since; const pick = F && fitPick(g, place, X.party.length ? X.party : [name]);
  if (!pick) return {fx: {mood: .02}, done: [], luck: 0, text: '{hero} looks over the fitters\' work at {place}: every piece the Company would have fitted already is.'};
  const was = pick.it.fit, done = []; pick.it.fit = {k: F.k, place, day: dayNo(g)};
  done.push(`${pick.n}'s ${pick.it.name}: ${F.what} against ${F.against}${was && FIT_BY_K[was.k] ? `, in place of its ${FIT_BY_K[was.k].what}` : ''}.`);
  if (g.realm.wayfare.fitFor && g.realm.wayfare.fitFor.hero === pick.n) delete g.realm.wayfare.fitFor;
  return {fx: {gold: -WF_TUNE.fit.fee, mood: .04}, done, luck: 0, text: pick.n === name ? `{hero} has the fitters of {place} work ${F.what} into their ${pick.it.name}, against ${F.against} below ground.`
    : `{hero} takes ${pick.n}'s ${pick.it.name} to the fitters of {place}, who work ${F.what} into it against ${F.against} below ground.`};
}

/* ------------------------------------------------------------------ towns that compete (town-rivalries) */
export const RIVALS = [['highmoor', 'saltmere', 'a bout with blunted swords in the square, court against harbour'], ['cinderhold', 'hrimgard', 'an axe-throw and a wrestle, iron against furs'],
  ['reedmarsh', 'fenwick', 'a punt race through the channels, for the eel rights'], ['millbrook', 'thornby', 'a horseshoe-throw and an arm-wrestle on the inn table, for the better inn on the road']];
export const rivalOf = id => { for (const [a, b, c] of RIVALS){ if (a === id) return {id: b, how: c}; if (b === id) return {id: a, how: c}; } return null; };
/* the life engine tells of regard won in a place (sim/life.js finish); a great deed there (a run of regard within a fortnight)
   cools its old rival a little (never down a step, never below nothing) and now and then sends that town's champion to wait
   for the Company there. recOf: the life engine's placeRec */
export function noteRegard(g, place, v, H, recOf, feed){
  if (!(v > 0) || !g.realm) return; const P2 = rivalOf(place); if (!P2 || !placeById(P2.id)) return;
  const T = WF_TUNE.rival, S = sub(g, 'rival'), day = Math.floor(H/24), G = S.gain || (S.gain = {}), e = G[place] && day - G[place].day <= T.span ? G[place] : (G[place] = {v: 0, day});
  e.v += v; if (e.v < T.big) return; delete G[place];
  const key = [place, P2.id].sort().join(':'), last = (S.last || (S.last = {}))[key]; if (last != null && day - last < T.again) return; S.last[key] = day;
  const rec = recOf(P2.id); if (rec && rec.regard > 0){ const floor = Math.max(0, STEP_AT[stepOf(rec.regard)] === -Infinity ? 0 : STEP_AT[stepOf(rec.regard)]); rec.regard = Math.max(floor, rec.regard - T.cool); }
  const CH = S.ch || (S.ch = {}), r = rng(hashSeed('rivaltown', g.realm.seed, place, day));
  if (!CH[P2.id] && r() < T.send){ CH[P2.id] = {from: place, day, until: day + T.waits, how: P2.how};
    feed(`Word of the guild's deeds in ${placeById(place).name} reaches ${placeById(P2.id).name}, its old rival: its champion will wait there for the Company, for ${P2.how.split(',')[0]}.`); } }
export const challengeAt = (g, place, day) => { const C = g.realm && g.realm.wayfare && g.realm.wayfare.rival && g.realm.wayfare.rival.ch && g.realm.wayfare.rival.ch[place]; return C && !C.done && C.until >= day ? C : null; };
function challenge(g, L, name, place, H, r, X){
  const day = Math.floor(H/24), C = challengeAt(g, place, day), h = g.heroes[name], T = WF_TUNE.rival;
  if (!C) return {fx: {mood: .02}, luck: 0, done: [], text: '{hero} asks after the champion of {place}, who has gone home.'};
  const pop = X.population(place).filter(p => !p.head && !/beggar|child|elder|priest|nurse|widow|baby/.test(p.role || '')), champ = pop.length ? r.pick(pop).name : 'the town\'s champion', from = (placeById(C.from) || {name: 'its rival'}).name;
  const p = clamp(T.win + (isFront(h.cls) ? .08 : 0) + (has(h, 'strong') ? .07 : 0) + (has(h, 'glory') ? .03 : 0), .3, .8), won = r() < p; C.done = {day, hero: name, won, champ};
  const w = !won && r() < .3 ? 1 : 0;
  X.feed(`${champ} of ${X.P.name} meets ${name} in ${C.how.split(',')[0]}: ${won ? `${name} wins, and ${X.P.name} owns the guild is worth its name, ${from} or no` : `${champ} wins, and ${X.P.name} crows over ${from} for a week`}.`, won);
  return {fx: Object.assign({mood: won ? .12 : -.05, regard: won ? 5 : 1, xp: .003}, w ? {wound: w} : {}), done: [], luck: won ? 1 : -1,
    text: won ? `{hero} answers ${champ}, the champion of {place}, in ${C.how}; {hero} wins, and {place} grudgingly cheers the guild that did so much for ${from}.`
      : `{hero} answers ${champ}, the champion of {place}, in ${C.how}; ${champ} wins, and {place} cheers its own${w ? '. A bruise or two' : ''}.`};
}

/* ------------------------------------------------------------------ the life engine's hooks */
/* (a function, hoisted, so sim/pursuits.js can read it even when a view imports this file before the life engine) */
export function wayfareDone(){ return {mummers, beastshow, signon, fartales, sortie, housedrill, firstyear, localfit: fitting, challenge}; }
export const WAYFARE_DONE = wayfareDone();
/* may a hero take part now (the flags of c.pu) */
export function wayfareCtx(g, L, name, place, H){
  const P = placeById(place); if (!P || !g.realm) return {}; const W = g.realm.wayfare || {}, day = Math.floor(H/24), h = g.heroes[name]; if (!h) return {};
  const out = {};
  if (P.kind === 'fair'){ const M = (W.mum || {})[place]; out.mummerOk = !M || (M.day === day && !M.seen.includes(name)); out.beastOk = !!beastOf(g, P) && !(W.beast || {})[place]; }
  if (P.dyn === 'caravan' && !P.guild){ out.signOk = !(W.sign || {})[place]; const t = ((W.tales || {})[place] || {})[name]; out.taleOk = t == null || day - t >= WF_TUNE.tales.gap; }
  if (P.dyn === 'war' && !P.guild){ out.sortieOk = !(W.sortie || {})[place]; const d = (W.drill || {})[place]; out.drillOk = !(d && d.by[name] === day); }
  if (P.dyn === 'village' && !P.guild){ const f = (W.first || {})[place]; out.firstOk = !(f && f.by[name] === L.since); }
  if (FIT[place]) out.fitOk = (W.fit || {})[place] !== L.since && g.gold >= 30 && !!fitPick(g, place, tripParty(g).length ? tripParty(g) : [name]);
  out.challengeOk = !!challengeAt(g, place, day);
  return out; }
/* what a building's sheet says of its own thing (view/lifesheet.js, beside pastimeLines): [{text, col, tip}] */
export function wayfareLines(g, P, svc, H){ if (!P || !g.realm) return []; const out = [], W = g.realm.wayfare || {};
  if (svc === 'mummerscart'){ const M = (W.mum || {})[P.id]; out.push({text: M ? `Tonight's play: ${M.deed ? `the guild's fight against ${M.deed}` : 'how the guild was founded'}.` : 'Once a fair, of an evening, the players stage the guild\'s own deeds.', col: M ? 'cream' : 'faint', tip: 'sig:fair-mummers'}); }
  if (svc === 'beastwagon'){ const B = beastOf(g, P), S = (W.beast || {})[P.id]; out.push({text: !B ? 'The cage is empty at this fair.' : S ? (S.freed ? `The Company bought ${B.what} free.` : S.caught ? `${B.what.replace(/^./, c => c.toUpperCase())} broke out, and the Company ran it down.` : `${B.what.replace(/^./, c => c.toUpperCase())} broke out and got away.`) : `In the cage: ${B.what}.`, col: B && !S ? 'cream' : 'faint', tip: 'sig:fair-beast-show'}); }
  if (svc === 'masterwagon'){ const S = (W.sign || {})[P.id]; out.push({text: S ? 'The Company rides as this caravan\'s guards: its market sells to it at a guard\'s discount.' : 'The caravan master takes on guards here.', col: S ? 'gold' : 'faint', tip: 'sig:car-ride-along'}); }
  if (svc === 'commandtent'){ const S = (W.sortie || {})[P.id]; if (S) out.push({text: `The house rode out against ${S.foe}, the Company beside it, and ${S.won ? 'won' : 'was thrown back'}.`, col: S.won ? 'gold' : 'faint', tip: 'sig:war-sortie'}); else out.push({text: 'The house is mustering a sortie against the dark near by.', col: 'faint', tip: 'sig:war-sortie'}); }
  if (svc === 'settlerhut'){ const f = firstOf(g, P.id); if (f && f.stone) out.push({text: 'A founding stone by the well names the guild among those who helped the village stand.', col: 'gold', tip: 'curio:pz_stone'});
    out.push({text: f && f.grown.length ? `Raised with the guild's hands: ${f.grown.join(', ').replace('board', 'the notice board')}.` : 'Each time the Company stops here it lends the settlers a hand.', col: 'faint', tip: 'sig:nv-first-year'}); }
  if (svc === 'fitter'){ const F = FIT[P.id]; if (F) out.push({text: `Here: ${F.what}, against ${F.against} below ground. One fitting a piece.`, col: 'cream', tip: 'fitting'}); }
  if (P.id){ const C = challengeAt(g, P.id, Math.floor(H/24)); if (C && svc === 'board') out.push({text: `${P.name}'s champion waits for the Company: ${C.how}.`, col: 'gold', tip: 'challenge'}); }
  return out; }
