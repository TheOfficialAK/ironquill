/* The quest log (iq-m5-064, the user's points 1 and 15, 31 Oct: "a quest log of accepted and pending quests, and the
   player can send the Company to do one"; "heroes focus on accepted quests, and the quest list easy to reach").
   One log over the guild's two kinds of quest: the story arcs (sim/arcs.js: the main story, the regions, the houses,
   the Cult, a rival's feud, the Company's own) and the town quests (sim/life.js: asked by people in the places the
   Company stays). Each entry is in one state:
     offered   heard of, not taken up: an arc the Charter leaves to the player, a town quest when the Company has its
               hands full or the Charter leaves it (it lapses after a few days);
     accepted  taken up, by the player or by the Steward by the Charter;
     in hand   accepted, and the Company is working it now (on the road to it, there, or in its dungeon);
     done, lapsed, dropped (set aside by the player).
   The player can ACCEPT an offered quest, DROP an accepted one (never the main story), TRACK one (the Steward works it
   next, ahead of its own picks but after the hall's needs and the wounded), and send the Company to it (GO HERE).
   Never a count of steps or of quests (the road to the end stays unknown, the user, 28 Oct): each entry says where, what
   is needed now in plain words, and why it matters.
   State: g.qlog = {acc: {key: true}, drop: {key: true}, track: key | null, seen: {key: day}, work: {key: day}};
   keys 'arc:<id>' and 'life:<id>'. The Steward reads it through trackedNext (sim/company.js stewardNext); arcs.js
   reads acc and drop in takes. Deterministic: nothing here draws from a random stream. */
import { fixArcs, arcById, journal, KIND_WORD, arcTaken, ownAway, ownWaitWords } from './arcs.js';
import { fixLife, QUESTS, stepText, personById, takeUpLife, QL_TUNE } from './life.js';
import { placeById, REGIONS } from './world.js';
import { siteById, blocked, siteLevel, dayNo, rankIndex, HOUR } from './realm.js';
import { qdFetch, qdLive, qdJournal, qdReady } from './questdungeons.js';
import { placeName, questReach, companyParty, setNext, nextStop, legHours, pathBetween } from './company.js';

export const QLOG_TUNE = {stuck: 18, idle: 10, reach: 6, every: 4};      // (reach, every: a town quest's errand the Steward runs on its own: within so many hours' journey, at most once every so many days)      // hours a tracked town step may hold the Company; days an accepted quest may sit unworked before the policing asks why
export function fixQlog(g){ const Q = g.qlog || (g.qlog = {}); for (const [k, v] of Object.entries({acc: {}, drop: {}, track: null, seen: {}, work: {}})) if (Q[k] === undefined) Q[k] = v; return Q; }
const hourOf = g => (g.realm && g.realm.lastHour != null) ? g.realm.lastHour : Math.floor((g.clock || 0) / HOUR);
const STATE_WORD = {inhand: 'IN HAND', accepted: 'TAKEN UP', offered: 'OFFERED', done: 'DONE', lapsed: 'LAPSED', dropped: 'SET ASIDE'};
export const stateWord = s => STATE_WORD[s] || s.toUpperCase();
const listOf = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';

/* why a tale matters, by its kind (the arcs) */
const KIND_WHY = {main: 'The guild\'s own story: each act opens the next, and its end leads on towards the end game.',
  region: 'One of the region\'s own tales: its people remember who saw it through.',
  house: 'A noble house\'s tale: its favour opens doors (patron contracts and the house\'s perks).',
  cult: 'The fight against the Ashen Cult: every tale finished pushes its threat down.',
  rival: 'A feud with another guild: settled, it changes how they treat the guild.',
  personal: 'One of the Company\'s own tales: it lifts the hero it belongs to.'};
/* what a reward brings, in words, never a number */
function rewardWords(Rw, place, giver){ if (!Rw) return []; const w = [];
  if (Rw.gold > 0) w.push('gold'); if (Rw.renown) w.push('renown'); if (Rw.regard) w.push(`the thanks of ${place || 'the town'}`); if (Rw.rep || Rw.repAll) w.push('a noble house\'s favour');
  if (Rw.cult) w.push('a blow against the Cult'); if (Rw.draughts) w.push('draughts'); if (Rw.temper) w.push('a smith\'s work on the Company\'s gear'); if (Rw.gem) w.push('a gem');
  if (Rw.book) w.push('perhaps a skill book'); if (Rw.relic) w.push('perhaps a relic'); if (Rw.mood || Rw.heroMood) w.push('the Company\'s spirits'); if (Rw.rel && giver) w.push(`${giver}'s friendship`);
  return w; }

