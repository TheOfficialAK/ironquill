/* Tales about the roads (iq-m5-265, the user's tick: agreed with the rumours that are sometimes wrong of iq-m5-188).
   Keepers in a town and the towns' talk tell of a road out of it: bandits on it, a bridge out, or a quicker way along it.
   About one tale in four is false, one in ten from a firm source (a trusted friend, the Map Room); the truth is settled
   from the sim's own stream when the tale is first told (the realm's seed, the stretch, the tale's number), never the
   talk's. Kept with who said it and how sure (g.realm.roadTales), shown in the quest book's LEGENDS beside the dungeons'
   rumours, never counted.
   The Steward weighs an open tale lightly when he plans a journey (sim/travel.js planTrip: the claim nudges the cost of
   that stretch in his reckoning only, ROADTALE.weigh; the hours are the road's own). What is true plays lightly too: a
   true quicker way is a little quicker (ROADTALE.quick), a true bridge out a little slower by the ford (ROADTALE.bridge),
   true bandits make the road's dangers a little likelier (sim/events.js roadEvents, ROADTALE.bandits). A road the
   Company travels settles the tales of its stretches (sim/trip.js, roadTalesWalked). Rough on purpose: the long road
   moves by a little at most. */
import { rng, hashSeed } from './rng.js';
import { dayNo } from './realm.js';
import { NODES } from './realm.js';
import { placeById } from './world.js';
import { stretches, stretchName } from './roads.js';
import { SOURCES } from './tales.js';

export const ROADTALE = {off: .25, firm: .1, keep: 16, open: 4, lapse: 28,      /* lapse: a tale nobody has travelled goes stale after a month (the pre-deploy review, iq-m5-270) */
  weigh: {bandits: 1.12, bridge: 1.2, quick: .9},      // the Steward's reckoning of a stretch while a tale of it is open
  quick: .95, bridge: 1.06, bandits: 1.25};             // what is true: the hours, and the road's dangers
export const ROAD_CLAIMS = {bandits: ['there are bandits on it these days', 'a band has been robbing carts along it'],
  bridge: ['a bridge on it is out', 'the bridge on it went in the last flood'],
  quick: ['there is a quicker way along it, a drovers\' track', 'a new cut along it saves an hour or so']};
export const ROAD_TRUTH = {bandits: {told: 'True: there were bandits on it.', false: 'Not so: the road was quiet.'},
  bridge: {told: 'True: the bridge was out, and they went round by a ford.', false: 'Not so: the bridge stood.'},
  quick: {told: 'True: the track was quicker.', false: 'Not so: there was no quicker way.'}};
const fix = g => { const R = g.realm; return R.roadTales || (R.roadTales = {n: 0, list: []}); };
const nodeOf = id => id === 'hall' || id === 'town' ? id : (placeById(id) || {}).node || null;
/* the truth of a tale (pure) */
export function roadTruth(seed, id, n, firm){ const r = rng(hashSeed('roadtruth', seed >>> 0, id, n)); return r() < (firm ? ROADTALE.firm : ROADTALE.off) ? 'false' : 'told'; }
/* open: told, not yet travelled and not gone stale (pure: read by the plan, the dangers, the talk and the book alike) */
export const isOpen = (g, t) => t.set == null && dayNo(g) - (t.day || 0) < ROADTALE.lapse;
const openOn = (g, id) => (((g.realm || {}).roadTales || {}).list || []).find(t => t.st === id && isOpen(g, t)) || null;
/* a road out of a place is told of (a keeper's word, the towns' talk): returns the words, or '' when there is nothing new */
export function tellRoad(g, place, src){
  if (!g || !g.realm || !place) return ''; const n0 = nodeOf(place); if (!n0) return '';
  const T = fix(g); for (const t of T.list) if (t.set == null && !isOpen(g, t)){ t.set = dayNo(g); t.lapsed = true; }      /* gone stale: let go, never reported as true or false */
  const open = T.list.filter(t => isOpen(g, t)); if (open.length >= ROADTALE.open) return '';
  const L = [...stretches().values()].filter(s => (s.a === n0 || s.b === n0) && !openOn(g, s.id)).sort((a, b) => a.id < b.id ? -1 : 1); if (!L.length) return '';
  const n = ++T.n, r = rng(hashSeed('roadclaim', g.realm.seed >>> 0, place, n)), s = L[Math.floor(r()*L.length)];
  const kind = s.river && r() < .45 ? 'bridge' : r() < .55 ? 'bandits' : 'quick', firm = (SOURCES[src] || SOURCES.talk)[1], claim = ROAD_CLAIMS[kind][Math.floor(r()*ROAD_CLAIMS[kind].length)];
  T.list.push({id: n, st: s.id, kind, claim, src: SOURCES[src] ? src : 'talk', firm, place, day: dayNo(g), truth: roadTruth(g.realm.seed, s.id, n, firm)});
  trim(T);
  return ` On ${stretchName(s)}, they say ${claim}${firm ? '' : ', though nobody seemed sure'}.`;
}
function trim(T){ const done = T.list.filter(t => t.set != null); if (done.length > ROADTALE.keep){ const drop = new Set(done.slice(0, done.length - ROADTALE.keep).map(t => t.id)); T.list = T.list.filter(t => !drop.has(t.id)); } }
const keyOf = (a, b) => a < b ? a + '|' + b : b + '|' + a;
/* the Steward's reckoning of a stretch (sim/travel.js plan0's cost only) */
export function roadWeigh(g, a, b){ const t = a != null && b != null && openOn(g, keyOf(a, b)); return t ? ROADTALE.weigh[t.kind] : 1; }
/* what is true of a stretch, in hours (sim/travel.js: both the cost and the hours) */
export function roadTrue(g, a, b){ if (a == null || b == null) return 1; const t = openOn(g, keyOf(a, b)); if (!t || t.truth !== 'told') return 1; return t.kind === 'quick' ? ROADTALE.quick : t.kind === 'bridge' ? ROADTALE.bridge : 1; }
/* for the plan's cache */
export const roadTalesKey = g => (((g.realm || {}).roadTales || {}).list || []).filter(t => isOpen(g, t)).map(t => t.id).join(',');
/* the stretches a path runs along (both ends on it) */
function along(pts){ if (!pts || pts.length < 2) return []; const has = new Set(pts.map(p => Math.round(p[0]) + ',' + Math.round(p[1])));
  const at = n => NODES[n] && has.has(Math.round(NODES[n][0]) + ',' + Math.round(NODES[n][1])); return [...stretches().values()].filter(s => at(s.a) && at(s.b)).map(s => s.id); }
