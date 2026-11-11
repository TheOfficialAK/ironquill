/* More to do in every place, the trailhead hamlets (iq-m5-208; the user, 11 Nov: Cragfoot and Fernhythe came with the
   epic journeys, iq-m5-187, and had almost nothing of their own to do). Built in the style of the third batch
   (sim/pursuits1.js, which dispatches here): each a life-engine activity with {pu: 1}, a building of its own
   (sim/places.js SIGS, BUILDINGS), a set piece (view/townstage3.js), the follow card's words (view/perform.js), tips with
   a HOW (view/placetips.js) and lines in THE GUILD'S HANDBOOK (places3).
     Cragfoot, at the foot of the High Fells:
       out with the fell guides (the guides' hut, by day, once a stay)   a hero walks the Crag Trail's first miles with
                                  the guides, over the scree and probing the snow bridges with a staff: the fells' roads
                                  hold fewer surprises for a few days (sim/puhooks.js roadDangerK); a slip on the scree
                                  costs an hour or two
       the mule string (the mule fold, by day)  a hero leads the mules up to the shielings with the hamlet's supplies: a
                                  little gold from the shepherds, the hamlet's regard; a kick now and then
       the fell lamp (the guides' hut, on dark nights)  a hero sits up with the lamp hung on the hut for whoever is still
                                  out on the fell: a climber brought down safe, the guides' thanks; now and then another
                                  light far up where no path runs, and the legend of the lamp on the fell heard
     Fernhythe, on the edge of the Deepweald:
       felling with the woodcutters (the woodcutters' lodge, by day)  a hero swings an axe at the forest's edge: a share
                                  of the timber's price, the hamlet's regard, experience; a falling branch, an hour or two
       the first loaf (the woodcutters' lodge, at dawn or dusk, once a stay)  a hero carries the lodge's loaf to where the
                                  Greenway goes in under the trees; now and then the hart is seen, and its blessing goes
                                  with the Company to its next contract (sim/puhooks.js placesDepart)
       the Wealdkin's moot (the moot-lodge, by day, once a stay)  a hero sits with a Wealdkin envoy come out of the trees:
                                  leaf-salve for the road (a draught), word of which ways under the trees are watched (the
                                  Deepweald's roads hold fewer surprises for a few days)
   Every reward is small and capped: never renown, never more than a breath of experience; wounds of an hour or two. Draws
   only from the stream the life engine passes in, or seeded hashes, so a stay replays exactly. State lives in g.realm.pu,
   made as it is needed (old saves load as they were). */
import { hashSeed } from './rng.js';
import { dayNo } from './realm.js';
import { findCurioId } from './curios.js';
import { legendsOf } from './legends.js';
import { like, isFront } from './classes.js';
import { PU_TUNE, fellOn, mootOn } from './puhooks.js';

const has = (h, t) => !!h && (h.traits || []).includes(t);
const night = H => Math.floor((H - 12)/24);
const PU = g => g.realm.pu || (g.realm.pu = {});
function shared(L, key, day, make){ const S = L.pu || (L.pu = {}); for (const k of Object.keys(S)) if (S[k].day < day - 3) delete S[k]; return S[key] || (S[key] = Object.assign(make(), {day})); }
function keep(g, id, place, name, how, done){ const c = findCurioId(g, id, place, name, how); if (c) done.push(`${c.name.replace(/^./, m => m.toUpperCase())} goes in the Company's pack for the cabinet.`); return c; }
/* the place's own legend, heard (once) through the life engine's hook */
function hearOwn(g, X, id, done){ const P = X.P, lg = P ? legendsOf(P, g.realm.seed).find(q => q.id === id) : null;
  if (!lg || ((g.life || {}).legends || {})[lg.id] || !X.hearLegend) return false; if (X.hearLegend(lg)){ done.push(`The legend of ${lg.name.replace(/^The /, 'the ')} is in the quest book now.`); return true; } return false; }

/* ------------------------------------------------------------------ out with the fell guides (cf-fell-guides) */
function fellGuide(g, L, name, place, H, r, X){
  const T = PU_TUNE.fell, R = PU(g), h = g.heroes[name], done = [], ranger = like(h.cls, ['ranger']) > 0; R.fellStay = L.since;
  if (r() < (ranger ? T.slip/2 : T.slip)) return {fx: {wound: r.int(1, 2), mood: -.03, regard: 1}, luck: -1, done, text: 'The scree runs under {hero}\'s boots on the fellside above {place}; the guides catch the rope, and {hero} comes down grazed, with a new respect for loose stone.'};
  R.fell = {until: dayNo(g) + T.days, from: name}; done.push('For a few days the High Fells\' roads hold fewer surprises for the Company.');
  if (r() < T.staff) keep(g, 'pz_ferrule', place, name, `Given to ${name} by the fell guides of ${X.P.name}`, done);
  return {fx: {regard: 2, xp: .004, mood: .04 + (ranger ? .02 : 0)}, luck: 1, done, text: r.pick([
    '{hero} walks the first miles of the Crag Trail above {place} with the fell guides, probing each snow bridge with a staff before anyone steps on it, and marking the one that sagged.',
    '{hero} goes up the scree above {place} with the guides, resetting the marker poles the wind threw down and learning which stones move.',
    'The guides of {place} take {hero} up to the first snow bridge of the trail; they test it with a staff, listen to it, and send the Company the long way round.'])};
}