/* where a quest wants the Company now: {place} a town or the hall, {site} a dungeon, {here} a town step done by staying,
   or {wait: words} when nothing can be done about it yet (a rank, a road, the right moment); never a count */
function arcTarget(g, id, s){
  { const w = ownAway(g, id); if (w) return {wait: ownWaitWords(w)}; }      // (a tale of the Company's own waits for its hero: iq-m5-093)
  const fetch = s.qd ? qdFetch(g, 'arc:' + id) : null; if (fetch) return {place: fetch, fetch: true};
  if (s.k === 'visit' || s.k === 'stay') return placeById(s.place) || s.place === 'hall' ? {place: s.place, town: s.k === 'stay'} : {wait: 'The place it wants is gone from the map.'};
  if (s.k === 'clear'){ const q = s.qd ? qdLive(g, 'arc:' + id) : null; if (q && !qdReady(g, q)) return {wait: 'The quest\'s own dungeon waits until the one who goes in with the Company is ready.'}; return siteTarget(g, q ? q.site : s.site); }
  if (s.k === 'road') return {wait: `It comes to the Company on the roads${s.region && REGIONS[s.region] ? ` of ${REGIONS[s.region].name}` : ''}: travel there and it finds them.`, region: s.region};
  if (s.k === 'rank') return {wait: `It waits on the guild's rank: rank ${s.rank}. Renown and the proving clears raise it.`};
  if (s.k === 'allies') return {wait: 'It waits on friends among the other guilds: answer their requests and help them on the road.'};
  if (s.k === 'wait') return {wait: 'It waits on time: word will come in a few days.'};
  return {wait: 'It settles itself by the Charter.'};
}
function siteTarget(g, id){ const S = siteById(id); if (!S) return {wait: 'Its dungeon is gone.'};
  const b = blocked(g, S); if (b) return {site: id, wait: b === 'Gone' ? 'Its dungeon is gone.' : b === 'Not charted yet' ? `${S.name} is not charted yet: the Map Room charts the realm as the guild grows.` : `${S.name} is out of reach for now (${b.toLowerCase()}).`};
  const names = companyParty(g).names; if (names.length){ const lv = Math.round(names.reduce((a, n) => a + (g.heroes[n].lv || 1), 0)/names.length);
    if (!questReach(g, S, lv)) return {site: id, wait: `${S.name} is too hard for the Company yet (it is a level ${siteLevel(g, S)} dungeon; the Company is about level ${lv}).`}; }
  return {site: id}; }
function lifeTarget(g, q, s){
  if (!s) return null; const fetch = s.qd ? qdFetch(g, 'life:' + q.id) : null; if (fetch) return {place: fetch, fetch: true};
  if (s.k === 'clear'){ if (!s.site) return {wait: 'The way to it is found once the quest is taken up.'}; const d = s.qd ? qdLive(g, 'life:' + q.id) : null;
    if (d && !qdReady(g, d)) return {wait: 'Its dungeon waits until the one who goes in with the Company is ready.'}; return siteTarget(g, d ? d.site : s.site); }
  if (s.k === 'visit') return placeById(s.place) ? {place: s.place} : {wait: 'The place it wants is gone from the map.'};
  if (s.k === 'talk'){ const pl = s.npc.slice(0, s.npc.lastIndexOf(':')); return placeById(pl) ? {place: pl, town: true} : {wait: 'The one to speak with has gone.'}; }
  if (s.k === 'search' || s.k === 'legend') return placeById(s.place) ? {place: s.place, town: true} : {wait: 'The place it wants is gone from the map.'};
  if (s.k === 'slay') return {wait: `${s.name} turns up in the dungeons of its kind: the Company meets it on contracts.`};
  if (s.k === 'have'){ const short = Object.entries(s.mats).filter(([k, n]) => ((g.materials || {})[k] || 0) < n).map(([k]) => k);
    return short.length ? {wait: `It needs ${listOf(short)} first: salvage and the trading post bring them in.`} : {place: q.place, town: true}; }
  return null;
}

/* a town quest's errand further than the Steward goes on its own (QLOG_TUNE.reach): left to the player (GO HERE, or
   TRACK it), and the log says so */