/* the road's dangers on a journey (sim/events.js roadEvents): true bandits on the way make them a little likelier */
export function roadTaleDanger(g, pts){ const T = (g.realm || {}).roadTales; if (!T || !T.list.length) return 1; const on = new Set(along(pts));
  return T.list.some(t => isOpen(g, t) && t.kind === 'bandits' && t.truth === 'told' && on.has(t.st)) ? ROADTALE.bandits : 1; }
/* the Company has travelled a path (sim/trip.js, at the journey's end): its stretches' tales settled, told in the feed */
export function roadTalesWalked(g, pts){
  const T = (g.realm || {}).roadTales; if (!T || !T.list.length) return; const on = new Set(along(pts)), R = g.realm;
  for (const t of T.list){ if (!isOpen(g, t) || !on.has(t.st)) continue; t.set = dayNo(g);
    R.feed.push({day: dayNo(g), text: `${cap(stretchName(stretches().get(t.st)))}: ${ROAD_TRUTH[t.kind][t.truth]}`, good: t.kind === 'quick' ? t.truth === 'told' : t.truth === 'false', bad: t.kind !== 'quick' && t.truth === 'told'}); }
  if (R.feed.length > 60) R.feed.splice(0, R.feed.length - 60); trim(T);
}
const cap = t => t ? t[0].toUpperCase() + t.slice(1) : t;
/* the quest book's lines for a road tale */
export function roadTaleLines(g, t){ const P = t.place && placeById(t.place), src = (SOURCES[t.src] || SOURCES.talk)[0], s = stretches().get(t.st);
  return {name: cap(stretchName(s)), head: `${cap(src)}${P ? ` in ${P.name}` : ''}: ${t.claim}${t.firm ? '' : ' (not sure of it)'}.`, end: isOpen(g, t) ? 'Not yet travelled.' : t.lapsed || t.set == null ? 'Never travelled; the tale went stale.' : ROAD_TRUTH[t.kind][t.truth], settled: !isOpen(g, t)}; }
export function heardRoads(g){ const L = (((g.realm || {}).roadTales || {}).list || []).slice(); return L.filter(t => isOpen(g, t)).reverse().concat(L.filter(t => !isOpen(g, t)).reverse()); }
/* the policing's eyes */
export function roadTaleFaults(g){ const out = [], T = (g.realm || {}).roadTales; if (!T) return out; const open = {};
  for (const t of T.list){ if (t.truth !== roadTruth(g.realm.seed, t.st, t.id, t.firm)) out.push(`road tale ${t.id}: its truth changed`);
    if (!ROAD_TRUTH[t.kind] || !SOURCES[t.src] || !stretches().get(t.st)) out.push(`road tale ${t.id}: unknown kind, source or road`);
    if (isOpen(g, t)){ if (open[t.st]) out.push(`${t.st}: two road tales open`); open[t.st] = 1; } }
  if (T.list.filter(t => isOpen(g, t)).length > ROADTALE.open) out.push('too many road tales open');
  return out; }
export const ROADTALE_TIPS = {
  roadTale: {title: 'Tales of the roads', what: 'What people say of a road: bandits on it, a bridge out, a quicker way along it. Most are true; some are not.',
    forWhat: 'The Steward weighs them a little when he plans a journey. What is true plays a little: a quicker way is quicker, a bridge out sends them round by a ford, bandits make trouble likelier.',
    how: 'Heard from keepers and the towns\' talk (a friend\'s word and the Map Room\'s are surest). Kept in the quest book\'s LEGENDS, settled once the Company has travelled the road; a tale nobody travels goes stale after a month or so.'}};