/* ------------------------------------------------------------------ the mule string (cf-mule-string) */
function muleString(g, L, name, place, H, r, X){
  const T = PU_TUNE.mule, done = [], h = g.heroes[name]; (L.puMule || (L.puMule = {}))[name] = Math.floor(H/24);
  if (r() < T.kick) return {fx: {wound: 1, mood: -.02, regard: 1}, luck: -1, done, text: 'The lead mule of {place}\'s string takes against {hero} at the first bend and kicks; {hero} limps the rest of the way up to the shielings, and the mule goes on as if nothing happened.'};
  if (r() < T.bell) keep(g, 'pz_mulebell', place, name, `Given to ${name} by the muleteers of ${X.P.name}`, done);
  return {fx: {gold: .5, regard: 2, mood: .05 + (has(h, 'cheerful') ? .02 : 0), bondAll: .01}, luck: 1, done, text: r.pick([
    '{hero} leads the mule string up from {place} to the high shielings with salt, flour and lamp oil, and comes down with cheese and the shepherds\' coin.',
    '{hero} walks at the head of {place}\'s mules up the stony track to the shielings, talking the stubborn one round every bend.'])};
}

/* ------------------------------------------------------------------ the fell lamp (cf-fell-lamp) */
/* a dark night above Cragfoot: no moon to speak of, seeded per night */
export const lampNight = (g, n) => hashSeed('felllamp', g.realm.seed, n) % 1000 < PU_TUNE.lamp.night*1000;
function fellLamp(g, L, name, place, H, r, X){
  const T = PU_TUNE.lamp, done = [], n = night(H); shared(L, 'lamp:' + n, Math.floor(H/24), () => ({by: name}));
  const w = r.weighted([['climber', T.climber], ['quiet', 1 - T.climber - T.light], ['light', T.light]]);
  if (w === 'light'){ hearOwn(g, X, 'cf-lamp', done);
    return {fx: {mood: .04, xp: .002}, luck: 0, done, text: 'Near midnight, keeping the lamp at {place}, {hero} sees another light far up the fellside where no path runs; it moves a while, and goes out. The guides do not want to talk about it.'}; }
  if (w === 'quiet') return {fx: {mood: .03, regard: 1}, luck: 0, done, text: '{hero} sits up with the fell lamp at {place} until the small hours, trimming its wick; nobody is out on the fell tonight, and the guides are glad of it.'};
  const fx = {mood: .07, regard: 3}; if (r() < T.recruit) fx.recruit = 1;
  if (r() < T.flint) keep(g, 'pz_flint', place, name, `Given to ${name} by the guides of ${X.P.name} after a night at the fell lamp`, done);
  return {fx, luck: 1, done, text: 'A climber benighted on the fell sees the lamp {hero} keeps at {place} and comes down to it, half frozen; {hero} goes out to meet them on the last of the scree and brings them in to the fire.'};
}

/* ------------------------------------------------------------------ felling with the woodcutters (fh-woodcutters) */
function felling(g, L, name, place, H, r, X){
  const T = PU_TUNE.felling, done = [], h = g.heroes[name], strong = has(h, 'strong') || isFront(h.cls); (L.puFell || (L.puFell = {}))[name] = Math.floor(H/24);
  if (r() < (strong ? T.branch*.6 : T.branch)) return {fx: {wound: r.int(1, 2), mood: -.02, regard: 1}, luck: -1, done, text: 'A dead branch comes down out of the canopy as the oak {hero} is felling at {place} goes over; the woodcutters shout in time, but not quite in time.'};
  if (r() < T.wedge) keep(g, 'pz_wedge', place, name, `Given to ${name} by the woodcutters of ${X.P.name}`, done);
  return {fx: {gold: .6, regard: 2, xp: .003, mood: .04 + (strong ? .02 : 0)}, luck: 1, done, text: r.pick([
    '{hero} spends the day at the forest\'s edge above {place} with the woodcutters, taking turns at the axe until an ash comes down where they wanted it.',
    '{hero} works the two-handed saw with an old woodcutter of {place} through a fallen beech, and the lodge pays a share of the timber.',
    '{hero} swings an axe with the woodcutters of {place} at the forest\'s edge; the old trees deeper in, they say, are the Wealdkin\'s, and nobody touches those.'])};
}