function farOf(g, t, key){ if (!t || t.wait || !t.place || (g.qlog && g.qlog.track === key)) return t; const T = g.realm && g.realm.trip, from = !T ? 'hall' : T.phase === 'home' ? (T.place || 'hall') : T.dest || T.site || 'hall';
  if (from === t.place) return t;
  if (!errands(g)) return Object.assign({}, t, {far: `Under a ${(g.charter || {}).temperament || 'Steady'} Charter the Steward keeps the Company to its contracts and leaves a journey like this to you: GO HERE, or TRACK it. (Under a Bold one it runs short errands itself.)`});
  const hrs = legHours(g, pathBetween(from, t.place, g)); return hrs > QLOG_TUNE.reach ? Object.assign({}, t, {far: `${placeName(t.place)} is a long way off (about ${Math.round(hrs)} hours on the road): the Steward leaves the journey to you. GO HERE, or TRACK it.`}) : t; }
/* the Steward runs a town quest's errands itself only under a Bold Charter (each costs a day of contracts) */
const errands = g => ((g.charter || {}).temperament || 'Steady') === 'Bold';
/* the Company is working it now: on the road to it, there, or in its dungeon */
function inHand(g, t){ const T = g.realm && g.realm.trip; if (!T || !t || t.wait) return false;
  if (t.place) return (T.phase === 'out' && T.kind === 'move' && T.dest === t.place) || (T.phase === 'home' && T.place === t.place);
  if (t.site) return (T.phase === 'out' || T.phase === 'delve') && T.kind !== 'move' && T.site === t.site;
  return false; }

/* the log: every quest the guild knows, accepted first (in hand and tracked at the top), then offered, then the done */
export function questLog(g){
  const Q = fixQlog(g), J = journal(g), L = fixLife(g), out = [];
  for (const e of J.open){ const a = arcById(e.id), st = fixArcs(g).on[e.id], s = a && st ? a.steps[st.step] : null; if (!s) continue;
    const key = 'arc:' + e.id, t = arcTarget(g, e.id, s), taken = arcTaken(g, a), state = !taken ? 'offered' : inHand(g, t) ? 'inhand' : 'accepted';
    const rw = rewardWords(a.reward), why = KIND_WHY[a.kind] + (rw.length ? ` Its end brings ${listOf(rw)}.` : '');
    out.push({key, src: 'arc', kind: KIND_WORD[a.kind], tip: 'journal', main: a.kind === 'main', title: a.title, state, tracked: Q.track === key, need: e.now, where: e.where && !REGIONS[e.where] ? e.where : t && (t.place || t.site) ? placeName(t.place || t.site) : null,
      why, target: t, by: Q.acc[key] ? 'you' : 'the Steward', canDrop: a.kind !== 'main', story: null}); }
  for (const q of L.quests){ if (q.kind === 'legend') continue; const kd = QUESTS[q.kind] || {}, key = 'life:' + q.id, s = q.steps[q.step], giver = personById(q.giver), place = (placeById(q.place) || {name: (L.places[q.place] || {}).name || 'a place now gone'}).name;
    const live = q.state === 'open' || q.state === 'offered', t = live ? farOf(g, lifeTarget(g, q, s), key) : null;
    const state = q.state === 'open' ? (inHand(g, t) ? 'inhand' : 'accepted') : q.state;
    const rw = rewardWords(kd.reward, place, giver && giver.name), qw = s && s.qd && q.state === 'open' ? qdJournal(g, key) : '';
    out.push({key, src: 'life', kind: q.kind === 'favour' ? 'A FRIEND\'S FAVOUR' : q.kind === 'thanks' ? 'A TOWN\'S THANKS' : 'A TOWN QUEST', tip: 'townQuest', main: false, title: q.name, state, tracked: Q.track === key,
      need: live ? (stepText(s) + (qw ? ' ' + qw : '')) : q.state === 'done' ? `Seen through${giver ? ` for ${giver.name}, ${giver.role} in ${place}` : ''}.` : q.why ? `It lapsed: ${q.why}.` : q.state === 'dropped' ? 'You set it aside.' : 'It lapsed: too long without word.',
      where: t && (t.place || t.site) ? placeName(t.place || t.site) : place, why: `${giver ? `${giver.name}, ${giver.role} in ${place}, asks it.` : `Asked in ${place}.`}${rw.length ? ` Done, it brings ${listOf(rw)}.` : ''}`,
      target: t, by: q.by === 'you' ? 'you' : 'the Steward', canDrop: q.kind !== 'thanks', story: q.text || null, since: q.start, end: q.end}); }
  for (const d of J.done) out.push({key: 'arc:' + d.id, src: 'arc', kind: KIND_WORD[d.kind], tip: 'journal', main: d.kind === 'main', title: d.title, state: 'done', tracked: false, need: d.end, where: null, why: KIND_WHY[d.kind], target: null, day: d.day});
  const rank = e => (e.tracked ? 0 : 1) + ({inhand: 0, accepted: 2, offered: 4, done: 6, lapsed: 7, dropped: 7})[e.state] + (e.main ? 0 : .5);
  return out.sort((a, b) => rank(a) - rank(b));
}
export const questEntry = (g, key) => questLog(g).find(e => e.key === key) || null;
export const isLive = e => e && ['inhand', 'accepted', 'offered'].includes(e.state);

/* the player's hand: accept, drop, track, go. Each returns a line for the note (what happened, or why not) */
export function acceptQuest(g, key){
  const Q = fixQlog(g), e = questEntry(g, key); if (!e || e.state !== 'offered') return 'That quest is no longer offered.';
  if (e.src === 'arc'){ Q.acc[key] = true; delete Q.drop[key]; }
  else { const L = fixLife(g), q = L.quests.find(x => 'life:' + x.id === key), why = takeUpLife(g, q, 'you'); if (why) return why; }
  feedLine(g, `You take up "${e.title}". The Steward will work on it as the Charter allows; TRACK it to have it done next.`);
  return `"${e.title}" is taken up.`; }
export function dropQuest(g, key){
  const Q = fixQlog(g), e = questEntry(g, key); if (!e || !['accepted', 'inhand'].includes(e.state)) return 'That quest is not in hand.';
  if (!e.canDrop) return e.main ? 'The guild\'s own story cannot be set aside.' : 'A town\'s thanks cannot be set aside.';
  if (Q.track === key) Q.track = null;
  if (e.src === 'arc'){ Q.drop[key] = true; delete Q.acc[key]; }
  else { const L = fixLife(g), q = L.quests.find(x => 'life:' + x.id === key); if (q){ q.state = 'dropped'; q.end = hourOf(g); } }
  const N = nextStop(g); if (N && N.quest === key) g.realm.next = null;
  feedLine(g, `You set "${e.title}" aside.${e.src === 'arc' ? ' It stays in the log: take it up again whenever you like.' : ''}`);
  return `"${e.title}" is set aside.`; }
export function trackQuest(g, key){
  const Q = fixQlog(g), e = questEntry(g, key); if (!e) return 'That quest is gone.';
  if (Q.track === key){ Q.track = null; return `The Steward no longer puts "${e.title}" first.`; }
  if (e.state === 'offered'){ const why = acceptQuest(g, key); if (!/taken up/.test(why)) return why; }
  else if (!['accepted', 'inhand'].includes(e.state)) return 'Only a quest in hand can be tracked.';
  Q.track = key; Q.trackSince = hourOf(g); Q.stay = null;
  const e2 = questEntry(g, key), t = e2 && e2.target;
  return t && t.wait ? `Tracked. ${t.wait}` : `Tracked: the Steward will work on "${e.title}" next, once the hall and the wounded are seen to.`; }
/* GO HERE from a quest's card: the Company's next stop is where the quest wants it (taken up first when only offered) */
export function goQuest(g, key){
  const e = questEntry(g, key); if (!e) return 'That quest is gone.';
  if (e.state === 'offered'){ const why = acceptQuest(g, key); if (!/taken up/.test(why)) return why; }
  const e2 = questEntry(g, key), t = e2 && e2.target; if (!t || (!t.place && !t.site)) return t && t.wait ? t.wait : 'There is nowhere to send the Company for it yet.';
  if (t.site && t.wait) return t.wait;
  if (!setNext(g, t.place || t.site)) return 'The Company cannot go there now.';
  g.realm.next.quest = key; return `Next stop: ${placeName(t.place || t.site)} for "${e.title}".`; }
const feedLine = (g, text) => { const R = g.realm; if (!R) return; R.feed.push({day: dayNo(g), text, quest: true}); if (R.feed.length > 80) R.feed.splice(0, R.feed.length - 80); };

/* the Steward and a tracked quest (sim/company.js stewardNext, after the hall's needs and the wounded, before its own
   picks): {place, why, purpose, quest} or null when it cannot be worked now (the log says why) */