/* ------------------------------------------------------------------ the first loaf (fh-first-loaf) */
function firstLoaf(g, L, name, place, H, r, X){
  const T = PU_TUNE.hart, R = PU(g), done = [], h = g.heroes[name], when = H % 24 >= 12 ? 'At dusk' : 'At first light'; R.loafStay = L.since;      // (deer come to the forest's edge at dawn and dusk)
  const seen = r() < T.seen + (has(h, 'pious') || like(h.cls, ['ranger']) > 0 ? T.pious : 0);
  if (seen){ R.hart = {day: dayNo(g), from: name}; done.push('The hart\'s blessing goes with the Company on its next contract.'); hearOwn(g, X, 'fh-hart', done);
    if (r() < T.stamp) keep(g, 'pz_loafstamp', place, name, `Given to ${name} by the woodcutters of ${X.P.name}`, done);
    return {fx: {mood: .09, regard: 2, xp: .002}, luck: 1, done, text: `${when} {hero} sets the woodcutters' loaf on the stone where the Greenway goes in under the trees above {place}; when {hero} looks back from the edge, a great hart is standing over it, moss in its antlers.`}; }
  return {fx: {mood: .04, regard: 1}, luck: 0, done, text: `${when} {hero} carries the woodcutters' loaf from {place} to the stone where the Greenway goes in under the trees, and leaves it there. Nothing comes; it seldom does.`};
}

/* ------------------------------------------------------------------ the Wealdkin's moot (fh-weald-moot) */
function wealdMoot(g, L, name, place, H, r, X){
  const T = PU_TUNE.moot, R = PU(g), done = []; R.mootStay = L.since; R.moot = {until: dayNo(g) + T.days, from: name};
  done.push('For a few days the Deepweald\'s roads hold fewer surprises for the Company.');
  const fx = {xp: .003, regard: 2, mood: .05};
  if (r() < T.salve){ fx.draughts = 1; done.push('Leaf-salve for the road, as good as a draught.'); }
  if (r() < T.charm) keep(g, 'pz_leafcharm', place, name, `Given to ${name} by a Wealdkin envoy at ${X.P.name}`, done);
  return {fx, luck: 1, done, text: r.pick([
    'A Wealdkin envoy comes out of the trees to the moot-lodge at {place}, and sits a long hour with {hero}, saying little; before going back under the leaves they say which ways are watched.',
    '{hero} trades salt and news for leaf-salve with the Wealdkin at the moot-lodge of {place}, and learns where the Greenway is quiet this week and where it is not.'])};
}

/* ------------------------------------------------------------------ the life engine's hooks (through sim/pursuits1.js) */
export const NORTH_DONE = {fellguide: fellGuide, mulestring: muleString, felllamp: fellLamp, felling, firstloaf: firstLoaf, wealdmoot: wealdMoot};
export function northCtx(g, L, name, place, H){
  if (place !== 'cragfoot' && place !== 'fernhythe') return {};
  const h = g.heroes[name], R = g.realm.pu || {}, day = Math.floor(H/24), nt = night(H), pu = L.pu || {}, since = L.since, out = {};
  const other = id => Object.entries(L.acts || {}).some(([n, a]) => n !== name && a && a.id === id && a.until > H);
  if (place === 'cragfoot'){ out.fellOk = R.fellStay !== since && !other('fellguide'); out.muleOk = !(L.puMule && L.puMule[name] === day); out.lampOk = lampNight(g, nt) && !pu['lamp:' + nt] && !other('felllamp'); }
  else { out.fellingOk = !(L.puFell && L.puFell[name] === day); out.loafOk = R.loafStay !== since && !other('firstloaf'); out.mootOk = R.mootStay !== since && !other('wealdmoot'); }
  return out;
}
/* what the buildings' sheets say (view/lifesheet.js through pursuits1.js placesLines) */
export function northLines(g, P, svc){ const out = [], R = g.realm.pu || {};
  if (svc === 'guidehut'){ out.push(fellOn(g) ? {text: 'The guides have walked the trail: the High Fells\' roads hold fewer surprises for now.', col: 'gold', tip: 'fellWay'} : {text: 'Once a stay a hero walks the trail\'s first miles with the guides.', col: 'faint', tip: 'fellWay'});
    out.push({text: 'On dark nights the guides hang the fell lamp here for whoever is still out on the fell.', col: 'faint', tip: 'sig:cf-fell-lamp'}); }
  if (svc === 'mulefold') out.push({text: 'By day a hero may lead the mule string up to the shielings.', col: 'faint', tip: 'sig:cf-mule-string'});
  if (svc === 'fellerslodge'){ out.push({text: 'By day a hero may fell with the woodcutters at the forest\'s edge.', col: 'faint', tip: 'sig:fh-woodcutters'});
    out.push(R.hart ? {text: 'The hart was seen at the Greenway: its blessing waits for the Company\'s next contract.', col: 'gold', tip: 'hartBlessing'} : {text: 'Once a stay, at dawn or dusk, a hero carries a loaf to the Greenway.', col: 'faint', tip: 'hartBlessing'}); }
  if (svc === 'mootlodge') out.push(mootOn(g) ? {text: 'The Wealdkin said which ways are watched: the Deepweald\'s roads hold fewer surprises for now.', col: 'gold', tip: 'wealdWord'} : {text: 'Once a stay a hero sits with the Wealdkin envoy here.', col: 'faint', tip: 'wealdWord'});
  return out; }