export function trackedNext(g, here, peek){
  const Q = fixQlog(g); if (!Q.track) return null; const e = questEntry(g, Q.track);
  if (!e || !['accepted', 'inhand'].includes(e.state)){ if (!peek) Q.track = null; return null; }
  const t = e.target; if (!t || t.wait) return null; const key = e.key, purpose = {k: 'quest', quest: key, title: e.title};
  if (t.place){ if (t.place !== here) return {place: t.place, why: `for "${e.title}", the quest you track`, purpose, quest: key};
    if (!t.town) return null; const H = hourOf(g), st = Q.stay && Q.stay.key === key && Q.stay.place === here ? Q.stay : {key, place: here, since: H}; if (!peek) Q.stay = st;
    if (H - st.since > QLOG_TUNE.stuck) return null;      // a town step that will not come right: the Company moves on, and comes back to it later
    return {place: here, wait: true, why: `stays in ${placeName(here)} for "${e.title}", the quest you track`, purpose, quest: key}; }
  if (t.site) return {place: t.site, why: `"${e.title}", the quest you track, wants ${placeName(t.site)}`, purpose, quest: key};
  return null;
}
/* the Steward works the town quests it has taken up (iq-m5-064, the user's point 15): an errand to another town (a
   letter, a word carried, someone to speak with) within a day's easy journey, now and then, after the story's own steps
   and before the next contract: {place, why, purpose, quest} or null */
export function questVisit(g, here, peek){
  const Q = fixQlog(g), day = dayNo(g); if (Q.visitDay != null && day - Q.visitDay < QLOG_TUNE.every) return null;
  for (const e of questLog(g)){ if (e.src !== 'life' || e.state !== 'accepted' || !e.target || e.target.wait || e.target.far || !e.target.place || e.target.place === here) continue;
    const hrs = legHours(g, pathBetween(here || 'hall', e.target.place, g)); if (!(hrs <= QLOG_TUNE.reach)) continue;
    if (!peek) Q.visitDay = day; return {place: e.target.place, why: `for "${e.title}", a quest it has taken up`, purpose: {k: 'quest', quest: e.key, title: e.title}, quest: e.key}; }
  return null;
}
/* the quest a journey or a contract serves, for the realm card ("for X") */
export const questTitle = (g, key) => { const e = key && questEntry(g, key); return e ? e.title : null; };

/* each hour (from the life engine): when each accepted quest was first seen and last worked, for the policing */
export function questHour(g){
  const Q = fixQlog(g), day = dayNo(g);
  if (hourOf(g) % 3) return;
  const log = questLog(g), live = new Set(log.filter(isLive).map(e => e.key));
  for (const e of log){ if (!['accepted', 'inhand'].includes(e.state)) continue; if (Q.seen[e.key] == null || (e.target && (e.target.wait || e.target.far))) Q.seen[e.key] = day; if (e.state === 'inhand') Q.work[e.key] = day; }      // (the idle clock runs only while it could be worked: not while it waits on something, or is left to the player as far off)
  for (const k of Object.keys(Q.seen)) if (!live.has(k)){ delete Q.seen[k]; delete Q.work[k]; }
}
/* the policing (tools/police/quests.mjs, continuity): an accepted quest is worked within QLOG_TUNE.idle days, or the log
   says why not; no line of the log counts steps or quests */
const COUNTS = /\b(step|stage|part)\s+\d|\b\d+\s+(of|steps?|quests?|stages?)\b|\(\d+\/\d+\)/i;
export function questFaults(g){
  const Q = fixQlog(g), day = dayNo(g), out = [];
  for (const e of questLog(g)){
    for (const f of ['title', 'need', 'why', 'where', 'story']) if (e[f] && COUNTS.test(e[f])) out.push({k: 'count', key: e.key, text: `${e.title}: "${e[f]}" counts`});
    if (!['accepted', 'inhand'].includes(e.state)) continue;
    const since = Math.max(Q.seen[e.key] ?? day, Q.work[e.key] ?? -1); if (day - since <= QLOG_TUNE.idle) continue;
    if (e.target && (e.target.wait || e.target.far)) continue;      // the log says why
    out.push({k: 'idle', key: e.key, text: e.target ? `${e.title} accepted ${day - since} days and never worked, with nothing in the way` : `${e.title} accepted ${day - since} days with nowhere to go and no reason given`}); }
  if (Q.track && !questLog(g).some(e => e.key === Q.track)) out.push({k: 'track', key: Q.track, text: 'tracks a quest that is not in the log'});
  return out; }
export { STATE_WORD };
